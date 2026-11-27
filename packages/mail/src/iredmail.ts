// iRedMail mailbox driver (PostgreSQL backend).
//
// Writes the same rows iRedAdmin and iRedMail's create_mail_user_SQL.sh write:
// a `mailbox` row with an {SSHA512} password and a hashed maildir path, plus a
// self row in `forwardings`. Additional addresses for a mailbox are
// `forwardings` rows with is_alias = 1. Deleting moves the maildir into
// `deleted_mailboxes` so iRedMail's cleanup job removes the files later
// (nothing is deleted from disk here).
//
// Connection: VMAIL_DATABASE_URL, a role with SELECT/INSERT/UPDATE/DELETE on
// mailbox, forwardings, alias, used_quota and deleted_mailboxes only.

import pg from "pg";
import { mailLocalPartError, mailPasswordError } from "@vizamore/core/mailbox";
import { ssha512 } from "./ssha";
import { ensureMailEnv } from "./paths";

export type Mailbox = {
  username: string;
  name: string;
  quotaMB: number;
  usedBytes: number;
  messages: number;
  active: boolean;
  created: Date;
  passwordChanged: Date | null;
  aliases: string[];
};

let pool: pg.Pool | undefined;

function db(): pg.Pool {
  if (pool) return pool;
  ensureMailEnv();
  const url = process.env.VMAIL_DATABASE_URL;
  if (!url) throw new Error("VMAIL_DATABASE_URL is not set.");
  pool = new pg.Pool({ connectionString: url, max: 4 });
  return pool;
}

export function mailDomain(): string {
  return (process.env.MAIL_DOMAIN || "vizamore.com").toLowerCase();
}

export class MailboxError extends Error {
  constructor(message: string, readonly field?: string) {
    super(message);
  }
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/**
 * iRedMail's hashed maildir: domain/u/s/e/user-YYYY.MM.DD.HH.MM.SS/
 * Names shorter than three characters repeat their last character.
 */
export function maildirFor(local: string, domain: string, now = new Date()): string {
  const chars = local.replace(/[^a-z0-9]/g, "") || "x";
  const a = chars[0]!;
  const b = chars[1] ?? a;
  const c = chars[2] ?? b;
  const ts = `${now.getUTCFullYear()}.${pad(now.getUTCMonth() + 1)}.${pad(now.getUTCDate())}.${pad(now.getUTCHours())}.${pad(now.getUTCMinutes())}.${pad(now.getUTCSeconds())}`;
  return `${domain}/${a}/${b}/${c}/${local}-${ts}/`;
}

function toAddress(localOrAddress: string): string {
  const v = localOrAddress.trim().toLowerCase();
  return v.includes("@") ? v : `${v}@${mailDomain()}`;
}

function assertOwnDomain(address: string) {
  if (!address.endsWith("@" + mailDomain())) throw new MailboxError(`Only @${mailDomain()} addresses can be managed here.`);
}

type Row = {
  username: string;
  name: string;
  quota: string;
  active: number;
  created: Date;
  passwordlastchange: Date | null;
  bytes: string | null;
  messages: string | null;
};

export async function listMailboxes(): Promise<Mailbox[]> {
  const { rows } = await db().query<Row>(
    `SELECT m.username, m.name, m.quota, m.active, m.created, m.passwordlastchange, q.bytes, q.messages
       FROM mailbox m LEFT JOIN used_quota q ON q.username = m.username
      WHERE m.domain = $1 ORDER BY m.username`,
    [mailDomain()],
  );
  const aliases = await db().query<{ address: string; forwarding: string }>(
    `SELECT address, forwarding FROM forwardings WHERE domain = $1 AND is_alias = 1`,
    [mailDomain()],
  );
  const byUser = new Map<string, string[]>();
  for (const a of aliases.rows) byUser.set(a.forwarding, [...(byUser.get(a.forwarding) ?? []), a.address]);
  return rows.map((r) => ({
    username: r.username,
    name: r.name,
    quotaMB: Number(r.quota),
    usedBytes: Number(r.bytes ?? 0),
    messages: Number(r.messages ?? 0),
    active: r.active === 1,
    created: r.created,
    passwordChanged: r.passwordlastchange && r.passwordlastchange.getUTCFullYear() > 1970 ? r.passwordlastchange : null,
    aliases: (byUser.get(r.username) ?? []).sort(),
  }));
}

export async function getMailbox(address: string): Promise<Mailbox | null> {
  const all = await listMailboxes();
  return all.find((m) => m.username === toAddress(address)) ?? null;
}

export async function createMailbox(input: { local: string; name: string; password: string; quotaMB?: number }): Promise<string> {
  const local = input.local.trim().toLowerCase();
  const localErr = mailLocalPartError(local);
  if (localErr) throw new MailboxError(localErr, "local");
  const pwErr = mailPasswordError(input.password);
  if (pwErr) throw new MailboxError(pwErr, "password");
  const domain = mailDomain();
  const username = `${local}@${domain}`;
  const quota = input.quotaMB ?? Number(process.env.MAIL_DEFAULT_QUOTA_MB || 2048);

  const client = await db().connect();
  try {
    await client.query("BEGIN");
    const taken = await client.query(
      `SELECT 1 FROM mailbox WHERE username = $1 UNION SELECT 1 FROM alias WHERE address = $1
       UNION SELECT 1 FROM forwardings WHERE address = $1`,
      [username],
    );
    if (taken.rowCount) throw new MailboxError(`${username} is already in use.`, "local");
    await client.query(
      `INSERT INTO mailbox (username, password, name, language, storagebasedirectory, storagenode, maildir,
                            quota, domain, active, passwordlastchange, created, modified)
       VALUES ($1, $2, $3, 'en_US', $4, $5, $6, $7, $8, 1, NOW(), NOW(), NOW())`,
      [
        username,
        ssha512(input.password),
        input.name.trim(),
        process.env.MAIL_STORAGE_BASE || "/var/vmail",
        process.env.MAIL_STORAGE_NODE || "vmail1",
        maildirFor(local, domain),
        quota,
        domain,
      ],
    );
    await client.query(
      `INSERT INTO forwardings (address, forwarding, domain, dest_domain, is_forwarding, active)
       VALUES ($1, $1, $2, $2, 1, 1)`,
      [username, domain],
    );
    await client.query("COMMIT");
    return username;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

export async function updateMailbox(address: string, patch: { name?: string; quotaMB?: number; active?: boolean }) {
  const username = toAddress(address);
  assertOwnDomain(username);
  const sets: string[] = [];
  const vals: unknown[] = [];
  if (patch.name !== undefined) {
    vals.push(patch.name.trim());
    sets.push(`name = $${vals.length}`);
  }
  if (patch.quotaMB !== undefined) {
    if (!Number.isInteger(patch.quotaMB) || patch.quotaMB < 0 || patch.quotaMB > 102400) throw new MailboxError("Quota must be 0 to 102400 MB.", "quota");
    vals.push(patch.quotaMB);
    sets.push(`quota = $${vals.length}`);
  }
  if (patch.active !== undefined) {
    vals.push(patch.active ? 1 : 0);
    sets.push(`active = $${vals.length}`);
  }
  if (!sets.length) return;
  vals.push(username);
  const client = await db().connect();
  try {
    await client.query("BEGIN");
    const r = await client.query(`UPDATE mailbox SET ${sets.join(", ")}, modified = NOW() WHERE username = $${vals.length}`, vals);
    if (!r.rowCount) throw new MailboxError(`${username} doesn't exist.`);
    if (patch.active !== undefined) {
      await client.query(`UPDATE forwardings SET active = $1 WHERE address = $2 OR forwarding = $2`, [patch.active ? 1 : 0, username]);
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

export async function setMailboxPassword(address: string, password: string) {
  const username = toAddress(address);
  assertOwnDomain(username);
  const err = mailPasswordError(password);
  if (err) throw new MailboxError(err, "password");
  const r = await db().query(`UPDATE mailbox SET password = $1, passwordlastchange = NOW(), modified = NOW() WHERE username = $2`, [
    ssha512(password),
    username,
  ]);
  if (!r.rowCount) throw new MailboxError(`${username} doesn't exist.`);
}

export async function addMailboxAlias(address: string, aliasLocal: string) {
  const username = toAddress(address);
  assertOwnDomain(username);
  const local = aliasLocal.trim().toLowerCase();
  const err = mailLocalPartError(local);
  if (err) throw new MailboxError(err, "alias");
  const alias = `${local}@${mailDomain()}`;
  const taken = await db().query(
    `SELECT 1 FROM mailbox WHERE username = $1 UNION SELECT 1 FROM alias WHERE address = $1 UNION SELECT 1 FROM forwardings WHERE address = $1`,
    [alias],
  );
  if (taken.rowCount) throw new MailboxError(`${alias} is already in use.`, "alias");
  await db().query(
    `INSERT INTO forwardings (address, forwarding, domain, dest_domain, is_alias, active) VALUES ($1, $2, $3, $3, 1, 1)`,
    [alias, username, mailDomain()],
  );
  return alias;
}

export async function removeMailboxAlias(address: string, alias: string) {
  const username = toAddress(address);
  await db().query(`DELETE FROM forwardings WHERE address = $1 AND forwarding = $2 AND is_alias = 1`, [alias.toLowerCase(), username]);
}

/**
 * Removes the account. Mail on disk is kept and queued in deleted_mailboxes
 * for iRedMail's cleanup job, `keepDays` from now.
 */
export async function deleteMailbox(address: string, opts: { admin: string; keepDays?: number }) {
  const username = toAddress(address);
  assertOwnDomain(username);
  const client = await db().connect();
  try {
    await client.query("BEGIN");
    const m = await client.query<{ storagebasedirectory: string; storagenode: string; maildir: string }>(
      `SELECT storagebasedirectory, storagenode, maildir FROM mailbox WHERE username = $1 FOR UPDATE`,
      [username],
    );
    const row = m.rows[0];
    if (!row) throw new MailboxError(`${username} doesn't exist.`);
    const fullMaildir = `${row.storagebasedirectory}/${row.storagenode}/${row.maildir}`.replace(/\/+/g, "/");
    await client.query(
      `INSERT INTO deleted_mailboxes (username, domain, maildir, admin, delete_date)
       VALUES ($1, $2, $3, $4, CURRENT_DATE + $5::int)`,
      [username, mailDomain(), fullMaildir, opts.admin, opts.keepDays ?? 30],
    );
    await client.query(`DELETE FROM forwardings WHERE address = $1 OR forwarding = $1`, [username]);
    await client.query(`DELETE FROM used_quota WHERE username = $1`, [username]);
    await client.query(`DELETE FROM mailbox WHERE username = $1`, [username]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/** Creates the fixture tables in a development vmail database. Never run in production. */
export async function ensureVmailFixture(sql: string) {
  if (process.env.NODE_ENV === "production") throw new Error("Refusing to create fixture tables in production.");
  await db().query(sql);
}

export async function closeVmail() {
  await pool?.end();
  pool = undefined;
}

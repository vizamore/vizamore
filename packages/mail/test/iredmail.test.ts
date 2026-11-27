import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ssha512, verifySsha512 } from "../src/ssha";
import { maildirFor } from "../src/iredmail";

describe("SSHA512 (Dovecot scheme)", () => {
  it("round-trips and matches Dovecot's layout: base64(sha512(pw+salt) + salt)", () => {
    const salt = Buffer.from("12345678");
    const h = ssha512("Secret-pass-1", salt);
    expect(h.startsWith("{SSHA512}")).toBe(true);
    const raw = Buffer.from(h.slice(9), "base64");
    expect(raw.subarray(64).toString()).toBe("12345678");
    const expected = createHash("sha512").update(Buffer.concat([Buffer.from("Secret-pass-1"), salt])).digest();
    expect(raw.subarray(0, 64).equals(expected)).toBe(true);
    expect(verifySsha512("Secret-pass-1", h)).toBe(true);
    expect(verifySsha512("wrong", h)).toBe(false);
  });
});

describe("maildir paths", () => {
  it("follows iRedMail's hashed layout", () => {
    const d = new Date(Date.UTC(2026, 10, 27, 9, 5, 7));
    expect(maildirFor("aisha", "vizamore.com", d)).toBe("vizamore.com/a/i/s/aisha-2026.11.27.09.05.07/");
    expect(maildirFor("al", "vizamore.com", d)).toBe("vizamore.com/a/l/l/al-2026.11.27.09.05.07/");
  });
});

// Integration: needs `npm run db:start` (local PostgreSQL with the vmail fixture database).
const VMAIL = "postgresql://vizamore:vizamore@127.0.0.1:54329/vmail";
let reachable = false;
beforeAll(async () => {
  const c = new pg.Client({ connectionString: VMAIL, connectionTimeoutMillis: 1500 });
  try {
    await c.connect();
    await c.query(readFileSync(resolve(import.meta.dirname, "../sql/iredmail-vmail-fixture.sql"), "utf8"));
    reachable = true;
  } catch {
    reachable = false;
  } finally {
    await c.end().catch(() => {});
  }
  process.env.VMAIL_DATABASE_URL = VMAIL;
  process.env.MAIL_DOMAIN = "vizamore.com";
});

describe("iRedMail driver against the fixture schema", () => {
  const local = `vitest${Date.now().toString(36)}`;
  const address = `${local}@vizamore.com`;
  let mail: typeof import("../src/iredmail");

  beforeAll(async () => {
    mail = await import("../src/iredmail");
  });
  afterAll(async () => {
    await mail?.closeVmail();
  });

  it("creates, updates, aliases and deletes a mailbox", async (ctx) => {
    if (!reachable) ctx.skip();
    const created = await mail.createMailbox({ local, name: "Vitest Box", password: "Test-password-9", quotaMB: 1024 });
    expect(created).toBe(address);
    await expect(mail.createMailbox({ local, name: "Dup", password: "Test-password-9" })).rejects.toThrow(/already in use/);

    let box = await mail.getMailbox(address);
    expect(box?.quotaMB).toBe(1024);
    expect(box?.active).toBe(true);

    await mail.updateMailbox(address, { name: "Renamed", quotaMB: 2048, active: false });
    box = await mail.getMailbox(address);
    expect(box?.name).toBe("Renamed");
    expect(box?.active).toBe(false);

    const alias = await mail.addMailboxAlias(address, `${local}-alias`);
    expect((await mail.getMailbox(address))?.aliases).toContain(alias);
    await mail.removeMailboxAlias(address, alias);
    expect((await mail.getMailbox(address))?.aliases).not.toContain(alias);

    await mail.setMailboxPassword(address, "Another-pass-7");
    const c = new pg.Client({ connectionString: VMAIL });
    await c.connect();
    const pw = await c.query("SELECT password FROM mailbox WHERE username = $1", [address]);
    expect(verifySsha512("Another-pass-7", pw.rows[0].password)).toBe(true);

    await mail.deleteMailbox(address, { admin: "vitest@vizamore.com", keepDays: 30 });
    expect(await mail.getMailbox(address)).toBeNull();
    const queued = await c.query("SELECT maildir FROM deleted_mailboxes WHERE username = $1", [address]);
    expect(queued.rows[0].maildir).toMatch(/^\/var\/vmail\/vmail1\/vizamore\.com\//);
    const fw = await c.query("SELECT count(*)::int AS n FROM forwardings WHERE address = $1 OR forwarding = $1", [address]);
    expect(fw.rows[0].n).toBe(0);
    await c.end();
  });

  it("refuses addresses on other domains", async (ctx) => {
    if (!reachable) ctx.skip();
    await expect(mail.updateMailbox("someone@example.com", { active: false })).rejects.toThrow(/Only @vizamore.com/);
  });
});

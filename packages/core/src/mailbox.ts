// Rules for company mailboxes, shared by the portal form and the server.

export const RESERVED_LOCAL_PARTS = new Set([
  "postmaster", "abuse", "root", "hostmaster", "noreply", "no-reply", "mailer-daemon", "vmail",
]);

export function mailLocalPartError(local: string): string | null {
  if (!local) return "Enter the part before @.";
  if (local.length < 2 || local.length > 48) return "Use 2 to 48 characters.";
  if (!/^[a-z0-9]+([._-][a-z0-9]+)*$/.test(local)) {
    return "Use lowercase letters and numbers, with single dots, dashes or underscores between them.";
  }
  if (RESERVED_LOCAL_PARTS.has(local)) return "That address is reserved for the mail server.";
  return null;
}

export function mailPasswordError(pw: string): string | null {
  if (pw.length < 10) return "Use at least 10 characters.";
  if (pw.length > 128) return "Use 128 characters or fewer.";
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return "Mix letters and at least one number.";
  return null;
}

/** Portal (staff) password policy. */
export function staffPasswordError(pw: string): string | null {
  if (pw.length < 10) return "Use at least 10 characters.";
  if (pw.length > 200) return "That's too long.";
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return "Mix letters and at least one number.";
  return null;
}

/** A readable random password for first sign-in, e.g. "sky-Harbor-4821-tide". */
export function generatePassword(): string {
  const words = ["sky", "tide", "dune", "palm", "pearl", "coral", "harbor", "lagoon", "falcon", "oasis", "cedar", "amber", "comet", "meadow", "atlas", "voyage"];
  const pick = () => words[Math.floor(cryptoRandom() * words.length)]!;
  const num = String(Math.floor(1000 + cryptoRandom() * 9000));
  const w2 = pick();
  return `${pick()}-${w2[0]!.toUpperCase()}${w2.slice(1)}-${num}-${pick()}`;
}

function cryptoRandom(): number {
  const a = new Uint32Array(1);
  globalThis.crypto.getRandomValues(a);
  return a[0]! / 2 ** 32;
}

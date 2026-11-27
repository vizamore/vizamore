// Creates (or resets) a portal account. Run on the server after deploying:
//
//   npm run admin:create -- --email sara@vizamore.com --name "Sara Haddad" [--role superadmin]
//
// Prints a one-time password; the person must change it at first sign-in.

import { config } from "dotenv";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

config({ path: resolve(import.meta.dirname, "../../../.env"), quiet: true });

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    name: { type: "string" },
    role: { type: "string", default: "superadmin" },
  },
});
if (!values.email || !values.name) {
  console.error('Usage: npm run admin:create -- --email you@vizamore.com --name "Your Name" [--role superadmin]');
  process.exit(1);
}

const { prisma } = await import("../src/index");
const { hashPassword } = await import("@vizamore/auth/crypto");
const { generatePassword } = await import("@vizamore/core/mailbox");

const role = await prisma.role.findUnique({ where: { key: values.role! } });
if (!role) {
  console.error(`Role "${values.role}" not found. Run npm run db:seed first.`);
  process.exit(1);
}
const password = generatePassword();
const email = values.email.trim().toLowerCase();
await prisma.employee.upsert({
  where: { email },
  create: { email, name: values.name, portalAccess: true, roleId: role.id, passwordHash: await hashPassword(password), mustChangePassword: true },
  update: { portalAccess: true, roleId: role.id, passwordHash: await hashPassword(password), mustChangePassword: true, status: "ACTIVE" },
});
console.log(`\n${email} can now sign in at the staff portal as ${role.name}.\nOne-time password: ${password}\nThey'll be asked to choose a new one.\n`);
await prisma.$disconnect();

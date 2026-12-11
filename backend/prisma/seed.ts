import { PrismaClient } from "@prisma/client";
import { env } from "../src/config/env.js";
import { BcryptPasswordHasher } from "../src/services/password-hasher.js";

/**
 * Creates the first administrator from ADMIN_EMAIL and ADMIN_PASSWORD (FR-24).
 * Safe to run again: if the admin already exists, it exits 0 and changes nothing.
 */
async function main(): Promise<void> {
  const email = env.ADMIN_EMAIL;
  const password = env.ADMIN_PASSWORD;

  const missing: string[] = [];
  if (!email) missing.push("ADMIN_EMAIL");
  if (!password) missing.push("ADMIN_PASSWORD");
  if (!email || !password) {
    process.stderr.write(`Seed failed: missing ${missing.join(" and ")} in .env\n`);
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    const existing = await prisma.admin.findUnique({ where: { email } });
    if (existing) {
      process.stdout.write(`Admin ${email} already exists; nothing to do.\n`);
      return;
    }

    // Default cost 12; the password is stored only as a bcrypt hash.
    const hash = await new BcryptPasswordHasher().hash(password);
    await prisma.admin.create({ data: { email, password: hash } });
    process.stdout.write(`Created admin ${email}.\n`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  process.stderr.write(`Seed failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});

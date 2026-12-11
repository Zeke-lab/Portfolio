import "dotenv/config";
import { db } from "../src/db/client.js";
import { hashPassword, isPasswordHash } from "../src/security/password.js";
import { z } from "zod";

async function main() {
  if (process.argv.includes("--check")) {
    const users = await db.user.findMany({ where: { role: "admin" }, select: { password: true } });
    console.log(JSON.stringify({ admins: users.length, hashed: users.filter((user) => isPasswordHash(user.password)).length }));
    return;
  }
  if (!process.argv.includes("--write")) {
    throw new Error("Use --check for a read-only check, or --write to explicitly update one existing admin password.");
  }
  const email = z.string().trim().email().parse(process.env.ADMIN_EMAIL);
  const password = process.env.ADMIN_PASSWORD ?? "";
  delete process.env.ADMIN_PASSWORD;
  const hash = await hashPassword(password);
  // Never create accounts, elevate roles, or update portfolio content.
  const result = await db.user.updateMany({ where: { email, role: "admin" }, data: { password: hash } });
  if (result.count !== 1) throw new Error("No existing admin matched this email. No account was created.");
  console.log("Admin password updated. No portfolio content was changed.");
}

main().catch(() => {
  // Do not print Prisma errors here: they can contain credential input.
  console.error("Admin setup failed. Check the account email, database connection, --write flag, and password length (12–256). No credentials were logged.");
  process.exitCode = 1;
}).finally(() => db.$disconnect());

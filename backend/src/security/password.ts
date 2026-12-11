import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const format = /^scrypt-v1\$([a-f0-9]{32})\$([a-f0-9]{128})$/;

function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, options, (error, key) => error ? reject(error) : resolve(key));
  });
}

export function isPasswordHash(value: string) {
  return format.test(value);
}

export async function hashPassword(password: string) {
  if (password.length < 12 || password.length > 256) {
    throw new Error("Use a password between 12 and 256 characters.");
  }
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt);
  return `scrypt-v1$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const match = format.exec(stored);
  // Still perform a derivation for unknown users and legacy plaintext records.
  const key = await derive(password.slice(0, 256), match?.[1] ?? "0".repeat(32));
  const expected = Buffer.from(match?.[2] ?? "0".repeat(128), "hex");
  const equal = timingSafeEqual(key, expected);
  return Boolean(match && password.length <= 256 && equal);
}

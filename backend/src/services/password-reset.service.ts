import { createHmac, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { db } from "../db/client.js";
import { getJwtSecret } from "../middleware/auth.js";
import { hashPassword } from "../security/password.js";

export const forgotPasswordSchema = z.object({ email: z.string().trim().email().max(254) });
export const resetPasswordSchema = z.object({
  token: z.string().min(1).max(2048),
  password: z.string().min(12).max(256),
});

const resetOptions = { algorithms: ["HS256"] as jwt.Algorithm[], issuer: "portfolio-api", audience: "portfolio-password-reset" };
const resetKey = (passwordHash: string) => createHmac("sha256", getJwtSecret()).update(`password-reset:${passwordHash}`).digest("hex");

export async function requestPasswordReset(email: string) {
  // Only the owner account may use this single-owner portfolio's recovery inbox.
  const ownerEmail = process.env.ADMIN_RECOVERY_EMAIL || process.env.CONTACT_EMAIL_TO;
  const config = z.object({ key: z.string().trim().min(1), from: z.string().trim().email(), to: z.string().trim().email() })
    .safeParse({ key: process.env.RESEND_API_KEY, from: process.env.CONTACT_EMAIL_FROM, to: ownerEmail });
  if (!config.success) {
    console.error("Password recovery email configuration is missing or invalid.");
    return;
  }
  if (email.toLowerCase() !== config.data.to.toLowerCase()) return;
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.role !== "admin") return;

  const origin = new URL(process.env.ADMIN_RESET_ORIGIN || "https://yemyatmin.vercel.app");
  if (origin.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(origin.hostname) && origin.protocol === "http:")) {
    throw new Error("Password recovery requires a trusted HTTPS frontend origin.");
  }
  const token = jwt.sign({ sub: user.id, purpose: "password-reset" }, resetKey(user.password), {
    algorithm: "HS256", issuer: resetOptions.issuer, audience: resetOptions.audience, expiresIn: "15m", jwtid: randomUUID(),
  });
  // A fragment keeps the bearer token out of server access logs and referrers.
  const link = new URL("/admin/reset-password", origin.origin);
  link.hash = new URLSearchParams({ token }).toString();
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${config.data.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: config.data.from, to: [config.data.to], subject: "Reset your portfolio admin password",
        text: `A password reset was requested for your portfolio admin account.\n\n${link.toString()}\n\nThis link expires in 15 minutes and can only be used once. If you did not request it, ignore this email. Your password has not changed.`,
      }),
    });
    if (!response.ok) console.error("Password recovery email rejected.", { status: response.status });
    await response.body?.cancel();
  } catch {
    console.error("Password recovery email unavailable.");
  }
}

export async function resetAdminPassword(token: string, password: string) {
  // Decode only to locate the account. Never trust it before verifying the signature.
  const decoded = jwt.decode(token);
  if (!decoded || typeof decoded === "string" || typeof decoded.sub !== "string") return false;
  const user = await db.user.findUnique({ where: { id: decoded.sub } });
  if (!user || user.role !== "admin") return false;
  try {
    const payload = jwt.verify(token, resetKey(user.password), resetOptions);
    if (typeof payload === "string" || payload.purpose !== "password-reset" || payload.sub !== user.id) return false;
  } catch { return false; }
  const hash = await hashPassword(password);
  // Compare-and-set also prevents two simultaneous requests reusing the same link.
  const result = await db.user.updateMany({
    where: { id: user.id, role: "admin", password: user.password }, data: { password: hash },
  });
  return result.count === 1;
}

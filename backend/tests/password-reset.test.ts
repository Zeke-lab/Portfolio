import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createHmac } from "node:crypto";
import { db } from "../src/db/client.js";
import { credentialVersion, signToken, verifyToken } from "../src/middleware/auth.js";
import { hashPassword, verifyPassword } from "../src/security/password.js";
import { requestPasswordReset, resetAdminPassword, resetPasswordSchema } from "../src/services/password-reset.service.js";

test("password recovery restricts recipient, separates tokens, expires links, and consumes them atomically", async (t) => {
  const names = ["JWT_SECRET", "RESEND_API_KEY", "CONTACT_EMAIL_FROM", "CONTACT_EMAIL_TO", "ADMIN_RECOVERY_EMAIL", "ADMIN_RESET_ORIGIN"];
  const previous = names.map((key) => process.env[key]);
  const originalFind = db.user.findUnique;
  const originalUpdate = db.user.updateMany;
  const originalFetch = globalThis.fetch;
  t.after(() => {
    names.forEach((key, i) => { if (previous[i] === undefined) delete process.env[key]; else process.env[key] = previous[i]; });
    db.user.findUnique = originalFind; db.user.updateMany = originalUpdate; globalThis.fetch = originalFetch;
  });
  process.env.JWT_SECRET = "reset-test-secret-".repeat(5);
  process.env.RESEND_API_KEY = "test-only-key";
  process.env.CONTACT_EMAIL_FROM = "portfolio@example.com";
  process.env.CONTACT_EMAIL_TO = "owner@example.com";
  delete process.env.ADMIN_RECOVERY_EMAIL;
  process.env.ADMIN_RESET_ORIGIN = "https://portfolio.example.com";
  const user = { id: "owner-test", email: "owner@example.com", role: "admin", password: await hashPassword("Original-test-password") };
  const find = t.mock.fn(async ({ where }: any) => where.email === user.email || where.id === user.id ? { ...user } : null);
  db.user.findUnique = find as typeof originalFind;
  const update = t.mock.fn(async ({ where, data }: any) => {
    if (where.id !== user.id || where.password !== user.password || user.role !== "admin") return { count: 0 };
    user.password = data.password;
    return { count: 1 };
  });
  db.user.updateMany = update as typeof originalUpdate;
  let token = "";
  let rejectMail = false;
  const send = t.mock.fn(async (url: any, init: any) => {
    assert.equal(url, "https://api.resend.com/emails");
    const payload = JSON.parse(init.body);
    assert.deepEqual(payload.to, ["owner@example.com"]);
    assert.equal(payload.from, "portfolio@example.com");
    const link = new URL(payload.text.split("\n").find((line: string) => line.startsWith("https://")));
    assert.equal(link.origin, "https://portfolio.example.com");
    assert.equal(link.search, "");
    assert.equal(link.pathname, "/admin/reset-password");
    token = new URLSearchParams(link.hash.slice(1)).get("token")!;
    if (process.env.CONTACT_SIMULATION_URL) return originalFetch(`${process.env.CONTACT_SIMULATION_URL}/emails`, {
      ...init, headers: { ...init.headers, "x-mock-response-code": rejectMail ? "500" : "200" },
    });
    return new Response("{}", { status: rejectMail ? 500 : 200 });
  });
  globalThis.fetch = send as typeof fetch;

  await requestPasswordReset("attacker@example.com");
  assert.equal(send.mock.callCount(), 0);
  await requestPasswordReset(user.email);
  assert.ok(token);
  assert.throws(() => verifyToken(token));
  assert.equal(await resetAdminPassword("malformed", "New-test-password-123"), false);
  const login = signToken({ sub: user.id, email: user.email, role: "admin", credentialVersion: credentialVersion(user.password) });
  assert.equal(await resetAdminPassword(login, "New-test-password-123"), false);
  const key = createHmac("sha256", process.env.JWT_SECRET!).update(`password-reset:${user.password}`).digest("hex");
  const expired = jwt.sign({ sub: user.id, purpose: "password-reset" }, key, {
    expiresIn: -1, algorithm: "HS256", issuer: "portfolio-api", audience: "portfolio-password-reset",
  });
  assert.equal(await resetAdminPassword(expired, "New-test-password-123"), false);
  assert.throws(() => resetPasswordSchema.parse({ token, password: "short" }));
  const previousVersion = credentialVersion(user.password);
  const outcomes = await Promise.all([resetAdminPassword(token, "New-test-password-123"), resetAdminPassword(token, "New-test-password-123")]);
  assert.equal(outcomes.filter(Boolean).length, 1);
  assert.equal(await verifyPassword("New-test-password-123", user.password), true);
  assert.notEqual(credentialVersion(user.password), previousVersion);
  assert.equal(await resetAdminPassword(token, "Another-test-password"), false);

  rejectMail = true;
  const savedHash = user.password;
  await requestPasswordReset(user.email);
  assert.equal(user.password, savedHash);
  user.role = "viewer";
  assert.equal(await resetAdminPassword(token, "Another-test-password"), false);
  const calls = send.mock.callCount();
  await requestPasswordReset(user.email);
  assert.equal(send.mock.callCount(), calls);
  assert.equal(find.mock.callCount() > 0, true);
});

import { test, afterEach, type TestContext } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { db } from "../src/db/client.js";
import { hashPassword, verifyPassword } from "../src/security/password.js";
import { resolveAdminUser } from "../src/services/admin.service.js";
import { credentialVersion, getJwtSecret, signToken, verifyToken, requireAdmin } from "../src/middleware/auth.js";

const secret = "test-only-".repeat(8);
const previousSecret = process.env.JWT_SECRET;
function mockUserMethod(t: TestContext, name: "findUnique" | "create" | "update", implementation: (...args: any[]) => Promise<any>) {
  const delegate = db.user as any;
  const original = delegate[name];
  const fn = t.mock.fn(implementation);
  delegate[name] = fn;
  t.after(() => { delegate[name] = original; });
  return fn;
}
afterEach(() => {
  if (previousSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = previousSecret;
});

test("password hashes are salted and reject wrong, plaintext, and malformed credentials", async () => {
  const password = "Test-password-for-unit-tests";
  const first = await hashPassword(password);
  assert.notEqual(first, await hashPassword(password));
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword("wrong-password", first), false);
  assert.equal(await verifyPassword("admin123", "admin123"), false);
  assert.equal(await verifyPassword(password, "scrypt-v1$invalid"), false);
  await assert.rejects(hashPassword("short"));
});

test("login authenticates only a stored admin hash and never creates or resets users", async (t) => {
  const hash = await hashPassword("Test-password-for-unit-tests");
  const user = { id: "test-admin", email: "test@example.com", role: "admin", password: hash };
  const find = mockUserMethod(t, "findUnique", async () => user);
  const create = mockUserMethod(t, "create", async () => { throw new Error("Unexpected write"); });
  const update = mockUserMethod(t, "update", async () => { throw new Error("Unexpected write"); });
  assert.equal(await resolveAdminUser(user.email, "Test-password-for-unit-tests"), user);
  assert.equal(await resolveAdminUser(user.email, "wrong-password"), null);
  find.mock.mockImplementation(async () => ({ ...user, password: "admin123" }));
  assert.equal(await resolveAdminUser(user.email, "admin123"), null);
  find.mock.mockImplementation(async () => ({ ...user, role: "viewer" }));
  assert.equal(await resolveAdminUser(user.email, "Test-password-for-unit-tests"), null);
  find.mock.mockImplementation(async () => null);
  assert.equal(await resolveAdminUser("admin@portfolio.local", "admin123"), null);
  assert.equal(create.mock.callCount(), 0);
  assert.equal(update.mock.callCount(), 0);
});

test("JWT configuration fails closed without a strong secret", () => {
  delete process.env.JWT_SECRET;
  assert.throws(getJwtSecret);
  process.env.JWT_SECRET = "portfolio-admin-secret";
  assert.throws(getJwtSecret);
});

test("JWT rejects forged, expired, wrong-audience and non-admin tokens", () => {
  process.env.JWT_SECRET = secret;
  const payload = { sub: "test-admin", email: "test@example.com", role: "admin", credentialVersion: "test-version" };
  assert.equal(verifyToken(signToken(payload)).sub, payload.sub);
  assert.throws(() => verifyToken(jwt.sign(payload, "portfolio-admin-secret")));
  assert.throws(() => verifyToken(jwt.sign(payload, secret, { issuer: "portfolio-api", audience: "wrong" })));
  assert.throws(() => verifyToken(jwt.sign(payload, secret, { issuer: "portfolio-api", audience: "portfolio-admin", expiresIn: -1 })));
  assert.throws(() => verifyToken(jwt.sign({ ...payload, role: "viewer" }, secret, { issuer: "portfolio-api", audience: "portfolio-admin" })));
  assert.throws(() => verifyToken(jwt.sign(payload, secret, { issuer: "portfolio-api", audience: "portfolio-admin", algorithm: "HS384" })));
});

test("protected routes reject deleted, demoted, legacy-password users and sessions after password changes", async (t) => {
  process.env.JWT_SECRET = secret;
  const hash = await hashPassword("Test-password-for-unit-tests");
  const payload = { sub: "test-admin", email: "test@example.com", role: "admin", credentialVersion: credentialVersion(hash) };
  const find = mockUserMethod(t, "findUnique", async () => ({ ...payload, password: hash }));
  let status = 0;
  let nextCalls = 0;
  const response = { status(code: number) { status = code; return this; }, json() {} };
  const request = { headers: { authorization: `Bearer ${signToken(payload)}` } };
  const run = () => requireAdmin(request as any, response as any, () => { nextCalls++; });
  await run();
  assert.equal(nextCalls, 1);
  const changedHash = await hashPassword("New-test-password-for-unit-tests");
  for (const record of [null, { ...payload, role: "viewer", password: hash }, { ...payload, password: "admin123" }, { ...payload, password: changedHash }]) {
    find.mock.mockImplementation(async () => record);
    await run();
    assert.equal(status, 401);
    assert.equal(nextCalls, 1);
  }
});

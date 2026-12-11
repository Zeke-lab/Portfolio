import { test } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/db/client.js";
import { createContactMessage } from "../src/services/contact.service.js";

const input = { name: "Example Visitor", email: "visitor@example.com", subject: "consulting", message: "Please discuss this example project. <script>text only</script>" };

test("contact saves before emailing, sets Reply-To, and preserves success if email fails", async (t) => {
  const saved = { ...input, id: "test-contact", createdAt: new Date("2026-12-11T00:00:00Z") };
  const originalCreate = db.contactMessage.create;
  const originalFetch = globalThis.fetch;
  const keys = ["RESEND_API_KEY", "CONTACT_EMAIL_FROM", "CONTACT_EMAIL_TO"] as const;
  const previous = keys.map((key) => process.env[key]);
  let didSave = false;
  let saveFails = false;
  const create = t.mock.fn(async () => {
    if (saveFails) throw new Error("Database unavailable");
    didSave = true;
    return saved;
  });
  db.contactMessage.create = create as typeof originalCreate;
  t.after(() => {
    db.contactMessage.create = originalCreate;
    globalThis.fetch = originalFetch;
    keys.forEach((key, i) => { if (previous[i] === undefined) delete process.env[key]; else process.env[key] = previous[i]; });
  });
  process.env.RESEND_API_KEY = "test-only-key";
  process.env.CONTACT_EMAIL_FROM = "portfolio@example.com";
  process.env.CONTACT_EMAIL_TO = "owner@example.com";
  let status = 200;
  let failNetwork = false;
  const send = t.mock.fn(async (url: string | URL | Request, init?: RequestInit) => {
    assert.equal(didSave, true);
    assert.equal(String(url), "https://api.resend.com/emails");
    assert.ok(init?.signal);
    const body = JSON.parse(String(init?.body));
    assert.equal(body.reply_to, input.email);
    assert.deepEqual(body.to, ["owner@example.com"]);
    assert.equal(body.from, "portfolio@example.com");
    assert.match(body.subject, /Technical consulting/);
    assert.ok(body.text.includes(input.message));
    assert.equal(body.html, undefined);
    assert.equal(new Headers(init?.headers).get("Idempotency-Key"), "contact-test-contact");
    if (failNetwork) throw new DOMException("Timed out", "TimeoutError");
    if (process.env.CONTACT_SIMULATION_URL) {
      return originalFetch(`${process.env.CONTACT_SIMULATION_URL}/emails`, {
        ...init,
        headers: { ...init?.headers, "x-mock-response-code": String(status) },
      });
    }
    return new Response(JSON.stringify({ id: "mock-email" }), { status });
  });
  globalThis.fetch = send as typeof fetch;

  assert.equal(await createContactMessage(input), saved);
  status = 500;
  assert.equal(await createContactMessage(input), saved);
  failNetwork = true;
  assert.equal(await createContactMessage(input), saved);
  delete process.env.RESEND_API_KEY;
  const sends = send.mock.callCount();
  assert.equal(await createContactMessage(input), saved);
  assert.equal(send.mock.callCount(), sends);

  process.env.RESEND_API_KEY = "test-only-key";
  didSave = false;
  saveFails = true;
  await assert.rejects(createContactMessage(input), /Database unavailable/);
  assert.equal(send.mock.callCount(), sends);
  const saves = create.mock.callCount();
  await assert.rejects(createContactMessage({ ...input, message: "short" }));
  assert.equal(create.mock.callCount(), saves);
});

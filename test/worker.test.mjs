import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import * as entry from "../worker/worker.js";
import { handle, page, partnerLink, SRC } from "../worker/lib.js";
const worker = entry.default;

let calls;
beforeEach(() => {
  calls = [];
  globalThis.fetch = async (url, opts = {}) => {
    calls.push({ url: String(url), opts });
    if (String(url).startsWith("https://raw.githubusercontent.com/")) {
      return String(url).endsWith("/index.html") ? new Response("<h1>ok</h1>") : new Response("nope", { status: 404 });
    }
    return new Response("{}", { status: 200 });
  };
});
const env = { HANIA_KEY: "test-key" };
const post = (body) => new Request("https://w.test/api/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const base = { name: "Test Person", email: "test@example.com", door: "builder" };

test("1. unticked terms are rejected and nothing is saved", async () => {
  const r = await handle(post(base), env);
  assert.equal(r.status, 400);
  assert.equal((await r.json()).error, "terms_required");
  assert.equal(calls.length, 0);
});

test("2. ticked terms save terms_accepted and version", async () => {
  const r = await handle(post({ ...base, terms_accepted: true, terms_version: "1.0" }), env);
  assert.equal(r.status, 200);
  const sent = JSON.parse(calls[0].opts.body).values;
  assert.equal(sent.terms_accepted, true);
  assert.equal(sent.terms_version, "1.0");
});

test("3. honeypot returns ok and saves nothing", async () => {
  const r = await handle(post({ ...base, terms_accepted: true, website_hp: "bot" }), env);
  assert.equal(r.status, 200);
  assert.equal(calls.length, 0);
});

test("4. bad paths and missing pages return 404", async () => {
  for (const p of ["/%2e%2e/secret", "/a..b.html", "/x$y.html", "/missing.html"]) {
    const r = await page(new Request("https://w.test" + p));
    assert.equal(r.status, 404, p);
  }
  const ok = await page(new Request("https://w.test/"));
  assert.equal(ok.status, 200);
});

test("4b. pages come from this repo's main branch, site folder", () => {
  assert.equal(SRC, "https://raw.githubusercontent.com/watraders/hania-partners/main/site/");
});

test("5. long fields are cut to size", async () => {
  await handle(post({ ...base, terms_accepted: true, name: "n".repeat(500), first_client: "c".repeat(5000), answers: "a".repeat(9000) }), env);
  const v = JSON.parse(calls[0].opts.body).values;
  assert.equal(v.name.length, 120);
  assert.equal(v.first_client.length, 2000);
  assert.equal(v.answers.length, 4000);
});

test("8. personal link uses a valid partner code only", () => {
  assert.equal(partnerLink("hamza-t"), "https://hania.ai/console/?plan=free&ref=hamza-t");
  assert.equal(partnerLink("Hamza T"), null);
  assert.equal(partnerLink("ab"), null);
  assert.equal(partnerLink("a".repeat(33)), null);
  assert.equal(partnerLink("x&utm_source=evil"), null);
  assert.equal(partnerLink(undefined), null);
  assert.equal(partnerLink(null), null);
});

test("api route answers CORS preflight", async () => {
  const r = await worker.fetch(new Request("https://w.test/api/apply", { method: "OPTIONS", headers: { Origin: "https://evil.test" } }), env);
  assert.equal(r.status, 204);
  assert.notEqual(r.headers.get("Access-Control-Allow-Origin"), "https://evil.test");
});

test("2b. terms version is set by the server, not the visitor", async () => {
  await handle(post({ ...base, terms_accepted: true }), env);
  await handle(post({ ...base, terms_accepted: true, terms_version: "9.9" }), env);
  for (const c of calls) assert.equal(JSON.parse(c.opts.body).values.terms_version, "1.0");
});

test("worker entry exports only the default handler (Cloudflare entry module)", () => {
  assert.deepEqual(Object.keys(entry), ["default"]);
});

// 10. Old address forwards to the new one (21-29 Dec move to partners.hania.ai).
test("10a. with REDIRECT_TO set, page requests get a 301 to the same path and query", async () => {
  const r = await worker.fetch(new Request("https://old.test/builder?ref=abc-1"), { ...env, REDIRECT_TO: "https://partners.hania.ai" });
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("Location"), "https://partners.hania.ai/builder?ref=abc-1");
  assert.equal(calls.length, 0);
});
test("10b. with REDIRECT_TO set, form posts still save (not redirected)", async () => {
  const r = await worker.fetch(post({ ...base, terms_accepted: true }), { ...env, REDIRECT_TO: "https://partners.hania.ai" });
  assert.equal(r.status, 200);
  assert.equal(calls.length, 1);
});
test("10c. without REDIRECT_TO, pages are served as before", async () => {
  const r = await worker.fetch(new Request("https://new.test/"), env);
  assert.equal(r.status, 200);
});

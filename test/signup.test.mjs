import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SEND = readFileSync(new URL("../site/send.js", import.meta.url), "utf8");
function load(search) {
  const window = {};
  vm.runInNewContext(SEND, { window, location: { search }, URLSearchParams, document: { referrer: "" }, fetch: () => Promise.resolve() });
  return window;
}

test("6. Sign up link carries the partner-site tags", () => {
  const w = load("");
  assert.equal(typeof w.haniaSignup, "function");
  assert.equal(w.haniaSignup("builder"), "https://hania.ai/console/?plan=free&utm_source=partners&utm_medium=partner-site&utm_campaign=builder");
});

test("7. a valid ?ref code is passed through, a bad one is dropped", () => {
  assert.equal(load("?ref=hamza-t").haniaSignup("marketing"), "https://hania.ai/console/?plan=free&utm_source=partners&utm_medium=partner-site&utm_campaign=marketing&ref=hamza-t");
  assert.equal(load("?ref=%3Cscript%3E").haniaSignup("marketing"), "https://hania.ai/console/?plan=free&utm_source=partners&utm_medium=partner-site&utm_campaign=marketing");
});

test("6b. every page uses haniaSignup, no old ref=partners- links left", () => {
  for (const f of ["index", "builder", "marketing"]) {
    const html = readFileSync(new URL(`../site/${f}.html`, import.meta.url), "utf8");
    assert.ok(!html.includes("ref=partners-"), f + " still has ref=partners-");
    assert.ok(html.includes("haniaSignup("), f + " does not call haniaSignup");
  }
});

test("7b. a valid ?ref is kept on links between the site's pages", () => {
  const mk = (h) => ({ h, getAttribute() { return this.h; }, setAttribute(_, v) { this.h = v; } });
  const links = [mk("builder.html"), mk("marketing.html?track=ads"), mk("index.html")];
  load("?ref=hamza-t").haniaKeepRef(links);
  assert.deepEqual(links.map((l) => l.h), ["builder.html?ref=hamza-t", "marketing.html?track=ads&ref=hamza-t", "index.html?ref=hamza-t"]);
  const bad = [mk("builder.html")];
  load("?ref=%3Cx%3E").haniaKeepRef(bad);
  assert.equal(bad[0].h, "builder.html");
});

test("3b. quiz result still renders if send.js is stale (Sign up call is guarded)", () => {
  for (const f of ["builder", "marketing"]) {
    const html = readFileSync(new URL(`../site/${f}.html`, import.meta.url), "utf8");
    assert.ok(!/[^.]haniaSignup\(/.test(html.replace(/window\.haniaSignup\?haniaSignup\(/g, "")), f + " has an unguarded haniaSignup call");
  }
});

test("11. every page links the live privacy policy, no launch placeholder", () => {
  for (const f of ["index", "builder", "marketing", "terms"]) {
    const html = readFileSync(new URL(`../site/${f}.html`, import.meta.url), "utf8");
    assert.ok(!/before launch/i.test(html), f + " still has the privacy placeholder");
    assert.ok(html.includes('href="https://hania.ai/legal/privacy/"'), f + " has no privacy policy link");
  }
});

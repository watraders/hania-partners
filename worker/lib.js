// Logic for the Cloudflare Worker (free plan). The entry module worker.js only re-exports the handler,
// because Cloudflare treats every named export of the entry module as an entrypoint.
// The Worker receives the Partners page form and saves it
// as an item in the Hania "Partner applications" collection. The Hania API key
// lives only in the Worker secret HANIA_KEY, never in the page.
const COLLECTION = "7fbbaaed-7f26-4004-ada9-447f0383d9e7";
const ORIGINS = ["https://watraders.github.io", "https://hania-partners.netlify.app"];
// Pages are served from this public repo, branch main, folder site/.
export const SRC = "https://raw.githubusercontent.com/watraders/hania-partners/main/site/";
const TYPES = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml", ico: "image/x-icon" };
export async function page(req) {
  let p = new URL(req.url).pathname.replace(/^\/+/, "");
  if (p === "" ) p = "index.html";
  if (p.endsWith("/")) p += "index.html";
  if (!/\.[a-z0-9]+$/i.test(p)) p += ".html";
  if (!/^[A-Za-z0-9._\/-]+$/.test(p) || p.includes("..")) return new Response("Not found", { status: 404 });
  const r = await fetch(SRC + p, { cf: { cacheTtl: 300, cacheEverything: true } });
  if (!r.ok) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });
  const ext = p.split(".").pop().toLowerCase();
  return new Response(r.body, { status: 200, headers: { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } });
}
// Personal signup link for an approved partner. Code: 3-32 chars, a-z 0-9 and "-".
const CODE_RE = /^[a-z0-9-]{3,32}$/;
export const partnerLink = (code) => (typeof code === "string" && CODE_RE.test(code) ? "https://hania.ai/console/?plan=free&ref=" + code : null);
const TERMS_VERSION = "1.0"; // current Partner Terms, set here so the visitor cannot choose it
const API = "https://app.hania.ai/api/v1/collections/" + COLLECTION + "/items";
const DOORS = ["builder", "marketing", "performance", "company"];
const clip = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const url = (v) => { const s = clip(v, 300); return /^https?:\/\/\S+$/i.test(s) ? s : (s ? "https://" + s.replace(/^\/+/, "") : ""); };

export async function handle(req, env) {
  const HANIA_KEY = env.HANIA_KEY;
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  let d;
  try { d = await req.json(); } catch { return Response.json({ ok: false, error: "bad_json" }, { status: 400 }); }
  if (d.website_hp) return Response.json({ ok: true }); // honeypot: bots fill it, people never see it
  const name = clip(d.name, 120), email = clip(d.email, 200);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return Response.json({ ok: false, error: "missing_fields" }, { status: 400 });
  if (d.door !== "company" && d.terms_accepted !== true) return Response.json({ ok: false, error: "terms_required" }, { status: 400 });
  const values = {
    name, email,
    door: DOORS.includes(d.door) ? d.door : null,
    result: clip(d.result, 120),
    whatsapp: clip(d.whatsapp, 40),
    organization: clip(d.organization, 200),
    link: url(d.link),
    location: clip(d.location, 120),
    first_client: clip(d.first_client, 2000),
    answers: clip(d.answers, 4000),
    consent: d.consent === true,
    terms_accepted: d.terms_accepted === true,
    terms_version: d.terms_accepted === true ? TERMS_VERSION : "",
    source: clip(d.source, 300),
    submitted_at: new Date().toISOString(),
  };
  for (const k of Object.keys(values)) if (values[k] === "" || values[k] === null) delete values[k];
  if (!HANIA_KEY) return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
  const r = await fetch(API, {
    method: "POST",
    headers: { "Authorization": "Bearer " + HANIA_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ values, status: "new" }),
  });
  if (!r.ok) { console.error("hania", r.status, (await r.text()).slice(0, 300)); return Response.json({ ok: false, error: "save_failed", upstream: r.status }, { status: 502 }); }
  return Response.json({ ok: true });
}

export const handler = {
  async fetch(req, env) {
    const u = new URL(req.url);
    // REDIRECT_TO (plain Worker variable) is set only on the old workers.dev copy: pages forward to partners.hania.ai.
    if (u.pathname !== "/api/apply" && env.REDIRECT_TO && (req.method === "GET" || req.method === "HEAD")) return Response.redirect(env.REDIRECT_TO + u.pathname + u.search, 301);
    if (u.pathname !== "/api/apply") return req.method === "GET" || req.method === "HEAD" ? page(req) : new Response("Method not allowed", { status: 405 });
    const o = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const r = await handle(req, env);
    const h = new Headers(r.headers); for (const k in cors) h.set(k, cors[k]);
    return new Response(r.body, { status: r.status, headers: h });
  }
};

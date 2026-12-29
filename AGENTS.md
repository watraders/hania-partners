# Hania Partners site: instructions for coding agents

Read before any work: this file, `PLAN.md`, `DEVELOPMENT_LOG.md` (last ten entries at least). The founder's standing agreement (`~/Documents/GitHub/builder-foundation/AGREEMENT.md`), session, verification and QA protocols also apply.

Tier: **3** for any change to the form, `worker/worker.js`, credentials or deploys (personal data). Tier 2 for page copy and layout.

## How a change goes from idea to GitHub
1. Log the intent in `DEVELOPMENT_LOG.md`.
2. Write the failing test first (`test/`), then build in this folder.
3. Test locally: `node --test` (Node 20+). Then `python3 ~/Documents/GitHub/builder-foundation/scripts/dup-scan.py`.
4. Review in two passes (matches PLAN? code sound?) and a security pass (`SECURITY.md`).
5. Commit locally (small, "what and why" message).
6. The founder pushes to `main`. Pages go live from `main/site/` within about 5 minutes (worker cache 300 s).
7. Worker code changes: deploy `worker/worker.js` + `worker/lib.js` to Cloudflare Worker "hania-partners" in Farhan's account (serves partners.hania.ai) and to the old copy in the GloboSmart Services account (keeps plain variable `REDIRECT_TO`), keeping the `HANIA_KEY` secret binding on both. Touch nothing else in Farhan's account. Only committed code is deployed.
8. Live checks at https://partners.hania.ai (and the old workers.dev address redirects), phone (375 px) and desktop (1280 px). Log the results with evidence and commit.

## Project rules
- `HANIA_KEY` lives only as a Cloudflare Worker secret. Never in git, logs, chat or page code.
- The partner terms box is required for builder, marketing and performance applications; the server enforces it, not just the page.
- `ref` in a signup link means one named partner only. Site signups use `utm_source=partners`.
- Live tests save into collection 7fbbaaed with an obvious test name, and the test item is trashed straight after.
- In Farhan's Cloudflare account touch only the Worker "hania-partners" and its custom domain partners.hania.ai (Waqas cleared, 29 Dec). Never other Workers, other hania.ai DNS records, or the Hania repo (read-only).
- No analytics, pixels or third-party scripts without the founder's OK (see `TRACKING.md`).

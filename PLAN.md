# Hania Partners site: PLAN

Single spec for this repo. Follows builder-foundation v1.16.

## 1. Define
**Goal:** a partner reads the pages, takes the quiz, agrees to the Partner Terms, and lands on Hania signup tagged as a partner. Once approved, they get a personal link, and every signup through it carries their code inside Hania.

**Number it moves:** partner-sourced Hania signups, then paying partner clients.

**Who uses it:** agency owners and builders (partners), Waqas (approves applicants).

**Out of scope (this build):** partner portal, commission math, webhooks. Portal only after the first partner client pays.

## 2. Architecture
- `site/`: static pages (index, builder, marketing, terms) and `send.js`.
- `worker/worker.js` (entry, default export only) + `worker/lib.js` (all logic, tested): one Cloudflare Worker "hania-partners" in Farhan's account (f07368c1..., free plan) on https://partners.hania.ai (Workers Custom Domain, zone hania.ai). The old copy in the GloboSmart Services account (hania-partners.bargainhunt.workers.dev) runs the same code with plain variable `REDIRECT_TO=https://partners.hania.ai`, so its pages 301 to the same path and query; its `/api/apply` still saves.
  - `GET /...` serves `site/` files from this public repo on raw.githubusercontent.com, 300 s cache.
  - `POST /api/apply` saves the form to Hania collection 7fbbaaed (Partner applications) using Worker secret `HANIA_KEY`.
- Hania stores any URL tags on a new workspace once, at signup (Hania code `internal/web/handlers/signup_attribution.go`, read-only, commit ea2cd6d).

### 2a. Contracts ("Done means")
1. Unticked terms on builder/marketing: API returns 400 `terms_required`, nothing saved.
2. Ticked: item saved with `terms_accepted: true`, `terms_version: "1.0"` (set by the server).
3. Honeypot filled: 200, nothing saved.
4. Paths with `..` or odd characters, and missing pages: 404.
5. Long fields are cut to their limits.
6. Result-page Sign up button opens `https://hania.ai/console/?plan=free&utm_source=partners&utm_medium=partner-site&utm_campaign=<door>`.
7. If the visitor arrived with `?ref=CODE` (a valid code), the Sign up button carries `ref=CODE` too, including after clicking between the site's pages.
8. Personal link for an approved partner: `https://hania.ai/console/?plan=free&ref=CODE`. CODE is 3-32 chars, `a-z 0-9 -`, stored in the collection field `partner_code`.
9. Live: all pages load at 390 px and 1280 px width.
10. With `REDIRECT_TO` set, page requests answer 301 to `REDIRECT_TO` + same path and query; `POST /api/apply` is not redirected. Without it, pages are served as before.

### 2b. One pattern per area
- One signup-link builder (`haniaSignup` in `site/send.js`), used by every Sign up button.
- One form sender (`haniaSend`).
- One ref keeper (`haniaKeepRef`) carries a valid `?ref` across the site's own pages.

### 2c. Decisions
| Date | Decision | Why |
|---|---|---|
| 21 Dec 2026 | Cloudflare Worker free plan, not Netlify | Netlify credits ran out; no monthly subscription (Waqas) |
| 21 Dec 2026 | Own repo watraders/hania-partners | One app = one repo; keeps hania-demo-pages clean |
| 21 Dec 2026 | `utm_source=partners` for site signups, `ref` kept for partner codes | `ref` must mean one partner only |
| 21 Dec 2026 | Codes assigned by hand on approval | No portal until first paying partner client |
| 21 Dec 2026 | Domain partners.hania.ai last | hania.ai DNS is in Farhan's account; ask him, never touch it |
| 29 Dec 2026 | Live on partners.hania.ai: Worker recreated in Farhan's account; old workers.dev copy redirects | Farhan agreed (Waqas, 22 Dec); Custom Domain needs the zone in the same account (Cloudflare docs) |

## 3. Security
- Tier 3 (personal data in the form). Tests first, shown failing then passing.
- `HANIA_KEY` lives only as a Cloudflare Worker secret. Never in git, logs or chat. See CREDENTIALS.md.
- Worker only serves files matching `^[A-Za-z0-9._/-]+$` without `..`, from `site/` only.
- CORS limited to known origins.

## 4. Visual plan
No visual change. Same pages; only link targets change.

## 5. Build plan
| # | Step | Proof |
|---|---|---|
| 1 | Baseline copy of live files committed | commit 148645c |
| 2 | Tests written for contracts 1-8, run red | test output |
| 3 | `haniaSignup` + worker exports, run green | test output |
| 4 | Founder pushes, renames default branch to `main` | GitHub |
| 5 | Worker repointed to this repo's `main/site/` | live check |
| 6 | Collection field `partner_code` added (expand only) | Hania collection |

### QA plan
| Check | How |
|---|---|
| Contracts 1-8 | `node --test` |
| Pages load, phone + desktop | Chrome at 390 px and 1280 px |
| Unticked rejected / ticked saved | live POST, then trash test item |
| Sign up button tag | read href on result page |
| Test signup with `?ref=test-claude` | ONLY with Waqas's yes (creates a real workspace) |

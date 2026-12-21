# Development log (append only)

## 21 Dec 2026
- Repo created by Waqas (public, empty). Baseline of live site and worker committed (148645c).
- Live before this build: https://hania-partners.bargainhunt.workers.dev serving from watraders/hania-demo-pages branch claude/project-thread-vy0sm8 folder partners/.
- End-to-end test passed earlier today: ticked form saved item with terms_accepted true, v1.0; test item trashed.
- Tests written first (11, node:test). Red run: evidence/tests-red-2026-12-21.txt (4 fail, 0 pass: worker had no exports, no haniaSignup). Green run after change: evidence/tests-green-2026-12-21.txt (11 pass).
- Change: Sign up buttons now use `haniaSignup(door)` = utm_source=partners, utm_medium=partner-site, utm_campaign=<door>, plus `ref=CODE` when the visitor arrived with a valid partner code. Old `ref=partners-<segment>` removed so `ref` only ever means one partner.
- Worker: SRC now this repo `main/site/`; exports page, handle, partnerLink for tests. Live worker NOT redeployed yet; waits for main to exist.
- Checked Hania console `app/console/lib/attribution.js` (farhanahmed1/Hania ea2cd6d, read-only): stores every URL param except token/password/secret, first touch wins for 30 days. So utm_* and ref both reach `signup_attribution`.
- Not run: builder-foundation scripts/dup-scan.py (lives on Waqas's Mac, not in this container).

## 21 Dec 2026, 5:50 PM PKT (Claude): builder-foundation gaps closed
Goal: apply the full builder-foundation kit (Waqas: same discipline for every build, however small).
- Read from Waqas's Mac: AGREEMENT.md, SESSION-PROTOCOL.md, VERIFICATION-PROTOCOL.md, QA-PROTOCOL.md, STANDARD-KIT.md s.5, templates/, scripts/dup-scan.py (builder-foundation at fdb39d3).
- Added: AGENTS.md, CLAUDE.md, SECURITY.md, UNVERIFIED-REGISTER.md, TRACKING.md, .gitignore.
- dup-scan: 0 repeated blocks, 0 repeated helpers (run twice, after each change).
- Negative control: server terms check removed on purpose, only test 1 failed (10 pass, 1 fail), restored to 11 pass. evidence/negative-control-2026-12-21.txt.
- Code review (two passes): 5 issues, each confirmed in code before fixing (see CORRECTIONS.md). New tests red first (evidence/tests-red-review-fixes: 3 pass, 3 fail), then 15 of 15 pass (evidence/tests-green-review-fixes).
- Security review: no findings at confidence 8 or above. Gate row in SECURITY.md.
- Not done yet: live checks and worker redeploy (wait for `main`); test signup (needs Waqas's yes); `partner_code` field.

### Evidence table
| # | Claim | Label | Evidence |
|---|---|---|---|
| 1 | All 15 tests pass | VERIFIED | `node --test`: "# pass 15 # fail 0" (evidence/tests-green-review-fixes-2026-12-21.txt) |
| 2 | Tests were red before each change | VERIFIED | evidence/tests-red-2026-12-21.txt (0 pass, 4 fail); tests-red-review-fixes (3 pass, 3 fail) |
| 3 | Terms test fails for the right reason | VERIFIED | evidence/negative-control-2026-12-21.txt: only "not ok 4 - 1. unticked terms" |
| 4 | No repeated code | VERIFIED | dup-scan: "Repeated 6-line blocks across files: 0", "Helpers ... 0" |
| 5 | Hania keeps utm_* and ref on signup | VERIFIED (code read) / UNVERIFIED (live) | farhanahmed1/Hania ea2cd6d app/console/lib/attribution.js `urlAttribution`; live test pending, UNVERIFIED-REGISTER row 1 |
| 6 | No secret in the repo | VERIFIED | worker reads `env.HANIA_KEY` only; CREDENTIALS.md names only |
| 7 | Live site serves the new code | NOT YET | live worker still reads hania-demo-pages until `main` exists |

## 21 Dec 2026, 6:05 PM PKT (Claude): deployed and live-checked
- Waqas renamed the branch to `main` (GitHub: refs/heads/main = adcb78b).
- Backup: live worker before deploy = baseline 148645c `worker/worker.js` (read via Cloudflare API content/v2). Rollback = redeploy that file.
- Deployed worker.js + lib.js from commit adcb78b; SHA-256 checked against `git show` before upload (d744ee09..., 215637f9...); binding HANIA_KEY:secret_text kept. Modified 2026-12-21T13:05:23Z.

### Live evidence table (https://hania-partners.bargainhunt.workers.dev)
| # | Claim | Label | Evidence |
|---|---|---|---|
| 1 | Pages served from new repo | VERIFIED | `/`, `/builder`, `/marketing`, `/terms`, `/send.js` 200; send.js contains haniaKeepRef |
| 2 | Bad paths 404 | VERIFIED | `/missing.html`, `/%2e%2e/x`, `/a..b.html` all 404 |
| 3 | Unticked rejected | VERIFIED | POST builder without terms: `400 terms_required` |
| 4 | Ticked saved, version set by server | VERIFIED | item c3e2f386 saved with terms_accepted true, terms_version "1.0" although "9.9" was sent; then trashed |
| 5 | ref kept across pages | VERIFIED | on `/?ref=test-claude` all 3 door links end `ref=test-claude` |
| 6 | Sign up tag | VERIFIED | company Sign up href = `...utm_source=partners&utm_medium=partner-site&utm_campaign=company&ref=test-claude` |
| 7 | Phone + desktop width | VERIFIED (committed files served locally, Playwright) | 4 pages at 375 and 1280: no horizontal overflow, 0 JS errors; evidence/index-375.png, index-1280.png. Live-window resize in Chrome did not apply (window maximised) |
| 8 | Test signup stores ref on workspace | UNVERIFIED | needs Waqas's yes (UNVERIFIED-REGISTER row 1) |
| 9 | Application email rule | NOT RUNNING | rule 9c02e465 disabled since 13 Dec, so no emails went out for test items |

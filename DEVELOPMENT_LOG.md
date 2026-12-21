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

# Hania Partners site: security notes and threat model

Written 21 Dec 2026. Update when exposure changes (new endpoint, integration, data type or AI feature).

1. **Data:** applicant name, email, WhatsApp number, organisation, website, city, free-text answers: **personal**. Stored only in the Hania collection 7fbbaaed. The Worker keeps nothing.
2. **Trust boundaries:** the `POST /api/apply` JSON body (untrusted). Validated in `handle()`: email pattern, door allow-list, every field clipped to a set length, URL normalised, terms required server-side. `GET` paths: allow-list `^[A-Za-z0-9._/-]+$`, no `..`, served only from `site/`.
3. **Access:** no sign-in. Anyone can apply; only Waqas reads the collection (Hania account).
4. **Failure:** fails closed. Missing key returns 503 `not_configured`; Hania error returns 502 `save_failed`. The page never blocks the visitor and never shows invented data.
5. **Secrets:** `HANIA_KEY` only, as a Worker secret. Listed in `CREDENTIALS.md`. Rotation: Waqas makes a new Hania API key and replaces the secret in Cloudflare.
6. **Third parties:** Cloudflare (hosting), GitHub raw (page files, public), Hania API (storage), wa.me links (visitor's choice). No analytics or pixels.
7. **AI features:** none on this site.
8. **Abuse:** honeypot field; Cloudflare free plan caps the Worker at 100,000 requests/day (Error 1027 past it, no bill). No per-IP rate limit yet: see UNVERIFIED-REGISTER row 3.
9. **Recovery:** source is in git; the live worker can be redeployed from `worker/worker.js`. Applications live in Hania; trashed items can be restored there.
10. **Multi-tenancy:** not applicable (no customer accounts here). Hania itself enforces tenants.

## Gate results (each release)
| Date | Commit | Code review | Security review | Secrets scan | Static analysis | Dependencies | Container | Live scan | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 21 Dec 2026 | 32c402b | /code-review: 5 important, all fixed | /security-review: no findings at confidence 8+ | manual: no keys in repo, .gitignore set | not run (Semgrep "vet first") | none (no packages) | n/a | not run (ZAP "vet first") | rate limit gap in UNVERIFIED row 3 |

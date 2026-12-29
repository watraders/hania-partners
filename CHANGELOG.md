# Changelog

## Unreleased
- Footer on every page links the live Hania privacy policy (https://hania.ai/legal/privacy/); launch placeholder removed.
- Live on https://partners.hania.ai (Worker in Farhan's Cloudflare account).
- Old workers.dev address forwards pages (301, same path and query) via `REDIRECT_TO`; form posts still save.
- Site and worker moved into their own repo.
- Sign up buttons tag signups `utm_source=partners`, `utm_medium=partner-site`, `utm_campaign=<door>`.
- A partner's `?ref=CODE` passes through to signup.
- `partnerLink(code)` builds an approved partner's personal link.
- Tests: `node --test`.
- Partner `?ref` is kept when a visitor clicks between the site's pages.
- Terms version set by the server.
- Worker logic moved to `worker/lib.js`; entry exports only the handler.
- Full builder-foundation kit added (AGENTS, CLAUDE, SECURITY, unverified register, tracking, corrections).

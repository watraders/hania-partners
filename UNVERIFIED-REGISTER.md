# Hania Partners site: unverified register

| # | What is not proven | Why the docs don't settle it | How to verify it | If it fails, we will | Status |
|---|---|---|---|---|---|
| 1 | A signup through `?ref=CODE` stores the code on the new workspace | Read in Hania code (attribution.js, signup_attribution.go at ea2cd6d), not run live | One test signup with `?ref=test-claude`, check tenant settings, remove workspace (needs Waqas's yes: real workspace) | Tag codes another way (e.g. utm_content) after reading why | open |
| 2 | Cloudflare free plan allows a Worker Custom Domain on partners.hania.ai | Docs say same-account active zone required; no paid-only note found | Attach it in Farhan's account once he agrees | Use a redirect rule instead | closed 29 Dec: attached on free plan, live 200 |
| 3 | Form spam stays low without a rate limit | No traffic yet | Watch collection 7fbbaaed weekly | Add Cloudflare Turnstile or a rate-limit rule | open |
| 4 | First touch wins: a visitor who saw hania.ai with other tags in the last 30 days keeps those tags, not the partner tag | Hania attribution.js design (by intent) | Accept; partner link note to partners | Ask Farhan for a `ref` override like `use_case` | open (accepted risk) |

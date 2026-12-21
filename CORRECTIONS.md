# Corrections

Every bug found gets a fix and a test that now guards it.

| Date | What was wrong | How found | Fix | Test that guards it |
|---|---|---|---|---|
| 21 Dec 2026 | Partner `?ref` lost when a visitor clicked from the home page to a quiz page | Code review pass 2 | `haniaKeepRef` in send.js adds the valid ref to links between pages | signup.test 7b |
| 21 Dec 2026 | `partnerLink(undefined)` returned a link with `ref=undefined` | Code review pass 2 | Type check before the code pattern | worker.test 8 |
| 21 Dec 2026 | Quiz result could fail to show if an old send.js was cached | Code review pass 2 | Guarded call plus `send.js?v=2` | signup.test 3b |
| 21 Dec 2026 | Visitor could set or drop `terms_version` | Code review pass 1 (contract 2) | Server sets `TERMS_VERSION = "1.0"` | worker.test 2b |
| 21 Dec 2026 | Worker entry module exported non-handler values (Cloudflare treats named exports as entrypoints) | Code review pass 2 | Logic moved to `worker/lib.js`; entry exports only default | worker.test "entry exports only default" |

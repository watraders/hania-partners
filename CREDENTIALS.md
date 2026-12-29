# Credentials (names only, never values)

| Name | Where it lives | Used by | Who sets it |
|---|---|---|---|
| HANIA_KEY | Cloudflare Worker "hania-partners" secret, in Farhan's account and in the GloboSmart Services copy | `worker/worker.js` POST to Hania collection API | Waqas, in the Cloudflare dashboard |

Not a secret: `REDIRECT_TO` (plain variable, GloboSmart copy only) = `https://partners.hania.ai`, no trailing slash.

# Domain & Indexation Report — caboondemand.com

Audit date: 2026-12-07. All evidence collected with `nslookup`, `curl` and `openssl` against production.

**Verdict: the domain is up, served by Vercel over HTTPS, and crawlable.** The earlier
claim that "the public query could not retrieve caboondemand.com" is not reproduced. The
most likely cause is a client that does not follow the redirect from the bare domain to `www`.

| # | Check | Evidence | Status | Priority |
|---|---|---|---|---|
| 1 | DNS apex | `caboondemand.com` → 216.150.16.1, 216.150.1.1 (Vercel) | OK | — |
| 2 | DNS www | `www.caboondemand.com` CNAME → `*.vercel-dns-017.com` | OK | — |
| 3 | HTTP → HTTPS | `http://caboondemand.com` 308 → `https://caboondemand.com/` | OK | — |
| 4 | non-www → www | `https://caboondemand.com` 308 → `https://www.caboondemand.com/` | OK (canonical host is www) | — |
| 5 | Final response | `https://www.caboondemand.com` 200, `Server: Vercel`, `X-Vercel-Cache: HIT` | OK | — |
| 6 | SSL | Let's Encrypt, CN `www.caboondemand.com`, valid until 2027-01-25, auto-renewed by Vercel | OK | — |
| 7 | HSTS | `Strict-Transport-Security: max-age=63072000` | OK | — |
| 8 | Password / access protection | None (200 for a normal browser and for the Googlebot user agent, 278 KB HTML) | OK | — |
| 9 | robots.txt | Allows `/`; disallows `/api/`, `/cart`, `/checkout`; points to the sitemap | OK | — |
| 10 | Meta robots / noindex | No `noindex` on the home page; no `X-Robots-Tag` header | OK | — |
| 11 | Canonical | Home `https://www.caboondemand.com`; every page uses a www canonical | OK | — |
| 12 | Sitemap | `/sitemap.xml` has 5,860 URLs (landing pages, 7 delivery pages, departments, products) | OK, but see 13 | — |
| 13 | Sitemap content | ~5,840 product URLs carry content copied from deliverycabo.com (see master audit, P0-1) | Risk | P0 |
| 14 | Server rendering | The H1 and the content are in the initial HTML (Next.js SSR/SSG), so no JavaScript is needed to read them | OK | — |
| 15 | Old product URLs | `/product/pastel-oreo-en-cabo-deliverycabo-com` 308 → `/product/pastel-oreo` (commit 4a543df) | OK | — |
| 16 | Unknown URLs | `/product/no-such-thing` → 404 | OK | — |

## Open items (need the owner)

- **Search Console:** confirm the `www` property shows the sitemap as "Success". Request
  indexing for `/` and `/delivery`. This needs owner access, and we have not verified the
  results.
- **Bing Webmaster Tools:** not set up yet. The site can be imported from Search Console.
  IndexNow is a later step.
- **Coverage report:** without Search Console access we cannot see which URLs Google has
  actually indexed, so this report claims nothing about indexing status.

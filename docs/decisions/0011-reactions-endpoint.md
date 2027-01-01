# 0011: Blog reactions are counted by the site's own small endpoint

**Date:** 2027-01-01 · **Status:** Accepted (#111). Amends G-4 and NFR-3.

## Context
Blog readers can react to a post with curated reactions, each an emoji and a short phrase, with no free text (REQUIREMENTS FR-BL13). Counting clicks needs somewhere to store counts, and the site is static on GitHub Pages. Until now the site has had no backend (G-4) and no runtime request leaving the origin (NFR-3, tested by T-SEC-4).

## Options considered
1. **The site's own small endpoint:** a serverless function and a tiny database that store counts only.
2. **Reactions by email:** a click opens an email, and Kobo tallies counts in a PR. No infrastructure, but high friction and lagging counts.
3. **A hosted reactions widget:** its script runs in readers' browsers, which brings privacy and CSP costs, and it isn't ours.
4. **giscus reactions:** GitHub's 8 emoji only, no phrases, and readers must sign in to GitHub.

For option 1, the provider options were Cloudflare Workers with D1 (free tier: 100,000 requests a day; D1 has daily row read and write limits), or similar platforms such as Deno Deploy. Cloudflare has the most generous free tier for this and a built-in SQL database.

## Decision
Option 1, on **Cloudflare Workers with a D1 database**.
- **Address:** the Worker is reached at its `workers.dev` address. A custom name on Cloudflare would need the domain to be an active Cloudflare zone, which means moving the domain's DNS off Porkbun. That isn't planned: the site's own API name comes with the move below, with a record at Porkbun.
- **What it stores:** counts per post and reaction. For abuse control, it also keeps short-lived rows keyed by a salted hash of the visitor's IP address. The salt is random, rotated daily and then forgotten, and those rows are deleted with it, so no IP address is stored and visitors can't be linked across days.
- **What it accepts:** requests from `https://kobothewolf.com` only (the `Origin` header and CORS), and only posts and reactions listed in a manifest that the site publishes at deploy. Each visitor gets a daily rate limit.
- **The Worker's source lives in this repo** (`reactions/`), with its own tests. A workflow deploys it with a Cloudflare API token stored as a secret in a `reactions` environment that only `main` can use, following the same pattern as the release key.
- **Pages:** counts are built into post pages at the daily build, so they show without JavaScript. The script fetches live counts and sends reactions.
- **CSP:** `connect-src` gains the Worker's exact origin. T-SEC-4 changes from "no off-origin requests" to "off-origin requests only to the reactions endpoint, and only from post pages".
- **API paths are grouped by project** (`/blog/reactions/…`), so the API can later share one hostname with other services and keep its paths.

## Planned evolution (#119)
Cloudflare is for the launch. The planned path:
1. **Launch:** the Cloudflare Worker above.
2. **Home server behind a managed relay:** when the home server reaches production, the reactions service moves there. It sits behind **playit.gg Premium**, because the home connection has no public IPv4 address, at the site's own API hostname (for example `api.kobothewolf.com`, a record at Porkbun). TLS stays on the server.
3. **Optionally, a self-hosted relay:** **Pangolin** on a small VPS replaces playit, to own the whole way in.

Each move is its own spec change: the endpoint's origin in the CSP and in T-SEC-4, DESIGN §6.2 and §13, and this record's status. The paths, the limits and the failure behavior stay the same.

## Consequences
- The site gets its first server-side piece. It brings an account, a secret, monitoring and a possible cost if it ever outgrows the free tier. G-4 and NFR-3 are reworded to allow exactly this one exception (rev. 16).
- DESIGN §8 gains the endpoint's threat model: forged origins, flooding, unknown posts, count manipulation, and injection through stored values.
- If the endpoint is down or over its limits, post pages still show the last built counts, and the buttons say reactions aren't available right now. Nothing else on the site depends on it.
- When more server-side needs appear (the visitor center #115, self-hosted media #119), they join the same home server and API hostname instead of adding one service at a time.

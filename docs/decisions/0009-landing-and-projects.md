# 0009: A landing page with projects; the editor moves to /projects/editor/

**Date:** 2026-12-09 · **Status:** Accepted (#96). Supersedes [0004](0004-single-page-bilingual.md).

## Context
Decision 0004 made the site one page: the profile on top and the card editor below, because the editor was the only thing to show. The site is now meant to showcase more than one project, and later to hold other pages such as a blog. With the editor fixed on `/`, every new project would have to share that page or push the editor down. Cards already printed carry a QR to `https://kobothewolf.com`, and their back says "see a demo of my work & make a better one!", so `/` must keep leading to the editor.

## Options considered
1. **Keep one page** and add project cards between the profile and the editor. No new URLs, but the page grows with each project, and the editor's code still loads for visitors who only want the profile.
2. **A landing page at `/`** (profile and a projects section) and **each project under `/projects/<name>/`**, the editor first at `/projects/editor/`. Still one Vite build, one style and one language system.
3. **Move to a site generator** (Astro or similar) for the new pages. Good for a blog, but it means rebuilding the i18n, theme, CSP and test setup the site already has.

## Decision
Option 2.
- `/` is the landing page: the profile as today plus a projects section. It loads none of the editor's code.
- The editor moves to `/projects/editor/`, a new Vite entry that reuses `src/main.tsx`. `/projects/` is reserved for projects and has no index page yet.
- Old links keep working: a small script on `/` sends `/#editor` to `/projects/editor/`, keeping `?lang=`. GitHub Pages can't redirect on the server.
- Both pages keep 0004's choices: English static HTML filled from the catalogs, ES/EN switched in place, and the editor's style.
- The QR goal (G-3) is reworded: the QR lands on the landing page, and the editor is one prominent link away, in the header and in the projects section.

## Consequences
- The landing page gets lighter: the editor's code (about 1.4 MB) loads only on its own page.
- A QR visitor takes one more tap to reach the editor. The card's invitation ("see a demo of my work & make a better one!") fits a page that shows the work first.
- Every page has its own title, description, canonical URL and Open Graph tags, and all of them need both catalogs.
- E2E tests that open the editor move to the new URL. The visual baselines are screenshots of the card faces, not of the page, so they don't change.
- A later project adds a folder under `/projects/`, a Vite entry and a card in the projects section. A blog can follow the same pattern without reopening this decision.
- Per-language URLs (0004's option 3) are still possible later.

# 0010: The blog uses the site's own Markdown renderer and highlighter

**Date:** 2027-01-01 · **Status:** Proposed (#111).

## Context
The blog (REQUIREMENTS §5.7) is written as Markdown files and rendered to static HTML at build time. That needs a Markdown parser and, for code blocks, a syntax highlighter. The site keeps dependencies minimal (NFR-10), and the repo is a showcase of how Kobo builds software (D-5). The release notes already use a tiny in-house renderer for `**bold**`, `` `code` `` and links (DESIGN §6), which is far from enough for posts.

## Options considered
1. **markdown-it:** widely used, raw HTML off by default, plugins for footnotes, anchors and highlighting. It brings a handful of small dependencies.
2. **marked:** no dependencies, but it passes raw HTML through by default, and has fewer extensions.
3. **unified (remark and rehype):** the most exact CommonMark, but many packages to audit.
4. **The site's own renderer and highlighter:** full CommonMark plus GFM, tested against the official spec suites, with no dependency.
5. **Posts in HTML:** no parser, but verbose and easy to break.

For highlighting, the matching options were Shiki (accurate, large, inline styles by default), highlight.js (lighter, class-based), our own tokenizers, or none.

## Decision
Option 4, for both the renderer and the highlighter.
- The renderer targets **every example** of the CommonMark spec and the GFM spec, at pinned versions, plus footnotes and a few documented site extensions (figures, code block attributes, link cards).
- Raw HTML passthrough exists as an option so the spec suites can pass in full. It's **off** by default and everywhere on the site.
- The highlighter covers TypeScript/JavaScript, HTML, CSS, JSON, shell and Rust, and emits classes only, so colors follow the page themes.
- It lives in this repo as a self-contained module (`src/markdown/`, no site imports, no DOM or Node APIs) and moves to its own repository and package once it's stable.
- It's presented as a project, with a page and a live playground at `/projects/markdown/`.

## Consequences
- No new dependency for the blog, and the renderer's behavior is fully ours to test and explain.
- Full CommonMark is a substantial piece of work. The list, emphasis and link-reference rules are famously intricate. The spec suites make progress measurable, and the blog can't ship until they pass.
- The spec examples are copied in as test fixtures. The CommonMark and GFM specs are licensed CC BY-SA 4.0, so the fixtures keep that license next to them and are credited in `CREDITS.md` (NFR-9).
- The renderer reads untrusted input in the playground, so it needs tests for pathological input (deep nesting, long runs of delimiters) that must finish quickly, and a size cap on playground input.
- Adding a highlighted language means writing and testing a tokenizer, so the language list grows slowly.
- Supersedes nothing. Decision 0009 already planned for a blog under its own URL.

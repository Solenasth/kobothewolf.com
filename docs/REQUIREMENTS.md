# Requirements: kobothewolf.com (profile, projects and blog)

**Status:** Approved 2027-01-01 (rev. 16: blog, Markdown renderer project, reactions endpoint; §1, §2, G-4, D-10, D-11, FR-P15, §5.7, §5.8, NFR-2–NFR-5, §8, #111; rev. 15: landing page and projects, G-3, D-9, FR-P1, FR-P2, FR-P4, FR-P5, FR-P13, FR-P14, NFR-2, §8, Q4, #96; rev. 14: FR-E23 side-by-side layout, #83; rev. 13: FR-P10, #61; rev. 12: FR-P9, #60; rev. 11: FR-E23, #74; rev. 10: FR-E22, #73; rev. 9: FR-P12, #66; rev. 8: FR-P11, #65; rev. 7: FR-B3 contact rule applies to back faces, #5; rev. 6: FR-P8, #30; rev. 5: FR-P1, #4; rev. 4: FR-R6, #24)
**Companion:** [DESIGN.md](DESIGN.md) · decisions in [decisions/](decisions/)
**Inputs** (historical, superseded by this document; redacted copies go in `docs/origin/`, FR-R2):
- **GP:** "Port the variant editor to GitHub Pages", the minimal single-file port.
- **EV:** "KOBO.EXE variant editor app" v0.3, the full editor app spec.
- **P8:** the v8 prototype of the editor, a single 4 MB HTML file. Behavior described here was read from its source.

A requirement taken from an input names it in brackets, e.g. `[EV FR-3]`.

---

## 1. Purpose
A static, public site at `https://kobothewolf.com`. The landing page has a short profile (contact and experience) and a projects section. The first project is a live rebuild of the KOBO.EXE card editor, on its own page, where visitors create, edit and export print-ready business cards in the boykisser-uwu style, in Spanish or English. The site also has a blog (§5.7), written in Markdown and rendered by the site's own Markdown renderer, which is itself a project with a playground (§5.8).

The site is a freelance showcase on two levels:
- **The product:** the site and its projects, starting with the editor.
- **The process:** the public repository shows spec-driven development, with requirements, design, decision records, issues, PRs, CI and clean git history.

## 2. Users
| User | Need |
|---|---|
| **Prospective client** | Judge Kobo's work quickly: the live page, the editor, and how the repo was built |
| **Card recipient** (scanned the QR) | Land on the site, see who Kobo is and their work, and reach the editor in one tap to make their own card |
| **Kobo** (owner) | Design and export their own print-ready cards, and add variants without touching editor code. Write blog posts as files in the repo, publish them through a reviewed merge, and schedule them |
| **Reader** | Read posts in their language, find older posts by tag or search, follow the blog in a feed reader, and react to a post without an account |

## 3. Goals
- **G-1** A working demo plus a public repo that are both client-presentable, process included.
- **G-2** Feature parity with P8, then the improvements from EV.
- **G-3** The printed QR resolves to the landing page, where the editor is one prominent link away (rev. 15, decision 0009; until then the editor was on that page). Kobo owns `kobothewolf.com` and `kobothewolf.dev`; v1 uses the `.com`, and the QR target can change later.
- **G-4** Static pages on free hosting, with no runtime third parties in the pages. The only server-side piece is the blog's reactions endpoint (D-11, rev. 16), which stores counts only.
- **G-5** Fully usable in Spanish and English, and built so adding a language takes data only.

## 4. Decisions
| # | Decision | Record |
|---|---|---|
| D-1 | The v1 scope is the full rebuild (EV architecture) | [0001](decisions/0001-scope-full-rebuild.md) |
| D-2 | One repo on `kobothewolf.com` | [0002](decisions/0002-one-repo-on-kobothewolf-com.md) |
| D-3 | Public repo and site. Meme-template art stays (credited); unknown-author art is removed and "Cara feliz" replaces "Suéter rosa" | [0003](decisions/0003-public-repo-and-art.md) |
| D-4 | ~~One page: profile above the editor~~, ES/EN with a language selector, in the editor's visual style. Superseded by D-9 | [0004](decisions/0004-single-page-bilingual.md) |
| D-5 | The repository and its history are part of the showcase; merge commits, signed | [0005](decisions/0005-repo-as-showcase.md) |
| D-9 | A landing page with a projects section at `/`; each project under `/projects/<name>/`, the editor at `/projects/editor/`. ES/EN and the editor's style stay as in D-4 | [0009](decisions/0009-landing-and-projects.md) |
| D-10 | The blog is rendered by the site's own Markdown renderer and code highlighter, not a library; the renderer is a project in its own right | [0010](decisions/0010-own-markdown-renderer.md) |
| D-11 | Blog reactions are counted by a small endpoint of the site's own (a Cloudflare Worker with D1 at launch, planned to move to a home server behind a managed relay, #119), the site's first server-side piece; it stores counts only | [0011](decisions/0011-reactions-endpoint.md) |

---

## 5. Functional requirements

### 5.1 Pages and profile (FR-P)
| ID | Requirement |
|---|---|
| FR-P1 | `https://kobothewolf.com/` is the **landing page**. It has the **profile**: name, a one-line pitch, a short and deliberately general experience summary (13+ years), and contact: Telegram `@KoboTheWolf` (`https://t.me/KoboTheWolf`) and `contact@kobothewolf.com`. No other email address is ever published. It also has the projects section (FR-P13). Final copy will be polished later; v1 copy is provisional, and the pitch is a placeholder. |
| FR-P2 | The landing page's header has a prominent "Make your card" link to the editor's page (FR-P14), so a visitor who scanned a card's QR reaches the editor in one tap (G-3). |
| FR-P3 | A short "How this was built" line links to the public repo and its spec documents. |
| FR-P4 | A custom 404 page links back to the landing page. |
| FR-P5 | Every page has its own `<title>`, `<meta name="description">`, canonical URL, `<html lang>`, a favicon, and Open Graph tags (title, description, image). |
| FR-P6 | Contact details and the profile are readable even if the editor's JavaScript fails to load. |
| FR-P7 | The profile uses the editor's boykisser-uwu UI style (palette, fonts, buttons), not a separate neutral style. |
| FR-P8 | An inquiry / quote form (name, reply email, type, message) composes an email to `contact@kobothewolf.com` in the active language and opens it in the visitor's email app. Nothing is sent or stored by the site. The address stays visible, and a "Copy message" button covers visitors without an email app. Without JavaScript the form is hidden and the email link remains. |
| FR-P9 | The page shows the version it runs (the release and the build's commit) and, on request, the latest release's notes, linking to the release on GitHub. It works without JavaScript and in both languages; the notes themselves are in English. |
| FR-P10 | Visitors can switch the page between themes drawn from the cards (colors and background); the default is the current look. The choice is remembered per browser and applied before the page paints. Every theme keeps text at WCAG AA and focus rings at 3:1. Themes change the page only, never the card or its exports. |
| FR-P11 | The profile has an "OwO wats dis?!" disclosure: a short, playful explanation of the project (your card stays in your browser, how it's built, the tech), in both languages and readable without JavaScript, ending in a link to the technical details.  |
| FR-P12 | A "How it works" page explains the whole project for curious visitors (architecture, your data, exports, security, quality, releases), linking each part to its source documents. It's in both languages, readable without JavaScript, and linked from the FR-P11 explainer. |
| FR-P13 | The landing page has a **projects** section with one card per project: a screenshot, its name, a one-line description and a link to its page. Today it lists one project, the KOBO.EXE card editor. Adding a project takes a card and a page, with no changes to the others. It's in both languages and readable without JavaScript. |
| FR-P14 | The card editor lives at `https://kobothewolf.com/projects/editor/`, with the language selector, the theme switcher and a link back to the landing page. Old links to the editor (`/#editor`, with or without `?lang=`) open it in the same language. The landing page loads none of the editor's code. |
| FR-P15 | The site publishes a `sitemap.xml` of every page and post and a `robots.txt` that points to it, both generated at build time (rev. 16). |

### 5.2 Languages (FR-I)
| ID | Requirement |
|---|---|
| FR-I1 | Spanish and English are fully supported: profile, editor UI, form labels, piece names, variant, background and color names, status and error messages, and export file names. |
| FR-I2 | A visible language selector (ES / EN) switches the language instantly, without reloading or losing editor state. |
| FR-I3 | First visit: `?lang=` if present, otherwise the browser language (`es*` → Spanish), otherwise English. The choice is remembered per browser. |
| FR-I4 | `<html lang>`, the title and the description follow the active language. |
| FR-I5 | Adding a language means adding catalog files only, with no code changes. The build fails if any catalog is missing a key that another one has. |
| FR-I6 | Card faces keep their authored default texts in both UI languages; a variant's card text is design content. Localized card defaults per variant are a v2 candidate. |

### 5.3 Editor (FR-E)
| ID | Requirement |
|---|---|
| FR-E1 | Choose the front and back **separately**, mixing faces from different variants of the same style. Variant tabs are shortcuts that set both. A style selector appears when more than one style exists. `[EV FR-1, P8]` |
| FR-E2 | Show both faces at scale side by side, stacked on narrow screens. Each face is drawn at 96 × 56 mm with bleed. `[EV FR-1, P8]` |
| FR-E3 | Generate a text form from the `data-ed` marks on both faces, in document order. Every field has a show/hide checkbox, changes apply live, and text is capped at 90 characters. `[EV FR-2, P8]` |
| FR-E4 | List each face's pieces (`data-parte` groups, the sticker, the bow, each washi tape) with a hide checkbox. `[EV FR-2b, P8]` |
| FR-E5 | Art choices: the style's stickers, the "[ your kitty here ]" placeholder (localized), or the user's own image. Backs also offer "none". `[EV FR-3]` |
| FR-E6 | Turn an uploaded PNG/JPEG/WebP into a sticker **in the browser** using the EV §6.3 algorithm, with a "cut off at the bottom" option. A non-image shows an error. The image never leaves the device. `[EV FR-4, P8]` |
| FR-E7 | Background per face, from the style's list. `[EV FR-5]` |
| FR-E8 | Accent and flat-shadow colors come **only** from the style's token lists. There is no free color picker. `[EV FR-6]` |
| FR-E9 | Anti-rule ranges come from `tokens.json`. Per face: sticker rotation −8…7° and sparkles from 5 to the face's maximum. Common: headline rotation −4…3°, sticker scale 85–115 %, washi angle 12–18° (the original sign is kept). `[EV FR-7]` |
| FR-E10 | Cut guide (pink, dashed) and safe-zone guide (blue, dotted) show on screen, can be toggled, and **never** appear in exports. `[EV FR-8]` |
| FR-E11 | Locked elements have no controls: QR contents, `@KoboTheWolf`, contact URLs and the code-cat program. The main QR and `@KoboTheWolf` cannot be hidden. `[EV FR-9]` |
| FR-E12 | Optional contact blocks (today, the site QR block) show or hide as a whole. Their invitation texts are editable; their QR follows the main QR rules. `[EV FR-9b]` |
| FR-E13 | "Restore" resets texts and pieces on the two faces shown. `[P8]` |
| FR-E14 | Export: a PNG per face at 300 dpi (1134 × 661 px with a `pHYs` chunk) and a 2-page print PDF (96 × 56 mm per page, 300 ppi image). File names are localized, e.g. `<file>-front-300dpi.png` / `<archivo>-frente-300dpi.png`. `[EV FR-10, §5.1]` |
| FR-E15 | Exports are ordinary browser downloads. If an export library fails to load, the buttons stay disabled and a message says so. `[GP §1–2]` |
| FR-E16 | The last document is remembered per browser, **including the user's own sticker** (P8 lost it on reload). `[EV §6.5]` |
| FR-E17 | Save and open documents as `.kobo.json`. Opening validates the file and rejects anything invalid with a clear message. `[EV FR-11, §3.5]` |
| FR-E18 | Adding a variant takes only its faces (HTML with marks), its CSS, its `variant.json` and its label catalogs. No editor code changes. `[EV FR-12]` |
| FR-E19 | Variants with their own logic declare a `montar()` script that resolves when ready. Export waits for it. `[EV FR-13]` |
| FR-E20 | The code-cat face lays out the Rust program inside the silhouette without splitting tokens, fills the rest with closed `/* … */` comments, and draws letter by letter (no ligatures). The extracted text compiles. `[EV §6.4, P8]` |
| FR-E21 | Status and progress messages are announced through a polite live region. `[P8]` |
| FR-E22 | Each face's text can be resized per section (a few groups of related texts, defined by the style), within a range set by the style's anti-rules. Locked contact elements keep their size. Sizes are saved per face in the document and reach every export. |
| FR-E23 | Each back offers QR layouts declared by its variant (today's large Telegram QR with the site block; both QRs the same size, stacked; both QRs the same size, side by side). The Telegram QR never prints smaller than 15 mm and must still decode at 150 dpi; the layout is saved per back in the document. |

### 5.4 Build and CLI (FR-B)
| ID | Requirement |
|---|---|
| FR-B1 | A CLI command produces a **vector PDF** (embedded subset fonts, selectable text) from a `.kobo.json`. It runs locally and in CI, not on the site. `[EV §5.2]` |
| FR-B2 | A CLI command checks exports: size, dpi, QR decode, nothing overlapping the QRs, fonts, glyph coverage, and at most 4 fonts per face. `[EV §5.3]` |
| FR-B3 | The build fails when any of these hold: a token, variant or document schema is invalid; a locked element carries `data-ed`; a **back** face lacks the main QR or `@KoboTheWolf` (any front can pair with any back, so every back carries the contact; fronts may omit it, as in P8); the main QR or `@KoboTheWolf` sits inside a `data-parte`; or a catalog is missing a key (FR-I5). `[EV FR-9, §3.3]` |

### 5.5 Deployment (FR-D)
| ID | Requirement |
|---|---|
| FR-D1 | A GitHub Actions workflow builds the site and deploys it to GitHub Pages on every merge to `main`. |
| FR-D2 | The site serves on `kobothewolf.com` over HTTPS with "Enforce HTTPS" on. `www.kobothewolf.com` and `solenasth.github.io/kobothewolf.com` redirect to the apex. |
| FR-D3 | The custom domain is verified at the GitHub account level (takeover protection). |

### 5.6 Repository as showcase (FR-R)
| ID | Requirement |
|---|---|
| FR-R1 | The `README.md` covers: what the site is, the live link, screenshots, the stack, how to run and test it locally, and an overview of the spec-driven process linking to requirements, design, decisions and origin specs. |
| FR-R2 | `docs/origin/` holds **external, redacted** versions of the input specs (GP and EV), marked as historical inputs superseded by REQUIREMENTS and DESIGN. Redaction removes private local paths, machine and network details, private prototype URLs, references to removed art and private source folders, and internal-only notes. It keeps the technical content and reasoning. The internal originals are never committed. |
| FR-R3 | All work after bootstrap flows issue → branch `<n>-<slug>` → PR → green CI → merge by Kobo. PRs link their issue, list the requirement IDs covered, and include a "Verified" section. |
| FR-R4 | Issue templates (feature, bug) and a PR template enforce FR-R3's fields. GitHub milestones mirror the delivery plan. |
| FR-R5 | `main` is protected by a ruleset: PR required, status checks required, signed commits required, no force-push, no deletion. Merged branches are deleted. |
| FR-R6 | Commits follow Conventional Commits, reference their issue, are signed (GitHub shows them as Verified), and carry no AI attribution. Commits are tidied **before their first push** (one logical change each, no "wip" or "fix typo" commits). Pushed commits are never rewritten: mistakes are undone with revert or fix commits, and nothing is force-pushed (`preserve-history` policy). PRs land with a **merge commit** whose message is the conventional PR title, so `main` keeps both the per-PR merge and the individual commits. |
| FR-R7 | Each delivery milestone ends in a SemVer tag and a GitHub release. `CHANGELOG.md` is updated from the conventional commits. |
| FR-R8 | Nothing private is committed: no secrets (gitleaks in CI), no local paths, no internal-only notes. A per-machine `CLAUDE.local.md` and the internal `.specs/` stay ignored. |
| FR-R9 | The AI-assisted, policy-driven workflow is public: `CLAUDE.md` and `policies/` are committed. `CONTRIBUTING.md` compiles the policies into human-readable contribution rules. |


### 5.7 Blog (FR-BL, rev. 16, #111)
| ID | Requirement |
|---|---|
| FR-BL1 | `/blog/` shows the 10 newest published posts (title, date, one-line summary, tags, languages) and the **post of the day**, a post picked from the date by the daily build. Every page's header has a "Blog" link. |
| FR-BL2 | Each post has its own page at `/blog/<slug>/`: title, date (and "updated" date if any), reading time, tags, the post, its reactions, previous and next post, and links to the blog and home. Slugs are English, lowercase `a-z0-9-`, and never change once published; a renamed post leaves a page at its old URL that sends readers on. |
| FR-BL3 | `/blog/archive/` lists every published post, grouped by year. |
| FR-BL4 | A post can be in English, Spanish or both, at one URL. The ES/EN switch shows the active language's version in place, or the post's only version with a note that it isn't translated. A translation can be added later without changing the URL. Without JavaScript the page shows English, or the only version. The blog's own labels (dates, headings, buttons) follow the language switch like the rest of the site (FR-I). |
| FR-BL5 | Posts are Markdown files in the repo with a short front matter (title, summary, date, optional updated date, tags, draft, optional image), rendered to static HTML at build time. The build fails on a missing or unknown field, a bad date, a duplicate or invalid slug, an unknown tag, a broken local link or image, or an image without alt text. |
| FR-BL6 | A draft shows in the dev server only. A post dated in the future stays out of the deployed site until that day in America/Mexico_City, when a daily scheduled build publishes it. |
| FR-BL7 | Tags come from a fixed list with a label in every language; a post may use only listed tags. Each tag has a page at `/blog/tags/<tag>/` listing its posts, and `/blog/tags/` lists every tag with its post count. |
| FR-BL8 | With JavaScript, the archive can be filtered by several tags, matching **all** or **any** of them (a visible switch, "all" by default). The filter is kept in the URL, and choosing tags on `/blog/` opens the filtered archive. Without JavaScript the tag links still work. |
| FR-BL9 | With JavaScript, the archive has a full-text search over titles, summaries, tags and post text in both languages, ignoring accents and case, ranked title, then tags, then text. It works together with the tag filter and is kept in the URL. Every blog page's header has a search field that opens the archive with the query. Without JavaScript the search is hidden. |
| FR-BL10 | Code blocks are highlighted at build time for TypeScript and JavaScript (including TSX and JSX), HTML, CSS, JSON, shell and Rust, in colors that follow the page theme; other languages show uncolored. Blocks show their language, line numbers (never copied with the code), optional marked lines, `diff` coloring and an optional file name, and have a copy button when JavaScript runs. Long lines scroll inside the block, never the page. |
| FR-BL11 | Posts with three or more sections get a table of contents. Every heading has a link anchor. Footnotes link to their notes and back. |
| FR-BL12 | Posts may include PNG, JPEG, WebP and GIF images, each with alt text and an optional caption. Animated GIFs start as a still frame and play on request. Videos are link cards (a thumbnail and a link out), never embedded players. |
| FR-BL13 | Readers can react to a post with a fixed set of reactions (an emoji and a short phrase, in both languages), one of each per post, and take a reaction back. Each post shows its counts, also without JavaScript (as of the last daily build). Reactions need no account and store only counts (D-11). |
| FR-BL14 | Atom and JSON feeds, one per language, list every published post in full, in that language when the post has it and otherwise in the original. Each tag has the same feeds. Every blog page links them for feed readers to discover. |
| FR-BL15 | Each post has its own Open Graph image (its title on the site's style, or an image set in the front matter), `BlogPosting` structured data, and a "copy link" button plus the device's share sheet where supported. |
| FR-BL16 | The "How it works" page (FR-P12) explains the blog, the renderer and what reactions store, and the OwO explainer (FR-P11) mentions the blog. |

### 5.8 Markdown renderer project (FR-MD, rev. 16, #111)
| ID | Requirement |
|---|---|
| FR-MD1 | The site's own Markdown renderer passes every example of the CommonMark spec and of the GitHub Flavored Markdown spec (tables, strikethrough, task lists, autolinks, disallowed raw HTML), at pinned spec versions. |
| FR-MD2 | Raw HTML in Markdown is passed through only when an option turns it on (as the spec suites need). It is off by default and off everywhere on the site, where HTML in a post is shown as text. |
| FR-MD3 | Besides the specs, it supports footnotes and the site's documented extensions: figures with captions, code block attributes (marked lines, file name) and link cards. Each has its own tests. |
| FR-MD4 | Its code highlighter covers the FR-BL10 languages and outputs classes only, never inline styles. |
| FR-MD5 | The renderer and highlighter are a self-contained module with no imports from the rest of the site and no DOM or Node APIs, so they run in the build and in the browser and can later move to their own package. |
| FR-MD6 | A project page at `/projects/markdown/`, with a card in the projects section (FR-P13), has a live playground: type Markdown, see the rendered result and its HTML, with the extensions switchable. It shows the spec pass counts. It's in both languages and meets NFR-6 and NFR-7. |

---

## 6. Non-functional requirements
| ID | Requirement |
|---|---|
| NFR-1 **Fidelity** | For the same state, editor faces render pixel-identical to P8 outside antialiased regions. This excludes art removed under D-3. `[EV §7]` |
| NFR-2 **Performance** | The landing page loads none of the editor's code, and the editor page renders its header before the editor's code loads (LCP < 2.5 s on a mid-range phone over 4G, for both). Exporting one face takes under 3 s on a mid-range laptop. Each page's initial transfer is under 3 MB (P8 was 4 MB). Blog pages load no editor or renderer code, and their LCP target is the same (rev. 16). `[EV §7]` |
| NFR-3 **No third parties** | No runtime request leaves the origin: fonts, libraries and images are self-hosted, with no analytics or CDNs. Once loaded, the editor works offline. The one exception is a blog post page, which talks to the site's own reactions endpoint (FR-BL13, D-11); no other page does (rev. 16). `[GP AC-3, EV §7]` |
| NFR-4 **Security** | User text is never parsed as HTML. Imported `.kobo.json` is untrusted: schema-validated, size-limited, and embedded images are restricted to re-encoded PNG. A Content Security Policy is set. Blog posts are rendered with raw HTML off, so nothing in a post becomes markup beyond what Markdown defines, and search and filter input is never inserted as HTML. The reactions endpoint accepts only the site's origin and known posts and reactions, and rate-limits each visitor (rev. 16). Every control has a negative test. |
| NFR-5 **Privacy** | Uploaded images and documents stay in the browser. Nothing personal goes in the public repo beyond the public contact details already printed on the cards. Reactions store counts only: no accounts, no cookies and no IP addresses; a visitor's own reactions are remembered only in their browser (rev. 16). |
| NFR-6 **Accessibility** | Profile and editor panel meet WCAG 2.2 AA in both languages: labelled controls, visible focus, keyboard operation, AA contrast, `prefers-reduced-motion`. Card faces are artwork; their editable texts are reachable through the form. |
| NFR-7 **Responsive** | Usable at 360 px wide with no horizontal scroll. |
| NFR-8 **Browsers** | The latest two versions of Chrome, Firefox and Safari on desktop, plus iOS Safari. On iOS a download may open as a preview; that's acceptable and documented. `[GP]` |
| NFR-9 **Licensing** | Code is under the MIT license. Fonts are OFL, with each license next to its file. Meme-template art is credited on the faces and listed in `CREDITS.md`, with all rights left to their holders. No unknown-author or AI-generated art. |
| NFR-10 **Dependencies** | Minimal and justified; exact versions with a committed lockfile; `npm audit` clean in CI, with each exception documented. |
| NFR-11 **Testability** | Every FR and every security control has an automated test that names its ID. CI runs on every PR. |
| NFR-12 **Identifiers** | Identifiers inherited from the design source (`data-ed`, `data-parte`, `montar`, …) stay in Spanish, and the marks contract stays compatible with it. Everything user-facing goes through catalogs. |

## 7. Constraints
- **GitHub Pages:** static files only and no custom response headers, so the CSP goes in a `<meta>` tag and `frame-ancestors` isn't available. Limits are 1 GB per site and 100 MB per file.
- **Public repo:** only processed, approved assets come from the private design source. No unknown-author art and no secrets.
- **Cross-engine tests** (Chromium, Firefox, WebKit) run in CI.
- **Asset pipeline:** the Python asset tooling stays in the private design source. This repo gets only its outputs and test fixtures.

## 8. Out of scope (v1)
- Backend, accounts, cloud storage, real-time collaboration.
- AI-generated images; Canva integration.
- Free canvas editing (drag to move).
- The edgy-2000s style. The architecture supports it, but its art is blocked until cleared.
- A polished profile (the copy stays provisional), and projects beyond the editor (added later, each through its own issue).
- Blog features for later (#111): comments (giscus, with its own decision), share links to Mastodon, X and Bluesky, custom reaction emoji, several reaction sets, a per-post wildcard reaction, build-time image resizing (#118), self-hosted video (#119), and the final body font (#117). The blog itself is in scope since rev. 16.
- Per-language URLs (`/es/`, `/en/`).
- Sharing via URL hash, crop-mark pages, color test page, PWA install, single-file build, localized card defaults.

## 9. Resolved questions (2026-10-25)
| # | Answer |
|---|---|
| Q1 | Kobo owns `.com` and `.dev`; v1 uses `.com`. The QR target can change later. |
| Q2 | "Cara feliz" replaces "Suéter rosa" as the Programming socks default. |
| Q3 | Spanish and English with a language selector; architected for translation (FR-I). |
| Q4 | One page: provisional profile (contact and general experience) above the editor. Superseded by D-9 (2026-12-09): a landing page with the profile and a projects section, the editor at `/projects/editor/`. |
| Q5 | The editor's own style, not a neutral one. |
| Q6 | MIT for code. |
| Q7 | The repo is named `kobothewolf.com`. |
| Q8 | Follow `tokens.json` (sticker rotation −8…7°). |
| Q9 | The repo is part of the showcase. Internal specs stay private; redacted external versions are published (FR-R2). |
| Q10 | `CLAUDE.md` and `policies/` are published, plus a `CONTRIBUTING.md` compiling the policies (FR-R9). |
| Q11 | Signed commits (FR-R5, FR-R6). |
| Q12 | Merge commits, no squash (FR-R6). |

## 10. Open questions
None at approval. New questions get added here, and scope changes update this document before the code.

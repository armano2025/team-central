# Audit — team-central

Date: 2026-07-03
Scope: full repo, as of branch `claude/project-code-review-m2npkc` (HEAD `5399ad0`).

This is a static site (no `package.json`, no build step) deployed to **Firebase
Hosting** (`brawnshtein-team`, see `.firebaserc`). Every page is a standalone
`.html` file with inline `<style>` and inline `<script>`. There is **no
Firebase SDK usage** anywhere (no Firestore/Auth/Functions client code) —
Firebase is used purely as a static file host. All dynamic behavior talks to
external **Google Apps Script** web apps and one **Make.com** webhook.

---

## 1. Full page inventory

| Page | Purpose | Family |
|---|---|---|
| `index.html` | Public home — links to lesson calendar, invoicing, hours form, AI tools, Zoom invite | Home |
| `admin.html` | Admin hub — links to messaging, mailing system, payments, forms, sheets, Houston | Admin |
| `teachers.html` | Teacher tool picker (subject → tool) | Teacher |
| `ai-tools.html` | List of external AI tool links (ChatGPT, Claude, etc.) | Teacher/Misc |
| `zoom-invite.html` | Two static Zoom join links (Chen / team) | Misc/static |
| `payment-links.html` | 5 static Cardcom payment links | Payment |
| `send-message.html` | Bulk WhatsApp-style messaging tool (Make.com webhook + Apps Script list) | Admin |
| `logs.html` | Log viewer for `send-message.html` sends | Admin |
| `chat.html` | FAQ chatbot (categories → questions → answer), Apps Script backend | Chat |
| `chat-b.html` | "Houston" on-demand lesson booking chatbot, dark glass UI, different Apps Script backend | Chat |
| `houston-dashboard.html` | Dashboard of all "flows" (lead queues) + top work-queue widget | Admin |
| `flow.html` | Generic list/kanban view for one flow (`?flowKey=`), drag-and-drop status change | Admin |
| `finished.html` | Read-only "completed" list for one flow (`?flowKey=`), CSV export | Admin |
| `tasks/tasks.html` + `tasks/tasks.js` + `tasks/tasks.css` | Task board home — per-owner bubbles, stats | Admin |
| `tasks/owner.html` + `tasks/owner.js` | Task list filtered by owner/status, edit dialog | Admin |
| `math.html` | Stage picker: יסודי / חטיבת ביניים / חטיבה עליונה | Math |
| `math-prime.html` | Alternate stage picker (same content as `math.html`, reached from `teachers.html`) | Math |
| `math-a.html` | Grade picker for יסודי (links math-1..6) | Math |
| `math-b.html` | Grade picker for חטיבת ביניים (links math-7..9) | Math |
| `math-c.html` | Grade picker for חטיבה עליונה (links math-10..12) | Math |
| `math-1.html` … `math-6.html` | Leaf page, one Drive folder link each | Math |
| `math-7.html`, `math-8.html`, `math-9.html` | Leaf page, Drive file(s) + folder link, extra doc links | Math |
| `math-10.html`, `math-11.html` | Unit picker (3/4/5 יחידות) | Math |
| `math-12.html` | Unit picker (3/4/5 יחידות), but `href="math-c.html"` for back-nav while `math-10`/`math-11` don't include an explicit back link to `math-c.html` (inconsistent) | Math |
| `math-10-3p/4p/5p.html`, `math-11-3p/4p/5p.html`, `math-12-3p/4p/5p.html` | Leaf page, one Drive folder link each | Math |
| `404.html` | Firebase default 404 (LTR, not on-brand, no `dir="rtl"`) | Misc |
| `styles.css` | Shared design tokens + components, used (with variance) by most pages | Shared |
| `icons/*`, root `favicon*`, `web-app-manifest-*`, `apple-touch-icon.png`, `site.webmanifest` | Icon assets, duplicated in two places | Shared |
| `IMG_6982.png`, `IMG_9789.jpeg` | **Unreferenced** — not linked from any HTML | Dead asset |
| `firebase.json` / `.firebaserc` | Hosting config | Config |

**33 top-level HTML pages + 2 under `tasks/` = 35 pages total.**

---

## 2. Families and duplication analysis

### 2a. "Hamburger" pages (home-style: `top-right-controls` + `dropdown-menu`)
`index.html`, `admin.html`, `teachers.html`, `ai-tools.html`, `zoom-invite.html`,
`payment-links.html`, `send-message.html`, and **all 30 math pages**.

Every one of these repeats, near-verbatim, inline in `<style>`:
- `.menu-toggle`, `.dropdown-menu`, `.dropdown-menu button`, `.top-right-controls`, `.icon-small`
- (math pages additionally repeat a full `.hero`, `.content`, `.grade-grid`/`.grade-card` block — identical CSS in `math.html`, `math-prime.html`, `math-10.html`, `math-11.html`, `math-a/b/c.html`, differing only in copy)

And inline in `<script>`, byte-for-byte the same logic in ~37 files:
```js
function toggleMenu(){...}
dark-toggle click handler (localStorage 'dark-mode')
share-button click handler (navigator.share)
```
This is the single biggest duplication in the codebase — the same ~40 lines of
JS and ~35 lines of CSS copy-pasted into 37 files with only cosmetic text
changes.

### 2b. "Ops dashboard" pages (`top-buttons` horizontal bar)
`tasks/tasks.html`, `tasks/owner.html`, `flow.html`, `houston-dashboard.html`,
`finished.html`, `logs.html`.

These use the `.top-buttons` class already defined in shared `styles.css`
(good — less duplication here), but each still carries its own large inline
`<style>` block for page-specific layout (kanban columns, queue list, skeleton
loaders, hero chips) and its own inline dark-mode toggle script, copy-pasted
between `flow.html`, `houston-dashboard.html`, and `finished.html` almost
identically.

### 2c. Chat pages — bespoke, no shared chrome
`chat.html` and `chat-b.html` each define their own complete design system in
`<style>` (different color variables, different card/bubble styles) and share
**zero** CSS with the rest of the site. `chat-b.html` has no dark-mode toggle,
no home/admin link in the UI chrome (only an in-app "לתפריט ראשי" button that
resets internal JS state, not real navigation), and uses a dark "glass" theme
that doesn't match anywhere else on the site.

### 2d. Math family (biggest content duplication)
30 files encode a 4-level tree (stage → grade → unit → Drive link) as
hand-written HTML per leaf, each with the full hamburger CSS/JS repeated.
Content that actually varies between leaf pages is just: title text, hero
copy, and 1–3 outbound URLs (Drive folder/file links, occasionally a Doc
link). This is a clean candidate for a single data file + one template
(Phase 3 of the plan).

### 2e. Inline styles / scripts census

| Pattern | Count |
|---|---|
| Files with a `<style>` block in `<head>` | 34 of 35 |
| Files with inline `style="..."` attributes | `houston-dashboard.html`, `flow.html`, `chat-b.html`, several others (spot-checked; full grep in Phase 1 prep) |
| Files defining their own `toggleMenu()` | 30 |
| Files defining their own dark-mode toggle logic | ~33 |
| Files defining their own `navigator.share` handler | ~30 |
| Distinct font-loading `<link>` to Google Fonts (Rubik) | every page loads its own `<link>` tag rather than one shared preconnect |

### 2f. Icons/favicons — duplicated and inconsistently referenced
- Root has `favicon.ico`, `favicon-96x96.png`, `favicon.svg`, `apple-touch-icon.png`, `web-app-manifest-192x192.png`, `web-app-manifest-512x512.png`, `site.webmanifest`.
- `icons/` has the **same six filenames again**, and `icons/favicon.ico` is a **different file** (different MD5) from root `favicon.ico` — a real inconsistency, not just a duplicate.
- Only 3 of 35 pages (`index.html`, `admin.html`, `send-message.html`) reference `icons/site.webmanifest` in `<head>`. The other 32 pages have no favicon/manifest link at all and rely on the browser's implicit `/favicon.ico` request — which resolves to the root file, not the `icons/` one.

### 2g. Dead / broken links found
- `teachers.html` links to `physics.html`, `english.html`, `grammar.html` — **none of these files exist**. Because `firebase.json` has a catch-all rewrite (`"source": "**" → "/index.html"`), these dead links currently silently redirect to the home page instead of showing a 404. This masks the bug from users but is still broken functionality.
- `IMG_6982.png` and `IMG_9789.jpeg` are present at repo root and not referenced anywhere.
- `404.html` is the untouched Firebase CLI default: English only, no `dir="rtl"`, doesn't match site branding. It's also **effectively unreachable** for any HTML path today because of the same catch-all rewrite — only genuinely missing static assets (e.g. an image) would ever hit it.

### 2h. Firebase Hosting config note
```json
"rewrites": [
  { "source": "/ai-tools.html", "destination": "/ai-tools.html" },
  { "source": "**", "destination": "/index.html" }
]
```
The first rewrite is a no-op (source === destination). The second is a
catch-all SPA-style fallback that does **not** interfere with existing static
files (Firebase serves a matching static file before applying rewrites), so
today's URLs are unaffected. But it means: (a) `404.html` never actually
renders for a bad `.html` path, and (b) any new clean-URL scheme (e.g.
`/math/10/3`) introduced in Phase 3 would also fall through to `index.html`
unless we add an explicit rewrite for it. This needs to be handled
deliberately in Phase 3, not left as-is.

---

## 3. Business-logic map (external backends — must not break)

| Page(s) | Backend | Notes |
|---|---|---|
| `tasks/tasks.js`, `tasks/owner.js` | Apps Script `AKfycbybBJ...` | Task board CRUD (GET tasks, POST status/owner/notes) |
| `flow.html`, `houston-dashboard.html`, `finished.html` | Apps Script `AKfycbxagW...` | Flow/lead queue CRUD, shared across all three pages — **same endpoint, must stay in sync if touched** |
| `chat.html` | Apps Script `AKfycbwaRm...` | FAQ categories/questions/answers |
| `chat-b.html` | Apps Script `AKfycbwnNK...` | Lead submission (on-demand lesson booking) |
| `send-message.html` (load recipients) | Apps Script (`brawnshtein.co.il` domain-bound) `AKfycbx6Uz...` | Loads filtered recipient list |
| `send-message.html` (reset) | Apps Script `AKfycbzVn9...` | Resets recipient sheet |
| `send-message.html` (send) | Make.com webhook `hook.eu2.make.com/2b96fig78b9txx26dlj5a0rhlrj2pvho` | Fires bulk message |
| `logs.html` | Apps Script `AKfycbw9Wv...` | Send log read |

**None of these are ours to change.** Any refactor of the pages above must
preserve the exact request shape (query params, POST body JSON, headers) each
page currently sends, since we don't control the Apps Script code.

---

## 4. Internal link graph (site navigation)

```
index.html ──> admin.html, ai-tools.html, zoom-invite.html
                (+ external: Cardcom invoice, Google Form)
admin.html ──> send-message.html, payment-links.html, houston-dashboard.html
               (+ external: mailing app, WP form, Google Doc/Sheet, Houston chat app)
teachers.html ──> math-prime.html, physics.html*, english.html*, grammar.html*   (* dead)
ai-tools.html ──> (all external AI sites)
zoom-invite.html ──> (external Zoom links only)
payment-links.html ──> (external Cardcom links only)
send-message.html ──> logs.html
logs.html ──> send-message.html (back link)

math.html ──> math-a.html, math-b.html, math-c.html
math-prime.html ──> math-a.html, math-b.html, math-c.html   (duplicate of math.html)
math-a.html ──> math-1..6.html
math-b.html ──> math-7..9.html
math-c.html ──> math-10.html, math-11.html, math-12.html
math-10.html ──> math-10-3p/4p/5p.html
math-11.html ──> math-11-3p/4p/5p.html
math-12.html ──> math-12-3p/4p/5p.html
(all leaf math-*.html ──> external Drive links; back-link inconsistently points to
 math.html, math-prime.html, or the parent picker — not standardized)

houston-dashboard.html ──> flow.html?flowKey=X (dynamic, per flow)
flow.html ──> (back to admin.html / history.back())
finished.html ──> (linked from flow.html context, reached via flowKey)

tasks/tasks.html ──> tasks/owner.html?owner=X&status=Y
tasks/owner.html ──> (back to admin.html)
```

Note: `math.html` and `math-prime.html` are **functionally identical pages**
reached from two different entry points (`index.html`'s implicit math
discovery is actually via `ai-tools.html`→ nothing; the real entries are
`teachers.html` → `math-prime.html`, and nothing currently links to
`math.html` directly except itself being orphaned — worth confirming in
Phase 3 whether `math.html` is unreferenced and can become a pure redirect).

---

## 5. Accessibility / responsiveness spot-findings (pre-Phase-4)

- No page declares more than one `<h1>`... actually most pages use **zero**
  `<h1>` and put the title in an `<h2>` inside `.hero-content` — semantic
  heading level is wrong site-wide.
- No `<main>`/`<header>`/`<footer>` landmarks on most math pages (raw `<div>` +
  `<header class="hero">` + `<main>` inconsistently present).
- No page has a `<footer>` at all.
- Dropdown menu (`dropdown-menu`) is toggled via inline `onclick` and plain
  `style.display`, with no `aria-expanded`, no keyboard handling, no focus
  trap — not accessible.
- Buttons like `.menu-toggle` have no `aria-label` (icon-only button).
- Color contrast not yet measured (Phase 5 Lighthouse pass will quantify).

---

## 6. Summary counts

- 35 HTML pages, ~8,400 total lines, **0 external JS/CSS files shared beyond
  `styles.css`** (math pages, chat pages, ops pages all still inline their own
  styles on top of it).
- 7 distinct Google Apps Script endpoints + 1 Make.com webhook to preserve exactly.
- 3 dead internal links (`physics.html`, `english.html`, `grammar.html`).
- 2 unreferenced image assets.
- 1 favicon inconsistency (root vs `icons/` mismatch).
- 1 duplicate stage-picker page (`math.html` vs `math-prime.html`).

See `docs/PLAN.md` for the proposed migration strategy.

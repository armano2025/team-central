# Migration Plan — team-central

Companion to `docs/AUDIT.md`. This proposes **how** to get from the current
state to the Definition of Done, as a sequence of small, independently
revertible commits/PRs. **Nothing in this plan has been executed yet** —
this is for review before Phase 1 starts.

Given the size of this repo (35 pages, 7 external backends to preserve
exactly), this is realistically a multi-session effort. The plan is broken
into checkpoints so we can pause, deploy, and verify after each one rather
than accumulating risk.

---

## Guiding decisions

1. **Redirects, not deletions.** Every URL that exists today keeps working.
   Where content moves (math leaf pages → data-driven template), the old
   filename becomes either (a) a static file whose whole body is a
   `<meta http-equiv="refresh">` + `<link rel="canonical">` fallback, or
   (b) a Firebase Hosting `redirects` entry (301) if a clean-URL scheme is
   introduced. Given this is a plain static host with no server-side
   logic, **Firebase `redirects` (real 301s) will be used wherever the
   destination is a fixed path**, which is cleaner than serving a
   client-side-refresh stub. Reserved for Phase 3.
2. **The two dead-code issues found in the audit get fixed as part of the
   normal migration, not as a separate cleanup pass**: `physics.html` /
   `english.html` / `grammar.html` links in `teachers.html` will either get
   real pages or be removed (needs your call — see Open Questions below).
   The favicon mismatch gets fixed in Phase 2 when the shared `<head>` is
   introduced (one canonical set of icon files, referenced consistently).
3. **`math.html` vs `math-prime.html`**: audit found them content-identical.
   Plan: keep `math-prime.html` as the real page (it's the one actually
   linked from `teachers.html`), turn `math.html` into a redirect to it,
   confirm via `grep` across the repo that nothing else points at
   `math.html` before doing so.
4. **Chat pages (`chat.html`, `chat-b.html`) are the highest-risk pages** —
   they're the only ones with real transactional logic (lead submission,
   FAQ lookup) and the most visually divergent from the rest of the site.
   Per the hard constraints, these get the **lightest touch**: shared
   `<head>`/fonts/favicon only in an early pass, full visual restyle to the
   design system deferred to last, and every change verified against the
   live Apps Script backend in a manual click-through before commit.
5. **No page's outbound Drive/Cardcom/Zoom/Sheets/Apps-Script URLs are
   ever edited** — those are copied verbatim into the new data file /
   template, never retyped by hand, to avoid a broken link from a typo.

---

## Checkpoint 1 — Design system foundation (no visible change yet)

Commits:
1. `assets/css/tokens.css` — palette (calm blue/teal primary matching the
   existing `--color-primary:#3498db` / `--color-secondary:#2ecc71` so the
   rebrand is an evolution, not a jarring flip), Heebo or Rubik type scale,
   spacing/radius/shadow scale, light+dark values as CSS custom properties
   (dark via `:root.dark-mode` override, matching the existing toggle
   mechanism so we don't have to touch the dark-mode JS logic yet).
2. `assets/css/base.css` — reset + RTL base defaults.
3. `assets/css/components.css` — buttons, cards, nav, footer, modal, badges,
   alerts, form controls, page-header. Mobile-first.
4. `assets/css/utilities.css`.
5. `/styleguide.html` rendering all of the above.
6. **Nothing links to these files yet** — existing pages are untouched. This
   checkpoint is purely additive so there is zero risk of regression.

Verification: open `/styleguide.html` locally, visually confirm every
component, check contrast ratios.

---

## Checkpoint 2 — Shared layout mechanism (no visible change yet)

Commits:
1. `assets/js/layout.js` — injects header/nav/footer into
   `<div data-layout="header" data-audience="student|teacher|admin">` /
   `data-layout="footer"` placeholders. Reads a `data-audience` attribute so
   admin pages never render student/teacher nav items and vice versa.
2. One pilot page only (`zoom-invite.html` — lowest risk, purely static, no
   backend calls) migrated to prove the pattern: shared `<head>` snippet,
   `layout.js`, zero inline `<style>`, zero inline `toggleMenu`/dark-mode/
   share script (all superseded by `layout.js` + `components.css`).
3. Manual check: `zoom-invite.html` still works identically (both Zoom
   links, dark mode toggle, share button) at 360px/768px/1280px.

**Stop and confirm** the pilot page looks right before migrating the other 34.

---

## Checkpoint 3 — Misc/static pages (lowest risk)

Migrate, one commit each: `payment-links.html`, `ai-tools.html`,
`teachers.html`, `404.html` (rewritten on-brand, `dir="rtl"`, real content).

`teachers.html` decision needed from you (see Open Questions): drop the
physics/english/grammar cards, or stub real pages for them, before or as
part of this migration.

---

## Checkpoint 4 — Math family (biggest structural change)

1. Build `assets/data/math-exercises.json` — one entry per current leaf page,
   fields: `id`, `stage`, `grade`, `unit` (nullable), `title`, `heroSubtitle`,
   `links: [{label, url}]`. Populate by extracting the real URLs out of the
   30 existing files (scripted extraction + manual spot-check against the
   audit's grep dump, not retyped).
2. Build one template, `math.html` (path-based, e.g. `math.html?stage=b&grade=8`
   or, if we want prettier URLs, `/math/b/8` via a Hosting rewrite to a single
   template file that reads `location.pathname`). **Recommendation: keep
   query-string routing** (`math.html?stage=...&grade=...&unit=...`) rather
   than a new rewrite scheme — it avoids adding rewrite complexity to
   `firebase.json` and avoids the interaction with the existing catch-all
   noted in the audit. Open to the path-based alternative if you prefer
   prettier URLs; flagging the tradeoff rather than deciding unilaterally.
3. Every existing math filename (`math-1.html` … `math-12-5p.html`,
   `math-a/b/c.html`, `math-prime.html`) becomes a **redirect** — via
   `firebase.json` `redirects` (301) to the new templated URL — so old
   bookmarks keep working, permanently, with no client JS needed.
4. Delete the 30 old HTML bodies only after redirects are confirmed working
   in a local `firebase serve` pass (they become pure redirect targets, not
   files with content, once the Hosting `redirects` array handles them —
   Hosting `redirects` don't require the source file to exist).

This is the highest-value, lowest-risk-once-tested change in the whole
project (kills ~30 duplicated files down to 1 template + 1 data file).

**Stop and confirm** the JSON extraction is complete and accurate (spot-check
a sample of Drive links against the live site) before deleting any old file.

---

## Checkpoint 5 — Teacher/admin ops pages

`houston-dashboard.html`, `flow.html`, `finished.html`, `tasks/tasks.html`,
`tasks/owner.html`, `logs.html`, `send-message.html`. These already share the
`.top-buttons` component from `styles.css`, so migration is mostly: strip
inline `<style>` blocks into the shared component classes (kanban/queue/badge
styling get promoted into `components.css` as reusable classes since they're
generically useful), adopt `layout.js` for header/footer, verify every Apps
Script call still fires with an unchanged request shape (checked against the
business-logic map in the audit).

**Highest care point:** `flow.html`'s drag-and-drop and `owner.js`'s dialog —
these have real state logic intertwined with rendering; migrate structure/CSS
only, do not touch the JS logic itself except to remove the now-redundant
dark-mode/toggle boilerplate.

---

## Checkpoint 6 — Chat pages (last, most cautious)

`chat.html`, `chat-b.html`: adopt shared fonts/favicon/head only first commit;
visual restyle to match design system as a separate, later commit once
everything else is stable, with an explicit before/after manual
click-through of both conversation flows (FAQ lookup end-to-end, and lead
booking submission end-to-end against the real Apps Script backends) logged
in the commit message.

---

## Checkpoint 7 — Quality pass

1. `firebase serve` walk-through of every page/link per the audit's link
   graph.
2. Lighthouse on: `index.html`, one math leaf (post-template), `flow.html`.
   Target ≥90 Accessibility/Best Practices.
3. Remove `IMG_6982.png`, `IMG_9789.jpeg` (confirmed unreferenced) and the
   duplicate `icons/` vs root favicon set (keep one canonical set,
   reference it everywhere via the shared `<head>`).
4. `README.md`: project layout, "add a new page" recipe, "add a new math
   exercise set" recipe (edit the JSON, no new HTML file), deploy steps.

---

## Open questions (need your answer before I start Checkpoint 1)

1. **`teachers.html` dead links** — `physics.html`/`english.html`/
   `grammar.html` don't exist. Remove those three cards, or do you want
   placeholder "coming soon" pages for them?
2. **Redirect mechanism for the math family** — Firebase Hosting `redirects`
   (real 301, needs a `firebase.json` change, which is otherwise a
   constraint) vs. keeping each old filename as a tiny static HTML stub with
   `<meta http-equiv="refresh">`. The former is cleaner and is explicitly
   permitted by the hard constraints ("except to add redirects"). Confirm
   you're OK with editing `firebase.json` for this.
3. **Query-string vs. path-based routing** for the new math template (see
   Checkpoint 4.2) — I'm recommending query-string to avoid extra rewrite
   rules; flag if you'd rather have pretty paths.
4. **Design direction** — audit proposes evolving the existing blue/green
   palette rather than a hard rebrand, to minimize visual risk. Confirm
   that's the right call vs. a more deliberate rebrand.
5. **Scope/pacing** — do you want me to proceed checkpoint-by-checkpoint with
   a stop-and-review after each (as written above), or push through
   multiple checkpoints per session and only flag true risk points (chat/
   payment logic)?

I'll wait for your answers (or "proceed as proposed") before touching any
code.

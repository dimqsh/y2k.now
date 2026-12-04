# y2k.now

Y2K pieces for coding agents: each piece is an agent skill with a plain HTML, CSS and JS
template, and this repository is also the site that shows every piece live. After
design.how ("design systems for agents"), in the owner's own Y2K style. The pieces come
from his resume page, https://dimqhs.me. On the owner's machine its source is the folder
`../me`; it is not public.

Before any task, load the `harness` skill and follow it. This file holds project facts.

## Commands

| Purpose | Command |
| --- | --- |
| Run locally | `python3 scripts/serve.py` then http://localhost:4180 |
| One piece alone | http://localhost:4180/demo.html?piece=<name> |
| Check one piece | `node scripts/check-piece.mjs skills/y2k-<name>/assets/template` |
| **Verify (done gate)** | `scripts/verify.sh` (syntax, every piece's check, `node --test`) |

No build, no packages, node only. The repository root is the deploy root.

## Not decided yet (owner's calls, do not guess)

- The address. `y2k.now` is the name; the domain itself is registered by someone else
  (seen 2026-12-04). So no file may contain an absolute link to the site: name a page by
  its path (`pieces/<name>/`).
- The licence: none is chosen yet. The repository itself is public, `dimqsh/y2k.now`
  (opened 2026-12-04 on the owner's word). Install commands are written for it in one
  place: `REPO` in `site/site.js`, and `tests/kit.test.js` checks every page against it.
- Which of the owner's pictures may be published. Until then a piece ships
  no picture of his: no photo, no generated TV, spines, stickers or sparkle. Draw in code.
- Nothing is published, pushed or deployed without his word.

## Map

- `skills/y2k/`: the system skill. `assets/tokens.css` (every `--y2k-*` token),
  `references/rules.md` (the rules, each with an id), `references/perf.md` (the performance
  contract).
- `skills/y2k-<name>/`: one piece, one skill. See "The piece contract".
- `index.html`, `pieces/`, `system/`: the site. Its own files are in `site/` (`site.css`,
  `site.js`, `fonts/`). A page shows a piece by loading that piece's own template files, so
  what a visitor sees is exactly what an agent installs.
- `demo.html`: a bare page that mounts one piece, for work on it.
- `scripts/check-piece.mjs`: the check every piece carries a copy of. After changing it,
  copy it over every `skills/y2k-*/scripts/check.mjs` (a test holds them equal).
- `scripts/sync-pages.mjs`: pastes every piece's markup into the pages again, between the
  `<!--y2k:<name>:start-->` and `<!--y2k:<name>:end-->` marks. Run it after a template's
  `.html` changes; `tests/site.test.js` fails while a paste differs from its template.
- `tests/kit.test.js`: the contract, held for every piece and page.
- `DESIGN.md`: the brief, the look and the owner's verdicts. Read before any UI work.

## The piece contract

A piece is a folder `skills/y2k-<name>/` (`<name>`: lowercase, hyphens), self-contained:
it needs no other piece and no token file to work (tokens have fallbacks).

```
SKILL.md                      what an agent reads
assets/template/<name>.html   the markup, a fragment to paste, with a comment on top
assets/template/<name>.css    its styles
assets/template/<name>.js     its script, only if it needs one
references/perf.md            the performance contract, plus this piece's own notes
scripts/check.mjs             a byte-for-byte copy of scripts/check-piece.mjs
```

`SKILL.md`, in this order (design.how's Vault shape):

- Front matter: `name: y2k-<name>`, and `description:` in one sentence that says what it
  builds and ends with "Use when ..." (the words a person would use to ask for it).
- `# Title`, then one or two sentences.
- `## What to build`: the piece in prose an agent could rebuild it from, with the real
  numbers (sizes, times, colours).
- `## Workflow`: numbered. Copy `assets/template/`, read FIXED, change only VARIABLE,
  where to mount it, read `references/perf.md`, run `node scripts/check.mjs <folder>` until
  it prints `ok`.
- `## FIXED`: what makes the piece; keep it.
- `## VARIABLE`: a table `| Name | Default | What it changes |`.
- `## Accessibility`: what it is to a screen reader and a keyboard, and under reduced motion.

The template:

- CSS: every selector starts with `.y2k-<name>` (parts are `.y2k-<name>__part`, states
  `.is-state`), every keyframes name with `y2k-<name>-`. Shared colours come from tokens
  with a fallback that is the token's own value, `var(--y2k-pink, #ff4fa3)`, so the piece
  looks the same with the tokens and without. Nothing is set on `:root`, `body` or a bare tag.
- Knobs are custom properties the block declares on itself and lists under VARIABLE. A
  person changes one on the element (inline, or with a rule that targets it): a value set
  on a parent does not reach it, and `SKILL.md` must not say that it does.
- A piece sets `box-sizing: border-box` on itself and its parts wherever a box has a set
  size and a padding or a border: the page it lands on may have no reset (the flip phone
  came out 38px too wide on such a page).
- The fragment's sample words and links are for a stranger: no word that only makes sense
  on the owner's page, no link into this site, no dead `href="#"`, nothing of his (a
  handle, an address, a city). A part of the fragment that is there only to show the piece
  says so in its comment.
- A loop may only move, turn, scale or fade a finished picture (`translate`, `rotate`,
  `scale`, `transform`, `opacity`). One that has to repaint is named in the stylesheet in a
  comment `/* y2k-repaints: <keyframes name>: <why> */`.
- The stylesheet ends with `@media (prefers-reduced-motion: reduce)`, which names every
  selector that loops and stops it.
- JS: a classic script (not a module, so a page that uses the piece works from `file://`), one IIFE, no
  dependency, no request. It registers `window.y2k.<camelName> = { mount(el, options) }`;
  `mount` returns `{ destroy() }`, which removes every listener and observer it added and
  cancels its frame. When the script runs it mounts every `[data-y2k="<name>"]` on the page
  (at `DOMContentLoaded` if the document is still loading). Options come from `data-*`
  attributes and from custom properties, so a page can set one from its stylesheet without
  touching the pasted markup; every option and every method of the instance is listed
  under VARIABLE.
- A script that is loaded twice does nothing the second time. `mount()` on an element that
  is mounted replaces the first instance and leaves one of everything; `destroy()` from an
  old handle does not touch the new instance; `mount()` always returns `{ destroy() }`.
- Timers are loops too: they stop off screen, in a hidden tab and under reduced motion.
  Read the motion setting from its `change` event into a variable, not from `.matches` in
  every frame.
- A piece that draws on a canvas: stops off screen (IntersectionObserver) and in a hidden
  tab, draws one still frame under reduced motion and listens for that setting to change,
  caps the pixel ratio (`Math.min(devicePixelRatio, 2)`, 1.5 for a canvas that fills a
  section), reads no layout while a frame is drawn (measure in a ResizeObserver), and keeps
  its clock across a pause.
- No `backdrop-filter` inside anything that turns in 3D, no mask and no filter on an element
  that moves (put it on a still child), no angle animated through `@property`. All four
  were measured on the owner's page; `skills/y2k/references/perf.md` has the numbers. One
  exception, the one that file makes: a loop that has to repaint (text filled with a sliding
  picture) is named in the stylesheet as `y2k-repaints`, and it is kept small and slow. The
  glitter text is that case: it keeps its `drop-shadow` on the element whose background
  slides, because the letters repaint on every step of the loop anyway and the shadow has to
  follow them.
- One light, from the upper left.
- Content stays content without the script: a link is an `<a href>`, a control is a
  `<button>`, and what only decorates is `aria-hidden`.
- No picture of the owner's, no external URL, no bundled font (use the token's font stack).

`skills/y2k-cd/` is the worked example of a piece without a script.

## Done in this repo means

- `scripts/verify.sh` passes.
- The piece or page was looked at in a browser at 1280x800 and 390x844, with no console
  error (`browser-check`), and under reduced motion.
- A new piece has its folder, a card on `pieces/index.html` and its page `pieces/<name>/`.

## Gotchas

- Headless Chrome for checks: Playwright is the copy on the machine, which the `browser-check`
  skill finds. Where it lives on the owner's machine is in `.scratch/v0/notes.md` (local, not
  in git).
- The pieces work from `file://`; the site does not. Opened from disk, its links to a folder
  (`pieces/`, `pieces/<name>/`) show a folder listing, not a page. Look at the site through
  `scripts/serve.py`.
- Use `scripts/serve.py`, not `python3 -m http.server` (it drops requests when a page loads
  many files at once).
- `.scratch/` is local and not in git: plans, progress and screenshots live there.

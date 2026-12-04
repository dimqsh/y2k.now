---
name: y2k
description: Gives an agent the tokens, the rules with ids, a reject list and seven ready pieces for building a page, section or component in the Y2K style of Dinmukhammed (Dimash) Arystambek's resume page (near black, a dot wave, glass pills with a beam of light, glitter, die-cut stickers, objects that are never still). Use when someone asks to make a page, section or component Y2K, to apply the y2k.now look, to review UI against it, or to choose which y2k piece to use.
---

# Y2K

A style, not a theme: near black, maximalist on purpose, taken from the resume page of its
author, Dinmukhammed (Dimash) Arystambek, called "the owner" below (live at
https://dimqhs.me). Where this skill and his page disagree, his page wins. The pieces are
separate skills; this one is what they share: tokens, rules, and the order of work. The rules
say where each one comes from: his words with their dates, the notes of his site, a measurement,
or this kit's own contract, and where a rule reads wider than its source it says so as the kit's
own reading. Nothing is written that none of those supports.

## Setup

1. Install: `npx skills add dimqsh/y2k.now --skill y2k`, or copy `skills/y2k/` into the
   project.
2. Put `assets/tokens.css` in the project and load it before any piece. Every piece reads the
   tokens with a fallback, so it works without the file; with it, one file changes the kit.
3. Read `references/rules.md` once and `references/perf.md` before any motion.
4. Install a piece with `npx skills add dimqsh/y2k.now --skill y2k-<name>` and follow its own
   `SKILL.md`. Pieces are plain HTML, CSS and JS: no build, no package, no framework. Change a
   piece's knob on the element itself (inline, or a rule that targets it); a value set on a parent
   does not reach it.

## Steps of a task

1. Say what you are building in one line and which piece, if any, is its nearest kin (see
   Pieces). Reuse a piece before writing one.
2. Lay the page shell (below), then the section: a title band, then the object.
3. Build the object from the rules: its light, its material, its type, its colours.
4. Give it motion of its own, within the performance contract, and its still state.
5. For each piece you used, run its own checker on the folder you copied the piece's template
   into: `node <the piece's skill folder>/scripts/check.mjs <that folder>`, until it prints `ok`.
6. Look at it in a real browser at 1280x800 and 390x844, with the tokens file removed, and with
   reduced motion on. Zero console errors and no sideways scroll at 390px. Take the reject list to
   the screenshot.
7. Report which rule ids you relied on and which you could not meet.

## Priority order

When rules conflict, the earlier wins. This order is this skill's own, not the owner's: it comes
from what the sources say about each kind of rule, and it only settles conflicts.

1. Content works: real links and buttons, a page that reads without the script, keyboard and focus
   (`y2k-behaviour-*`). The kit's contract says "Content stays content without the script", and he
   says "A control exists only if it works."
2. The look his page has: light and materials, type, colour and what he rejected (`y2k-light-*`,
   `y2k-type-*`, `y2k-colour-*` except `y2k-colour-tokens`, `y2k-slop-*`).
3. The performance contract (`y2k-motion-*`). It decides how the look is drawn, never what it
   looks like: his order for the audit was "optimise, change nothing". If a motion rule would
   change a pixel, draw it another way, or name the loop as a repaint.
4. Tokens, not raw values (`y2k-colour-tokens`, the one `y2k-colour-*` rule that is in this tier
   and not in tier 2): a way of writing a colour, which changes no pixel.

## Page shell

From the owner's page: a centred column 912px at most, on `--y2k-paper`, with a 1px solid
`--y2k-line` border (his stylesheet, `.profile`: `border: 1px solid var(--line);` and
`border-bottom: 0;`, so the sides and the top have it and the bottom has none), on `--y2k-page`; a dot grid on the sides (a rolling wave with a
script, a still grid without); sections each opened by a band (`--y2k-band`, between 1px dashed
`--y2k-dash` rules, his `.bar`) with a serif italic title (`--y2k-serif`) and a sticker; a gutter
of 76px on a desktop and 16px on a phone. These are his numbers: the 912px, the gutter and the
16px dot pitch are in his `DESIGN.md`, the 1px borders in his stylesheet. No others for spacing
or radius exist: see "Not written yet" at the end of `references/rules.md`.

## Rules

`references/rules.md` has 59 rules, each `y2k-<topic>-<name> MUST|NEVER|SHOULD ... Because ...`
with its source. Count by topic: light and materials 10, type 6, colour 6, motion and
performance 21, behaviour 12, anti-slop 4. After them comes a short Judgement section (what the
effects on his page belong to, and his glows), which is not rules, and the list of what is not
written. A reviewer cites a rule by its id.

## Reject list

Each is a violation a reviewer can see on a screen or find in a file.

- Gel stickers, jelly lettering, Kalam, Bagel Fat One, Figma Hand (`y2k-slop-gel-jelly`,
  `y2k-type-rejected-faces`).
- A set of contacts or links shown as a row of cards (`y2k-slop-object-not-card`).
- A galaxy of plain dots, not blurred into a glow (`y2k-slop-galaxy-blur`).
- A box in 3D lit from anywhere but the upper left; a flat flap for a side
  (`y2k-light-one-source`, `y2k-light-solid-object`).
- A CSS loop on anything but `translate`, `rotate`, `scale`, `transform`, `opacity` that is not
  named as a repaint; a filter or a mask on what moves; an angle through `@property`; a loop with
  no reduced-motion stop (`y2k-motion-*`).
- A raw hex that a token names (`y2k-colour-tokens`); a font from a CDN (`y2k-type-no-font-cdn`).
- A control that does nothing, a network without a link shown as a dead link, a third-party
  script (`y2k-behaviour-control-works`, `y2k-behaviour-soon`, `y2k-behaviour-no-third-party`).
- One of the kit author's pictures inside a piece (`y2k-behaviour-draw-in-code`).
- An invented fact or number in copy (`y2k-behaviour-true-copy`).
- A page that scrolls sideways at 390px; an emoji used as an icon; a list or a fetch with no empty,
  loading or error state (`y2k-behaviour-no-sideways-scroll`, `y2k-slop-no-emoji-icons`,
  `y2k-behaviour-real-states`).

Judgement, not a rule: a gradient, glow, glass or sparkle that belongs to no thing. See Judgement
in `references/rules.md`: name the thing it belongs to, or ask, or leave it out.

## When to ask

Ask the person you build for, with the smallest question, and keep working on what does not
depend on it:

- A fact for copy that was not given (a title, a number, a date). Never invent it.
- A face outside the four, or a picture of theirs to put in a piece.
- The palette of a new section: the owner asked for "Each section its own colours" and gave no way
  to choose; say which you chose and why.
- A control (button, field, dialog) in this style: there are no such pieces yet.
- A network or link that does not exist yet: show it as "soon" and say so.
- Which of the owner's own pictures may go public: none are shipped in the kit, and the question is
  his, not yours.

Decide everything else from the rules and say what you chose.

## Tokens

All in `assets/tokens.css`, the only place a shared colour, face or time is named.

| Token | Value | For |
|-|-|-|
| `--y2k-page` | `#0a0a0a` | behind everything |
| `--y2k-paper` | `#0e0e0e` | a column or a card on the page |
| `--y2k-band` | `#141414` | a title band on the paper |
| `--y2k-ink` | `#ededed` | text |
| `--y2k-soft` | `#cdcdcd` | text that steps back |
| `--y2k-muted` | `#8f8f8f` | labels, numbers |
| `--y2k-line` | `#2a2a2a` | a solid rule |
| `--y2k-dash` | `#343434` | a dashed rule |
| `--y2k-focus` | `#ff9ad5` | the focus ring |
| `--y2k-pink`, `--y2k-yellow`, `--y2k-cyan`, `--y2k-violet` | `#ff4fa3`, `#ffd36b`, `#6bf0ff`, `#b48cff` | the four lights, in this order round an object: left, top, right, bottom |
| `--y2k-holo-1` to `--y2k-holo-4` | `#ff9ad5`, `#fff3a6`, `#9ff0ff`, `#d4b3ff` | a holographic fill: the same four, paler; use them in order and end on the first |
| `--y2k-shell-1` to `--y2k-shell-3` | `#ffb3d9`, `#ff6fb6`, `#e93f92` | glitter plastic lit from the upper left: light, body, shade |
| `--y2k-screen-1`, `--y2k-screen-2` | `#0b1f3a`, `#17417a` | a small screen of that time |
| `--y2k-glass` | `rgba(14, 14, 16, 0.32)` | the tint of glass |
| `--y2k-gloss` | `rgba(255, 255, 255, 0.2)` | the gloss on the upper half of glass |
| `--y2k-lip` | `rgba(255, 255, 255, 0.34)` | the bright upper lip of glass |
| `--y2k-sans` | Inter | text |
| `--y2k-serif` | Instrument Serif, italic | titles |
| `--y2k-round` | M PLUS Rounded 1c, 900 | big soft words |
| `--y2k-bubble` | Rubik Bubbles | labels on objects |
| `--y2k-lap` | `2.6s` | a light once round an object |

No font is bundled: a token names the first face and then what a system has. The page that uses
the kit loads the faces itself.

## Pieces

Each is its own skill with a template, a FIXED list, a VARIABLE table and a check. Install one
with `npx skills add dimqsh/y2k.now --skill y2k-<name>`. A piece's knobs are custom properties
(and `data-*` attributes) on the piece's own element.

| Piece | What it is | Use when |
|-|-|-|
| `y2k-cd` | A small compact disc that turns, with a real hole and a rainbow going round it, CSS only. | a "now playing" mark, a music sign by a title, a spinning disc icon |
| `y2k-glass-pill` | A pill of glass with a beam of light running round its rim, in the four lights' token colours; a `<button>`, `<a>` or `<span>`. | a tag, a label or a button on glass; a chip with a beam |
| `y2k-glitter-text` | Words filled with a holographic gradient under glitter, with a pink and cyan split; two sizes, CSS only. | a name, a hero word or a big section title |
| `y2k-dot-wave` | A field of dots that rolls like a wave, coloured by four drifting spots of a palette; one script. A page sets the palette, `--avoid` and `--flow` from its stylesheet. | the background of a page or a section, a palette per section |
| `y2k-star-sticker` | A die-cut star sticker with a white border, halftone, gloss and a glyph, bobbing a little, CSS only. | a sticker by a title, icons around an object |
| `y2k-flip-phone` | A pink flip phone in glitter plastic whose screen is a list of contacts; a `--size` knob sets its size in the layout. | a socials or contact block that must be an object, not cards |
| `y2k-cassette` | A compact cassette in 3D that turns under the pointer and the arrow keys and keeps a slow sway. | a track, a tape, a mixtape, a "now playing" object |

If nothing fits, build the object from the rules and the tokens, and name it
`y2k-<name>` by the piece contract (in this kit's `AGENTS.md`: a folder `skills/y2k-<name>/` with
a `SKILL.md`, a template, `references/perf.md` and `scripts/check.mjs`).

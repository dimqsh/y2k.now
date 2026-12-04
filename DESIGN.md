# Design

Agents read this before any UI work. The owner's words and his own page win over this
document. His page is the source of the look: https://dimqhs.me (on the owner's machine its
source is the folder `../me`, with its own `DESIGN.md` and `public/`; it is not public).

## Brief

- Product type: customer-facing. Readers are people who build with coding agents, and the
  agents themselves.
- What it is (owner, 2026-12-04: "давай сделаем свой design.how но новый стиль в своем y2k
  компоненты", then "тип y2k.now"): design.how's idea, design for agents that installs with
  one command, done in his Y2K style and with his own pieces.
- Structure, after design.how: a home page, the pieces (its Vault: each piece shown live and
  installable alone), the system (tokens and rules). Every piece page has a view for people
  and a view for agents (the piece's `SKILL.md`).
- The look is his resume page, not design.how's: near black, a dot wave on the sides, title
  bands with serif italic titles, a glitter name, glass pills with a beam of light, die-cut
  star stickers, a pink flip phone, a cassette. Y2K maximalism, on purpose.
- Motion: expressive. Every loop keeps the performance contract
  (`skills/y2k/references/perf.md`) and comes to rest under `prefers-reduced-motion`.
- Locales: en only.

## Decided

- Pieces are his objects (a pill of glass, a phone, a cassette), not form controls. A control
  library is a later question.
- Templates are plain HTML, CSS and JS: no build, no packages, no framework.
- A piece ships no picture of his. What his page shows with a generated picture (the TV, the
  tape spines, the section stickers, the chrome sparkle) is drawn in code here or left out.
- Not decided, and not to be guessed: the address (the domain y2k.now is someone else's),
  the public repository, the licence. See `AGENTS.md`.

## Fonts

- Text: Inter (variable). Titles: Instrument Serif italic. Big soft words: M PLUS Rounded
  1c 900. Labels on objects: Rubik Bubbles. Self-hosted for the site in `site/fonts/` (files
  from Fontsource, as on his page). Pieces bundle none: they name the token's stack.
- Rejected by the owner on his page, so not here either: Kalam, Bagel Fat One, jelly
  lettering, Figma Hand.

## Tokens

`skills/y2k/assets/tokens.css` is the only place a shared colour, face or time is named.
The four lights go round an object in one order: pink on the left, yellow on top, cyan on
the right, violet below.

## The owner's verdicts (his page's DESIGN.md has them with dates)

- "AI slop": gel stickers, jelly lettering, Kalam. Chosen instead: plain, bold, specific.
- Socials must be "a creative thing, not cards standing there": an object, not a card.
- "plain dots don't make a galaxy, blur it strongly".
- "too static": an object is never still, yet at rest for people who ask.
- "не очень 3d": an object is a solid thing under one light, not a picture with a flap.
- A control exists only if it works.
- Each section its own colours, "like a weather app".
- "optimise, change nothing": the performance contract changes how a thing is drawn, never
  how it looks.

## Rules

`skills/y2k/references/rules.md` holds the rules an agent is checked against, each with an
id. This file is the brief behind them.

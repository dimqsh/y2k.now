---
name: y2k-star-sticker
description: Builds die-cut star stickers in plain SVG and CSS with no script, each with a white cut border, a black ink line, halftone dots on one side, a gloss, a white glyph (heart, @, note, bolt, peace, smile) and a small bob. Use when someone asks for Y2K stickers, star badges or icons, a sticker pack round a picture, or playful stuck-on decoration.
---

# Star sticker

A star cut out of sticker paper, in any colour, with a white glyph on it, bobbing a little as if
it were about to peel off. One shared sprite, one small element per sticker, no script.

## What to build

A hidden SVG sprite holds the shapes once: a pattern of black dots (6px tile, radius 1.4), the
star, and six glyphs. All use the viewBox `-6 -6 112 112`. The star is a five-point path:
drawn first in white with a 13px white stroke (the cut border), then again in the sticker's
colour with a 4px `#111` stroke (the ink line); a halftone of the dots at 20% opacity fills the
lower right half; a white ellipse at 75% opacity, turned -30 degrees, sits at the upper left
as the gloss (one light, from the upper left). Each glyph is white with a `#111` outline of
3.5px, scaled 1.28 round the star's middle: heart, @ (text in the rounded face, weight 900),
note, bolt, peace (ink ring under a white ring) and smile.

A sticker is a wrapper with a width (default 76px, the star is square) and a turn, holding a
bobbing span, holding the svg that `<use>`s the star and one glyph. The span moves up 8px and
turns 7 degrees at the middle of a 3.4 second ease-in-out loop; the svg inside keeps a
`drop-shadow(0 6px 8px rgba(0,0,0,.45))`. Colours on the owner's page: pink `#ff4fa3`, yellow
`#ffd23f`, violet `#9b7bff`, cyan `#5ee7ff`. On a phone width the size shrinks to 74%.

## Workflow

1. Copy `assets/template/` into the project, for example to `components/y2k-star-sticker/`:
   `star-sticker.css` and `star-sticker.html`.
2. Read FIXED before changing anything.
3. Load the stylesheet. Paste the sprite `<svg>` once into `<body>`, and a sticker (the span)
   wherever one goes. The six in `<div class="y2k-star-sticker-set">` are a demo row: keep
   only the stickers you need.
4. To lay stickers round something, put them in a positioned parent, add `is-placed` and set
   `--x` and `--y` as shares of that parent.
5. Change only VARIABLE, as custom properties in the sticker's `style`. Under a
   Content-Security-Policy whose `style-src` has no `'unsafe-inline'`, that inline `style` is
   blocked and every sticker is the default pink, 76px, unturned and with no delay: set the
   knobs in a rule of a stylesheet instead (`.page .sticker-yellow { --color: #ffd23f; }`,
   with that class on the sticker) and take the `style` attributes out of the pasted stickers.
   A knob set in a stylesheet works when that rule comes after `star-sticker.css` or is more
   specific than `.y2k-star-sticker` (for example `.page .y2k-star-sticker`): the piece
   declares its defaults on its own class.
6. Read `references/perf.md`.
7. Check the copied folder with the script in this skill's folder:
   `node <this skill's folder>/scripts/check.mjs components/y2k-star-sticker`. Fix every line
   it prints, and run it again until it prints `ok`.

## FIXED

- The sprite's ids all start with `y2k-star-sticker-`, so they cannot meet another piece's.
  The sprite goes on a page once; a second copy is harmless (identical, the first wins).
- The wrapper bobs, the svg inside keeps the filter. Never swap them.
- The cut border, ink line, halftone and gloss stay in this order; the glyph is white with ink.
- Loops move or turn a finished picture only (`translate`, `rotate`).
- The `@` is text in the token's rounded face (`--y2k-round`, then M PLUS Rounded 1c, Arial
  Rounded MT Bold, system-ui). No font is bundled; with the fallback it is a little wider and
  still reads.
- A glyph is a new `<symbol>` with the same viewBox, drawn white with a `#111` outline and the
  same `translate(50 56) scale(1.28)` frame.
- No sparkle: the owner's is a generated picture. One more shape could be added to the sprite.

## VARIABLE

| Name | Default | What it changes |
|-|-|-|
| `--color` | `var(--y2k-pink, #ff4fa3)` | The star's colour. |
| `--size` | `76px` | The sticker's width. |
| `--turn` | `0deg` | How far it is turned, as stuck on. |
| `--delay` | `0s` | Start of the bob; a negative time keeps neighbours out of step. |
| `--x`, `--y` | `0` | Place, as shares of a positioned parent, with class `is-placed`. |
| `--k` | `1` (0.74 on a phone) | Scale of `--size`. |
| class `is-paused` | off | Holds the bob where it is. |
| glyph | heart | Which `<use href="#y2k-star-sticker-...">` follows the star: heart, at, note, bolt, peace, smile. |

## Accessibility

Stickers only decorate: each carries `aria-hidden="true"` and takes no focus, and the sprite is
hidden too. If one carries meaning, put a text label beside it. Under
`prefers-reduced-motion` the bob stops and the sticker stands still, turned as set.

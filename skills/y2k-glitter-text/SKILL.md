---
name: y2k-glitter-text
description: Builds words filled with a holographic rainbow under sparkling glitter specks, with a pink and cyan split on the edges of the letters, in plain CSS with no script and no picture file. Use when someone asks for glitter text, a holographic or rainbow title, a sparkly Y2K name or headline, or chrome and glitter lettering.
---

# Glitter text

Words that look cut from holographic glitter paper: a pale rainbow in the letters, small
specks of white and pastel light that shift through it, and a thin pink edge on one side and
a cyan one on the other, like a misprinted sticker. One element, one stylesheet, no script.

## What to build

The text is real text, made transparent, with a background clipped to the letters. The
background has two layers. On top, a tile of specks, drawn as an SVG inside the stylesheet
(a data URI), so the piece ships no picture file. Under it, the rainbow.

Two sizes of the same block:

- The name: Instrument Serif italic, 36px (30px on a phone), line height 1, padding
  `4px 3px 4px 0`. The rainbow is `100deg` across the element, pale pink `#ff9ad5` at 0%,
  yellow `#fff3a6` at 28%, cyan `#9ff0ff` at 52%, violet `#d4b3ff` at 76%, pink again at
  100%. The specks tile is 48px. The edge is a `drop-shadow` of 1px: pink `rgba(255, 40, 140,
  0.75)` on the right, cyan `rgba(40, 200, 255, 0.75)` on the left.
- The big word (modifier `y2k-glitter-text--big`): M PLUS Rounded 1c 900, 84px (46px on a
  phone), letter spacing `-0.02em`, padding `0 4px 6px 0`. The rainbow is twice as wide as
  the word, `100deg`: hot pink `#ff4fa3` 0%, pale pink 18%, yellow 36%, cyan 54%, violet 72%,
  hot pink 90%, pale pink 100%. The specks tile is 64px. The edge is 2px, at 0.85 opacity.

The specks are a 96 by 96 grid of random pixels: about 750 of them, on 9% of the tile.
Mostly single pixels, some 2 by 2 squares and 2 by 1 bars, a few white four-armed
sparkles (a plus of 5 pixels). Six colours, all pale: white, cyan `#96f0ff`, yellow
`#fff096`, pink `#ff78b4` and `#ff96d6`, violet `#cdaaff`, each at 60, 80 or 100%
opacity. Sparse and sharp: no blur, no glow. The tile is drawn at 48px or 64px, so one grid
pixel is half to two thirds of a pixel and the specks are fine dust, not dots.

Two loops, both sliding the background inside the letters:

- The name's specks jump in 7 steps (`steps(7)`) every 1.4s towards `48px 32px`, so they
  glitter a few times a second and the rainbow stays where it is.
- The big word's rainbow and specks slide steadily for 7s (`linear`): the rainbow one whole
  lap, the specks to `64px 48px`.

## Workflow

1. Copy `assets/template/` into the project, for example to `components/y2k-glitter-text/`:
   `glitter-text.css` and `glitter-text.html`.
2. Read FIXED before changing anything.
3. Load `glitter-text.css` and paste the elements from `glitter-text.html` where the words
   go. Use a heading element (`h1`, `h2`) for a heading and a `span` for a name in a line.
4. Change only the values under VARIABLE, as custom properties on the element itself (inline,
   or in a rule that targets it): the block declares them, so a value on a parent does not
   reach it. A knob set in a stylesheet works when that rule comes after `glitter-text.css` or
   is more specific than `.y2k-glitter-text` (for example `.page .y2k-glitter-text`): the
   piece declares its defaults on its own class.
5. If the page has the kit's tokens (`tokens.css` of the `y2k` skill), the rainbow takes its
   colours and the two faces from them. Without the tokens it uses the same values and the
   fallback fonts.
6. Read `references/perf.md`: this piece has two loops that repaint, and it says why that is
   allowed and how to keep it cheap.
7. Check the copied folder with the script in this skill's folder:
   `node <this skill's folder>/scripts/check.mjs components/y2k-glitter-text`. Fix every line
   it prints, and run it again until it prints `ok`.

## FIXED

- The fill is a background clipped to the text, on the element that holds the words. Do not
  put an image or a video in it, and do not paint the words in a colour.
- The specks stay a tile inside the stylesheet. Do not replace them with a picture file. The
  tile is a `data:` URI, so a page with a Content-Security-Policy that has an `img-src` needs
  `data:` in it (`img-src 'self' data:`); without it the browser drops the specks and the words
  keep the rainbow and the edges only. To keep `data:` out of the policy, point `--specks` at a
  file of your own.
- The specks are sparse and sharp. More of them, bigger ones, or a blur turns it into noise.
- The rainbow ends on the colour it starts with, so it can slide without a seam.
- The edge split is one pink and one cyan drop shadow, one either side, equal in distance.
- Both loops are named in the stylesheet as repainting (`y2k-repaints`). Keep them as slow
  and as small as they are; do not run them on a whole paragraph.
- The loops stop under `prefers-reduced-motion`, and `is-paused` holds them without
  removing the animation.

## VARIABLE

| Name | Default | What it changes |
|-|-|-|
| `--size` | `36px` (`84px` big) | The font size. 30px and 46px on a phone. |
| `--tile` | `48px` (`64px` big) | The size one speck tile is drawn at: the bigger, the bigger and sparser the specks. The slide is written for these two sizes (it moves 48px and 64px); with another size the specks still slide, by a part of a tile. |
| `--lap` | `1.4s` (`7s` big) | The time of one slide. |
| `--edge` | `1px` (`2px` big) | How far the pink and cyan edges stand off the letters. |
| `--edge-a`, `--edge-b` | pink and cyan, 75% (85% big) | The two edge colours. |
| `--specks` | the built-in tile | The speck tile as any `url(...)`. |
| `--y2k-holo-1` to `--y2k-holo-4`, `--y2k-pink` | `#ff9ad5`, `#fff3a6`, `#9ff0ff`, `#d4b3ff`, `#ff4fa3` | The rainbow (kit tokens). |
| `--y2k-serif`, `--y2k-round` | Instrument Serif, M PLUS Rounded 1c | The two faces (kit tokens); the page loads the fonts. |
| class `y2k-glitter-text--big` | off | The big word instead of the name. |
| class `is-paused` | off | Holds the loop where it is. |

## Accessibility

The words are real text: a screen reader reads them and a person can select and copy them.
Use a heading element where the words are a heading. Rainbow on near black clears
contrast 4.5:1 everywhere along the gradient. The effect is only fill and edge, so nothing
needs a label. In a forced-colors mode the fill and the edge are dropped and the words take
the system text colour. Under reduced motion the specks and the rainbow stand still.

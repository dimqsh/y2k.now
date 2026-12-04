---
name: y2k-dot-wave
description: Builds a field of dots that rolls like a wave behind a page, small and dim in the troughs, big and bright on the crests, coloured by four drifting spots of a palette that can flow into a new one, drawn on a canvas off the page's thread. Use when someone asks for an animated dot grid background, a dot wave, a halftone wave, a Y2K weather-app backdrop, or a background that changes colour per section.
---

# Dot wave

A grid of dots that rolls slowly like a wave. It is the page's background or a banner: it
lights the dark and says which part of the page you are in by its colours.

## What to build

A grid of dots 16px apart, each at the centre of its cell. A slow wave runs across it: each
dot's lift is `0.75 * (0.5 + 0.5 * sin(phase)) + 0.25 * swell`, where `phase = x * 0.017 +
y * 0.009 - 1.1 t + bend` (`bend = 1.4 * sin(y * 0.004 + 0.3 t)`) and `swell = 0.5 + 0.5 *
sin(x * 0.006 - y * 0.012 + 0.5 t)`. The lift gives the dot, in seven steps, a radius of
`0.8 + 1.5 * lift^2` px, an opacity from 0.13 (trough) up to 1 (crest), and a vertical
shift of `2.5 * cos(phase)` px. Dots are grey `#767676` unless a spot reaches them. Four
spots of the palette drift on slow sines (upper left, upper right, lower left, lower right of
the block); each tints the dots within 0.6 of the block's longer side with up to 95 % of its
colour. Default palette: `#ffd84d`, `#8fd3ff`, `#ffb15e`, `#b8e986`. At 30 frames a second.

Without the script the block is the still grey grid, 1px dots `#242424` on 16px. The script
takes that grid away only while dots are really on the canvas.

The palette is changed while it runs: the wave flows from the old colours to the new ones in
1.6 s along CSS `ease`. Under reduced motion one frame of the wave is drawn and a new palette
replaces the old at once.

## Workflow

1. Copy `assets/template/` into the project, for example to `components/y2k-dot-wave/`:
   `dot-wave.css`, `dot-wave.html` and `dot-wave.js`. Keep the three files in one folder:
   the script starts itself as a worker from its own address. Load `dot-wave.js` as its own
   script file; if your build bundles scripts into one file, see `data-worker` under VARIABLE.
2. Read FIXED before changing anything.
3. Load `dot-wave.css` and `dot-wave.js` (a plain `<script src>`, not a module; it mounts
   itself), and paste the block from `dot-wave.html` where the wave goes.
4. As the page's background: give the block `style="position: fixed; inset: 0; z-index: -1;
   --height: 100%"` and put it first in `<body>`. Tell the wave which column covers the
   middle, so no dots are drawn behind it, with a rule in the page's stylesheet:
   `.page .y2k-dot-wave { --avoid: .column; }` (or `data-avoid=".column"` on the block). The
   pasted markup needs no edit and no script. A knob set in a stylesheet works when that rule
   comes after `dot-wave.css` or is more specific than `.y2k-dot-wave` (for example `.page
   .y2k-dot-wave`): the piece declares its defaults on its own class. A bare
   `.y2k-dot-wave { --avoid: ... }` placed before `dot-wave.css` is overruled by it.
5. Change only VARIABLE. To change the palette while it runs, set `--color-1` to `--color-4`
   on the block, or call `y2k.dotWave.get(block).setPalette(['#...', '#...', '#...', '#...'])`.
   A palette that a parent's selector sets (`body[data-sky="pieces"] .y2k-dot-wave { --color-1:
   ...}`) is picked up only when the block is told: after the parent changes, call
   `y2k.dotWave.get(block).refresh()` (see VARIABLE).
6. Read `references/perf.md` before adding any other motion near it.
7. Check the copied folder with the script in this skill's folder:
   `node <this skill's folder>/scripts/check.mjs components/y2k-dot-wave`. Fix every line it
   prints, and run it again until it prints `ok`.

## FIXED

- One script file, a classic script, that is both the page's half and its own worker. Do not
  split it into two files or make it a module: it must work from `file://`, where it falls
  back to the page's thread.
- The file is loaded as its own script, never bundled with other code: the worker is that same
  file, so from a bundle it would run all of the bundle (and fall back to the page's thread
  after whatever that code did on the way). If a build must bundle it, keep a copy of
  `dot-wave.js` as a file of its own and name it with `data-worker` (see VARIABLE).
- The canvas is the script's, made inside the block; the markup carries none.
- The grid is 16px, and the same 16px as the still grid in the stylesheet.
- The palette is mixed in the script. Never read `getComputedStyle` in a frame.
- A script that is loaded twice does nothing the second time, on the page and in the worker.
- The block's custom properties and data attributes are read when the wave mounts, when the
  block's own `style`, `class` or `data-avoid` / `data-flow` changes, and on `refresh()`:
  never in a frame, and not when something else on the block (an inline `transform`, the
  script's own `is-live`) changes.
- Nothing is drawn off screen or in a hidden tab; the wave's clock keeps its place across a
  pause.
- One frame under reduced motion, no loop; the setting is listened to.
- The wave is drawn on the canvas that is on the page, WebGL first, 2D if it fails, the page's
  thread if a worker cannot take the canvas; a graphics context that is lost for good brings
  the still grid back and restarts the wave on a fresh canvas.
- `destroy()` leaves no loop, no worker, no canvas, no listener.

## VARIABLE

| Name | Default | What it changes |
|-|-|-|
| `--height` | `320px` | The block's height (`100%` as a fixed background). |
| `--ground` | `var(--y2k-page, #0a0a0a)` | What the dots lie on. |
| `--color-1` to `--color-4` | `#ffd84d`, `#8fd3ff`, `#ffb15e`, `#b8e986` | The four spots: upper left, upper right, lower left, lower right. Any CSS colour. Changing one on the block flows. |
| `--avoid` | `none` | A selector: the dots under that element's width are not drawn (a page's column). See the syntax below. |
| `--flow` | `1600` | Milliseconds a new palette takes to flow in: a number, or with a unit (`1.6s`, `1600ms`). |
| `data-avoid` | none | The same as `--avoid`, as an attribute on the block. Wins over `--avoid`. |
| `data-flow` | none | The same as `--flow`. Wins over `--flow`. |
| `data-worker` | the script's own address | The address of `dot-wave.js` as a file of its own, which the worker runs. Needed only when the page's script is a bundle. Relative to the page; read once at mount. The same as the `worker` option. A wrong address, or one on another origin, costs nothing: the wave is drawn on the page's thread. |
| `mount(el, options)` | none | `y2k.dotWave.mount(el, { flow, avoid, colors, worker })` mounts a block by hand (the script has mounted every block already) and returns `{ setPalette, refresh, destroy }`; without an element it returns the same, doing nothing. `flow` is milliseconds, `avoid` a selector or an element, `colors` four CSS colours that stand for the block's own, `worker` the address of the worker's file (as `data-worker`). An option wins over the attribute, the attribute over the property. |
| `get(el)` | none | `y2k.dotWave.get(block)`: the live instance of a block, or `null`. |
| `setPalette(list)` | none | `y2k.dotWave.get(block).setPalette([...])`: four colours, flowing. |
| `refresh()` | none | Reads `--color-1` to `--color-4`, `--avoid` and `--flow` from the block again. |
| `destroy()` | none | `y2k.dotWave.get(block).destroy()` stops the wave and brings the still grid back. |

`--avoid` holds a selector, and a custom property holds text, so write it bare or in quotes:
`--avoid: .column;`, `--avoid: "main > .column";` and `--avoid: #page, .column;` all work (a
pair of quotes round the whole value is taken off; use them when the selector has none of its
own). `none` or nothing means no column; a selector that matches nothing, or is not a
selector, means the same. The first match is the element. The value is read once at mount and
again on `refresh()`, so a column that is added to the page later needs a `refresh()`.

A page sets both from its stylesheet and leaves the pasted markup alone. A knob set in a
stylesheet works when that rule comes after `dot-wave.css` or is more specific than
`.y2k-dot-wave` (for example `.page .y2k-dot-wave`): the piece declares its defaults on its own
class.

```css
.site-wave .y2k-dot-wave { --height: 100%; --avoid: .column; --flow: 900; }
body[data-sky="pieces"] .y2k-dot-wave { --color-1: #9be7c4; --color-2: #8fb8ff; --color-3: #c9b6ff; --color-4: #d6f5a8; }
```

The wave looks at its own block, so when a rule on a parent (the `data-sky` above) changes
what the block's properties come to, the block is not told. Call `refresh()`; the new colours
flow in, and a changed `--avoid` is laid out again:

```js
document.body.dataset.sky = 'pieces';
y2k.dotWave.get(document.querySelector('.y2k-dot-wave')).refresh();
```

Changing the block's own inline `style` (`block.style.setProperty('--color-1', ...)`), its
`class` or its `data-avoid` / `data-flow` needs no call: the wave sees that itself.

## Accessibility

The block is decoration: `aria-hidden="true"`, no focus, `pointer-events: none`, so it never
catches a tap or a scroll. Under `prefers-reduced-motion: reduce` the wave stands still in one
frame; it is drawn again, still, when the size or palette changes. Keep the text on top of it
at a contrast that holds over the brightest crest.

---
name: y2k-glass-pill
description: Builds a pill of glass with a beam of light running round its rim, as a span, a link or a button, drawn on a small canvas behind the glass with one shared frame loop. Use when someone asks for a glassmorphism pill, tag, chip or button, a glass button with a glowing border, a light that runs round a badge, or a Y2K "now playing" label.
---

# Glass pill

A small pill of dark glass with a coloured beam of light going round it: a tag for a side, a
chip, a button. The beam shows whole and sharp in the rim and softened through the glass.

## What to build

A pill at least 30px tall, `border-radius: 999px`, padding `0 12px` (`0 10px` and 12px text
under 640px), gap 6px, text 13px Inter at weight 500 in `--y2k-soft`, `--y2k-ink` on hover.
The border is a real 1.5px and transparent, so the browser snaps it to the screen's pixels.

The glass is a layer inside the border: a tint `rgba(14, 14, 16, 0.32)`, a white gloss
`rgba(255, 255, 255, 0.2)` fading to nothing down the upper 48%, a faint white wash over all
of it, an upper lip (`inset 0 1px 0` at 0.34 white), a lower hairline (0.08) and a 1px
hairline all round (0.07). Hover lifts the tint to `rgba(130, 130, 140, 0.3)`, pressing to
`rgba(190, 190, 200, 0.3)`, over 0.25s. The focus ring is 2px `--y2k-focus`, 2px away.

Behind the glass lies a canvas the size of the border box. Its colours are painted once for a
size on a canvas of their own: a soft spot of pink at the left end, yellow along the top,
cyan at the right end, violet along the bottom (each about 15 to 30px thick, brightest on the
edge), a pale 1.5px line all round, and the colours once more in the rim alone; then cut to
the pill's shape. Each frame draws those colours onto the page's canvas and cuts a fan-shaped
window out of them with `destination-in`: a conic gradient, clear for the first 24% of the
turn, rising to full between 38% and 48%, full to 82%, falling away by 97%. The window runs
once round the pill in 2.6 seconds, 30 frames a second. Pills are told apart by their
`--lead`, the share of the lap their beam starts ahead. One frame loop serves every pill on
the page; it stops when none is in sight and when the tab is hidden.

## Workflow

1. Copy `assets/template/` into the project, for example to `components/y2k-glass-pill/`.
2. Read FIXED before changing anything.
3. Load `glass-pill.css` and `glass-pill.js` (a classic script, at the end of the body), and
   paste the element from `glass-pill.html` where it goes. Put `data-y2k="glass-pill"` on
   every pill: the script mounts them itself. For one made later:
   `const pill = y2k.glassPill.mount(el)`, and `pill.destroy()` to remove it. For a pill the
   script mounted itself, `y2k.glassPill.get(el)` gives its live handle (or `null`).
4. Change only the values under VARIABLE.
5. A second load of the script does nothing. `mount()` on an element that is already mounted replaces the first instance; a handle from the replaced instance can no longer touch the new one. If the page has the kit's tokens (`tokens.css` of the `y2k` skill) the pill takes its four
   colours, the glass, the lip, the gloss, the focus ring and the faces from them; without
   them it uses the same values.
6. Read `references/perf.md` before adding any other motion or filter to it.
7. Check the copied folder with the script in this skill's folder:
   `node <this skill's folder>/scripts/check.mjs components/y2k-glass-pill`. Fix every line it
   prints, and run it again until it prints `ok`.

## FIXED

- The beam is drawn on a canvas that lies behind the glass, never as CSS masks that turn
  and never with a `backdrop-filter`: there is nothing but the pill to frost, and masks that
  turn cost about 40% more compositor and GPU work.
- The border is real and 1.5px; the glass sits inside it. That is why the beam is sharp in
  the rim.
- The colours are painted once per size, on their own canvas; the frame only cuts the window
  out of them on the page's canvas, with `destination-in`. No third canvas, no clip per frame.
- Size, colours and lap are read when the size changes (ResizeObserver), never in a frame.
- 30 frames a second, one loop for all pills, the pixel ratio capped at 2 and taken again when the window moves to a screen of another ratio (media query, and a check on `resize`).
- The loop stops off screen and in a hidden tab, and keeps its clock across a pause.
- Where `createConicGradient` is missing no canvas is added and the pill stays plain glass.
- The element is a `<button>`, an `<a>` or a `<span>`; the canvas is `aria-hidden`.
- The glass is made for a dark page: the text is `#cdcdcd` on a 0.32 dark tint, which cannot
  be read on a light background. On a light page, put the pill on a dark panel.
- The pill resets what a page's rules for `button`, `a`, `span`, `canvas`, `img` and `svg`
  would bring in (width, letter and word spacing, case, shadows, hover and active
  backgrounds, the canvas's `max-width`); the beam's canvas is never squeezed.
- The reduced-motion setting is kept in a variable that the query's `change` event updates;
  `.matches` is never read in a frame (Chrome then stops sending the event).

## VARIABLE

| Name | Default | What it changes |
|-|-|-|
| `--lead` | `0` | Where in the lap this pill's beam starts (0 to 1), so neighbours do not run in step. Also `data-lead`. |
| `--lap` | `var(--y2k-lap, 2.6s)` | The time of one beam once round. Also `data-lap`. |
| `--edge-left` | `var(--y2k-pink, #ff4fa3)` | The colour at the left end. Any CSS colour: hex, a name, `hsl()`, `oklch()`, a token that resolves to one. The script paints it on a pixel and reads it back; one the browser rejects (or a fully clear one) falls back to the default. |
| `--edge-top` | `var(--y2k-yellow, #ffd36b)` | The colour along the top. |
| `--edge-right` | `var(--y2k-cyan, #6bf0ff)` | The colour at the right end. |
| `--edge-bottom` | `var(--y2k-violet, #b48cff)` | The colour along the bottom. |
| `.y2k-glass-pill__name` | off | Pink to cyan text for a name on the pill. |
| `.y2k-glass-pill__icon` | off | A 14px stroked icon before the label. |
| `mount(el, { lap, lead })` | | The same two knobs as options. `lap` is read as `--lap` and `data-lap` are: `3`, `'3'`, `'3s'` and `'3000ms'` all mean three seconds; `lead` is a number. A value that is not one (a word, `NaN`, zero or negative for `lap`, `null`, an object) is ignored and the next source is used (the element's `data-` attribute, then its custom property, then the default). It returns a handle `{ destroy(), refresh() }`; for `null`, a string or anything that is not an element it returns a handle whose methods do nothing. Set the knobs on the element itself (inline or a rule that targets it); a value set on a parent does not reach it. |
| `handle.destroy()` | | Removes the canvas and stops the pill; safe to call twice. A handle of a replaced mount touches nothing. |
| `handle.refresh()` | | Takes the colours, `--lap` and `--lead` again, after one was changed from outside (including `currentColor`, which is read from the pill's own `color` when the pill is measured). |
| `y2k.glassPill.get(el)` | | The live handle of a mounted pill, also one the script mounted itself, or `null`. |

A knob set in a stylesheet works when that rule comes after `glass-pill.css` or is more specific than `.y2k-glass-pill` (for example `.page .y2k-glass-pill`): the piece declares its defaults on its own class.

## Accessibility

A `<button>` and an `<a>` keep their roles, names and tab order; a `<span>` is plain text.
The focus ring shows from the keyboard only (`:focus-visible`). The canvas is decoration and
`aria-hidden`. Without the script the pill is glass with a faint rim and still works. Under
`prefers-reduced-motion` one frame is drawn, the beam resting on the lower left, nothing
loops, and the tint no longer fades on hover; a change of the setting is followed live.

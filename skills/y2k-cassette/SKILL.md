---
name: y2k-cassette
description: Builds a compact cassette in 3D that turns under the pointer and the arrow keys, keeps a slow sway, and shows a title, a running time, a colour and reels whose tape winds across. Use when someone asks for a 3D cassette or tape, a retro mixtape card, a Y2K music object that can be turned and flipped to side B, or a "now playing" tape.
---

# Cassette

A real-sized compact cassette you can pick up and turn: both sides and the edges are solid,
the light slides over the label as it turns, and at rest it sways a little. One block of
markup, one stylesheet, one script.

## What to build

A box 100.4 x 63.8 x 12 mm drawn to width `--w` (440px at most, 76vw on a phone): height is
0.6355 of the width and depth 0.1195. It stands in a perspective of 2.72 times its width, at
rest turned `rotateX(-10deg) rotateY(-24deg)`, so it shows its face, its right edge and a
little of its top.

Front and back are 1004 x 638 pictures. A dark plastic shell (top `#333336`, bottom
`#151517`) with a 0.09 white hairline and a faint grain, five grey screws (four corners and
one in the head opening), a black frame and on it a cream label (`#f4efe2` to `#e6dfcc`)
with two ruled lines. The upper part of the label holds the side's letter, A on the front
and B on the back, in M PLUS Rounded 900 at 118 units, in the tape's colour; a stripe 8
units tall in the same colour runs under it. The lower band is grey (`#d9d7d0` to `#c2c0b9`)
and holds, from the left: a square 104 units in the tape's colour with a white sound mark
of three broken rings; the window, a black rounded bar 524 x 116; a 104-unit box with a
thin dark border and the running time in Inter 800 at 40. Under the window: the title (all
capitals in Rubik Bubbles at 50, or Instrument Serif italic at 62; a title longer than 660
units is pressed to fit), a small line "CREDIT . SIDE A" in letter-spaced Inter and a note
at the right. Below the label the head opening is a darker trapezoid with two round holes
and two square ones.

Behind the window are two reels. Each has a brown pack of tape (a radial gradient of four
browns) and a white hub with four notches on it. The pack is scaled by the square root of
`0.34^2 + (1 - 0.34^2) * share`, where share is the tape left on that reel: the left (supply)
reel holds `1 - p`, the right (take-up) reel `p`, p being how far the side has wound. The hubs
turn once in 2.4 seconds. The window is covered by smoked plastic (28% near black) with a
streak of light across it.

The four edges are plain dark plastic: the top with two screw holes, the bottom with the
head opening, the tape window slot and two round pins, the left and right with a centre
seam. Each is a 1px overlap past the face's edge, so the box has no crack at any angle. A
band of light three faces wide slides over each big face by `translate` as the cassette
turns: one light, from the upper left. A glow of the tape's colour sits behind it.

Turning: a drag turns it (0.45 degree of yaw per pixel across, 0.35 of pitch per pixel up
or down, pitch held between -50 and 50) and a let-go keeps the hand's speed, measured over
the last 50 ms of the drag (a hand that rests 0.1 s before it lets go throws nothing). The
speed decays by 8% every 1/60 of a second: the turning follows the clock, not the frame
count, so a 120 Hz screen throws it as far as a 60 Hz one. The arrow keys push it the same
way. When it is first seen it spins in from -200 degrees and settles exactly at the rest
pose (yaw -24, whatever the refresh rate or the unevenness of the frames). Left alone it
sways 3 degrees in pitch over 14.5 seconds and 7 in yaw over 10.7. Under reduced motion it stands still and a drag or a key turns it by
exactly that much and stops. The reels wind on the cassette's own clock (a side in `run`
seconds); a page can drive them instead with `instance.setProgress(0..1)`.

## Workflow

1. Copy `assets/template/` into the project, for example to `components/y2k-cassette/`:
   `cassette.css`, `cassette.js` and `cassette.html`.
2. Read FIXED before changing anything: it is what keeps the box solid and cheap.
3. Load `cassette.css` and `cassette.js` (a classic script, not a module), and paste the
   block from `cassette.html` where the cassette goes. The script builds the faces inside
   every `[data-y2k="cassette"]` when it runs. For a second cassette paste the block again
   with its own words and colour.
4. Change only the values under VARIABLE: `data-*` on the block, or the custom properties
   `--w` and `--ink` on it. From script: `y2k.cassette.mount(el, options)` returns
   `{ destroy(), setProgress(p), setRolling(on) }`.
5. If the page has the kit's tokens (`tokens.css` of the `y2k` skill), the colour, the four
   faces and the focus ring come from them. Without it the same values are used.
6. Read `references/perf.md` before adding any other motion.
7. Check the copied folder with the script in this skill's folder:
   `node <this skill's folder>/scripts/check.mjs components/y2k-cassette`. Fix every line it
   prints, and run it again until it prints `ok`.

## FIXED

- The box keeps `transform-style: preserve-3d`, and nothing on it or above it may animate
  `opacity`, take a `filter` or a `backdrop-filter`, or be masked: any of them flattens the
  box while its faces show. The glow is a still sibling.
- Faces use `backface-visibility: hidden`, and the six faces overlap by 0.5px at the
  edges. The light bands move by `translate` on their own layers.
- The script writes one `transform` on the box and one `translate` per light band each
  frame, reads no layout in a frame, and runs one shared loop for every cassette.
- Every step of the turning is worked out from the time since the last one (a speed that
  decays by 8% per 1/60 s moves `speed * (1 - 0.92^k) / 0.08` in `k` such frames and keeps
  `speed * 0.92^k`, so any cutting of the time gives the same angle), and one step is
  capped at 50 ms: after a stall or a hidden tab it does not fling.
- The loop stops off screen and in a hidden tab, keeps its clock across a pause, and
  starts none under `prefers-reduced-motion` (the cassette then stands at
  `rotateX(-10deg) rotateY(-24deg)` with its reels 40 % wound).
- `touch-action: pan-y`, and no `preventDefault` on a pointer event: a finger moving up or
  down still scrolls the page.
- Ink comes from `--ink` (or `data-ink`, which wins) and the words from `data-*`; ids
  inside the pictures are made unique for each cassette.
- The motion setting is kept in a variable fed by the query's `change` event, never read
  from `.matches` in a frame: that read makes Chrome drop the event.
- A script loaded twice does nothing the second time (the first copy and its cassettes
  stay). `mount(null)` (or anything that is not an element) returns a handle whose methods do
  nothing; so does the handle of a cassette that was destroyed or mounted again.
- The faces are built with `innerHTML` (they are big pictures). Under
  `require-trusted-types-for 'script'` the script hands them over through a policy named
  `y2k-cassette`, so a page that lists its policies needs `trusted-types y2k-cassette`;
  without that the block stays the flat label (the script leaves the attributes as they were and
  warns in the console).

## VARIABLE

| Name | Default | What it changes |
|-|-|-|
| `data-title` | `Side Project` | The title on the label (and in the accessible name). A sample: put your own. |
| `data-time` | `3:42` | The running time in the box. |
| `--ink` | `var(--y2k-pink, #ff4fa3)` | The colour of the stripe, the letter, the sound mark and the glow. Set it from a stylesheet or inline; the fragment ships without `data-ink` so a stylesheet's rule works. |
| `data-ink` | unset | The same colour from an attribute (or the `ink` option). When present it wins over `--ink`, written inline by the script. Order: option, `data-ink`, `--ink`, token. |
| `data-face` | `bubble` | The face of the title: `bubble` (Rubik Bubbles, capitals) or `serif` (Instrument Serif italic). |
| `data-credit` | `Mixtape` | The small line before "SIDE A" (a sample; empty shows just "SIDE A"). |
| `data-note` | `High bias` | The small note at the right of that line (a sample; empty shows none). |
| `data-run` | `120` | Seconds the reels take to wind one side on their own clock. |
| `data-intro` | `spin` | `none` skips the first spin-in. |
| `--w` | `min(440px, 76vw)` | The cassette's width; every other size follows. Takes any length: px, rem, em, vw, cqi, and `min()`, `max()`, `clamp()`, `calc()` of them. Not a percentage (also not inside `min()`): the height and the depth are worked out from it, and a `%` there resolves to nothing, so the card shows nothing. |
| `mount(el, options)` | none | `y2k.cassette.mount(el, options)` mounts one block by hand and returns `{ destroy(), setProgress(p), setRolling(on) }`. `options` takes `title`, `time`, `ink`, `face`, `credit`, `note`, `run` and `intro` (the `data-*` names without the prefix) and wins over the attributes. Mounting an element again destroys the first mount; `mount(null)` returns a handle that does nothing. |
| `destroy()` | | Stops the loop, removes the faces, the listeners and the observer, and puts back the `role`, `aria-label`, `tabindex` and `--ink` the block had. A handle that was destroyed (or replaced by a second `mount`) does nothing afterwards. |
| `setProgress(p)` | the own clock | A page drives the reels with 0 to 1; no argument gives them back. |
| `setRolling(on)` | `true` | `false` stops the hubs and the own clock, as when a clip is paused. |

A knob set in a stylesheet works when that rule comes after `cassette.css` or is more
specific than `.y2k-cassette` (for example `.page .y2k-cassette`): the piece declares its
defaults on its own class.

## Accessibility

The block is a `role="group"` with an accessible name that says the title, the time and how
to turn it; it takes focus (`tabindex="0"`) and the four arrow keys turn it, so the drag has
a keyboard way. The pictures are `aria-hidden`. Without the script the block is a flat
label that says the title and the time. Under reduced motion nothing sways, spins in or
winds, and the hubs stand still; turning by drag or key still works, step by step.

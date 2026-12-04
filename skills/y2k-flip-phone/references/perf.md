# Performance contract

Every piece keeps these rules. `scripts/check.mjs` checks what can be read from the source;
this file says why. The numbers come from the page the pieces were cut from, measured in
Chrome traces with a busy loop running beside (a light page makes macOS slow its clock).

## A loop only moves a finished picture

- A CSS loop may change `translate`, `rotate`, `scale`, `transform` and `opacity`, nothing
  else. The compositor does those alone, and the page's thread stays free. Anything else
  repaints on every frame.
- A loop that has to repaint (text filled with a sliding picture, a dash along a path) is
  named in the stylesheet: `/* y2k-repaints: <keyframes name>: <why> */`. Keep such a
  loop small and slow.
- No angle animated through `@property`: it repaints on every frame. Turn a finished disc.
- A filter goes on a still child, not on what moves: on the mover it runs again on every
  frame, on the child it is drawn once.
- No mask on what turns: a mask is one more surface for the compositor on every frame. A
  beam built of two masks that turned cost about 40 % more compositor and GPU work in its
  section. Bake the fade into the picture that turns.
- No opacity animation on a `preserve-3d` box while its faces show: it flattens the box.
- No animated `transform-origin`: it takes the transform off the compositor. Keep the
  origin and move the pose.
- No colour eased through a registered property over big gradients: eased over 0.4 s it
  repainted three large layers on every frame. One change of the colour took 821 paints
  with the easing and 351 with the colour changed at once (2026-12-04; a mask came off one
  of those layers in the same change, so the two were measured together).

## Pause when nobody is looking

- A script's loop stops when its element is off screen (IntersectionObserver) and when the
  tab is hidden (`visibilitychange`, `document.hidden`).
- It keeps its clock across a pause, so a scroll back does not jump.
- A CSS loop that is out of sight is paused, not removed: a removed animation loses its
  layer, and building layers again costs frames while the page scrolls.

## Reduced motion

- Read `prefers-reduced-motion: reduce` before starting, and listen for a change.
- When it is set, a script draws one still frame, the one that best stands for the piece,
  and starts no loop. The stylesheet's last block stops every CSS loop.
- A still piece must still work: a tap still flips, opens or picks, without the motion.

## Canvas

- The backing store is the CSS size times `Math.min(devicePixelRatio, 2)`, never more. A
  canvas that fills a section caps at 1.5.
- Measure in a ResizeObserver, never while a frame is drawn: a box asked for in the middle
  of a frame makes the browser work out style there and then (11 ms a second, measured).
- 30 frames a second is plenty for a slow light.
- Draw into the canvas that is on the page. A second canvas drawn into the first on every
  frame costs the GPU thread a texture upload each time; a picture that does not change may
  be painted once on a second canvas and reused.
- A blur over a live canvas is drawn inside the canvas, not with a CSS filter on it.

## Dispose

- `mount()` returns `destroy()`: stop the loop, cancel the frame, disconnect every
  observer, remove every listener, drop the WebGL context if there is one.
- A second `mount()` on the same element must never leave two loops running.

## Glass

- `backdrop-filter` sees nothing from inside a plane that turns in 3D: Chrome gives such a
  plane a surface of its own. Frost what is behind the glass where it is drawn.

## Pointer

- Never call `preventDefault` on a pointer event the piece only decorates: a finger moving
  across it must still scroll the page.

## This piece

- Nothing loops except the gleam: a band of light inside the lid and one inside the base, each
  sliding by `translate` (7 s, the base 0.35 s behind). The shell clips it with its own
  `overflow: hidden`, so no mask is needed. The script adds `is-away` while the phone is out of
  sight and the stylesheet pauses both (paused, not removed, so the layers stay).
- The buzz is one 0.8 s `rotate` and `translate` on the whole phone, and three rings that
  `scale` and fade. The rings carry soft shadows and measured cheap, since they only scale a
  finished picture. Do not give the phone's shell a filter or a mask: it turns in 3D and moves.
- The lid turns by `transform` only. `perspective` sits on the block, not on the page.
- A shut lid is drawn over the keys with `z-index: 1`; without it the later base paints over it.
- The glitter is a still SVG background (a data URI in `--flakes`), drawn once per layer. It is
  not animated and has no blend mode. About 43 KB of the stylesheet: set `--flakes: none` for
  a plain shell if the weight matters more than the sparkle.
- No `requestAnimationFrame`: the run down the contacts and the buzz are timers that check, each
  time they fire, that the phone is seen, the tab is visible, nobody touched it for 6 s and
  reduced motion is off. Timers stop when the phone leaves the screen and when the setting
  turns on, and start again when they come back. `destroy()` clears them with the observers
  and listeners.
- The timers also stop in a hidden tab (`visibilitychange`) and neither re-arms itself while
  the phone is off screen, the tab is hidden or reduced motion is on; the motion and
  visibility settings live in variables fed by their events, not read per tick.
- `--size` costs nothing at run time: every length is `calc(N * var(--u))`, resolved once.
  Prefer it to `scale` from outside, which keeps the full layout box and resamples the text.
- Many phones on a page are many 3D layers: one or two is nothing; keep the rest shut or
  `is-away`.

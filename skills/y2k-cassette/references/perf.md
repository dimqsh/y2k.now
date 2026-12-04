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

- The turning is a script loop, not a CSS one, so it is held to the script rules: one shared
  frame loop for every cassette on the page, stopped for a cassette that is off screen and for
  every cassette while the tab is hidden. Each keeps its own clock (time spent awake), so
  coming back never jumps the sway or the reels.
- Each frame writes one `transform` on the box that turns and one `translate` on each of the
  two light bands, nothing else. The pose is never eased through CSS and no layout is read.
- Opacity is never animated on the turning box: it flattens `preserve-3d` while the faces show.
  The glow behind it is a still sibling. The grain filter lives inside the faces' pictures,
  so it is drawn once with them, not again as the box moves.
- No `backdrop-filter` anywhere in the box. The window's smoked plastic is a plain tint.
- The reels' hubs turn with a CSS `rotate` that is paused (not removed) while the cassette is
  out of sight. The tape on each reel is scaled four times a second, and `transition: scale`
  smooths it.
- Under reduced motion no loop is started: the cassette stands at a three-quarter view
  (`rotateX(-10deg) rotateY(-24deg)`), the reels at 40 % wound, and a drag or an arrow key
  turns it by exactly that much and stops there. A change of the setting is followed live, both ways: the
  setting is a variable fed by the query's `change` event (one query per cassette, read once
  at mount). Never read `.matches` in a frame: Chrome refreshes the query's own copy on that
  read, finds nothing changed afterwards and sends no event, so switching reduced motion on
  while the loop ran was missed (switching off worked, as the loop was not reading then).
- The surface is touch-action `pan-y`: a finger moving up or down scrolls the page, so a
  tall page of pieces is never trapped by one cassette.
- The turning goes by elapsed time, not by frames. Speeds are degrees per 1/60 s and decay by
  `DECAY` (0.92) per such frame; a step of `dt` ms (at most 50, none on the first frame after a
  wake) moves the angle by `speed * (1 - DECAY^k) / (1 - DECAY)` and keeps `speed * DECAY^k`,
  with `k = dt / (1000/60)`. That sum is exact however the time is cut, so the first spin, thrown
  at `(REST_Y - SPIN_FROM) * (1 - DECAY)` degrees per 1/60 s, rests at -24 at any refresh rate
  and with uneven frames (measured 2026-12-04, sway off: -24.00 at 30, 60, 90, 120 and 144 Hz,
  and for 8/16/33/7 ms; before, -17.3, -24.0, -26.2, -27.3, -27.9 and -21.5). A let-go of the
  same speed travels 60.0 degrees at each rate (before 62.5 at 30 Hz, 58.6 at 144). The sway
  and the reels already ran on the clock (ms awake); the sway's fade-in is counted in 1/60 s
  frames of that time. A drag hands the speed on in the same unit, and takes it from the
  last 50 ms of the drag, not from one event: where the pointer went in that time, divided by
  the time. One event will not do: two moves can carry the same time, a fast mouse sends one
  every millisecond, and a 120 Hz screen sends half the distance per event. A hand that
  rests 0.1 s before it lets go throws nothing.
- The faces go in through a `trusted-types` policy named `y2k-cassette` where the browser has
  Trusted Types, and the block is left as it was if the page refuses it. A destroyed handle,
  and the one `mount(null)` returns, do nothing.
- A script loaded twice returns at once; no second loop, no second set of cassettes.
- Each cassette is about 175 elements (most of them inside the pictures). A page of a dozen
  is fine; the off-screen rule keeps only what is in view in the loop.

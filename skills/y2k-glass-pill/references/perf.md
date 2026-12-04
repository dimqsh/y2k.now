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

- One frame loop serves every glass pill on the page. A page with a dozen costs a dozen
  small canvas draws every 32 ms, not a dozen loops; a pill that is out of sight is skipped.
- The colours of a pill's edge are painted once for a size on a canvas of their own and
  cut to the pill's shape there. Each frame draws them onto the canvas that is on the page
  and cuts the fan-shaped window out of them with `destination-in` on that same canvas: a
  third canvas drawn into the first costs a texture upload every frame (measured).
- The size, the pixel ratio, the colours and the lap are read in the ResizeObserver's
  callback. `draw()` and `loop()` read nothing from the page.
- There is no `backdrop-filter` on the glass and no mask: the beam is a canvas, not two
  masks that turn (about 40 % more compositor and GPU work in the section, measured).
- `createConicGradient` may be missing in an old browser: then no canvas is added, the
  border stays a faint line and the pill is plain glass.
- Under reduced motion one frame is drawn, the beam resting on the lower left, and it is
  redrawn if the setting changes. The setting is a variable (`calm`) fed by the query's
  `change` event; `.matches` is read once when the first pill is mounted and never in
  `loop()`, `phaseOf()` or `start()`: reading it there refreshes the query's own copy and
  Chrome then never sends the event (switching the setting on froze the beam mid-lap).

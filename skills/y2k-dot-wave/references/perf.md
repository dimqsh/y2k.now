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

- The wave is drawn off the page's thread: the script starts itself as a worker (its own address, read from `document.currentScript` while it first runs) and hands it the canvas. If a worker cannot take the canvas it is drawn on the page's thread, with the same code. Both ways are tested: with `Worker` deleted before the script loads, and with WebGL refused.
- One draw call a frame with WebGL (one point per dot), seven fills with the 2D canvas. 30 frames a second. The 2D way paints the colours once, eight times smaller, and fills the dots with that picture.
- The palette is mixed in the script, from the old colours to the new, along CSS `ease` over 1.6 s. Nothing reads `getComputedStyle` in a frame: the block's colours are read when they change (a MutationObserver on its `style` and `class`) or when `setPalette()` is called.
- The size is measured in a ResizeObserver and sent on. The backing store is capped at 1.5 times the CSS size, because the block fills a section; the original page uses 2, and at 2x the two cannot be told apart.
- The clock is the script's own: it moves only while frames are drawn and never by more than 0.1 s at a step, so a scroll back or a returning tab continues the wave where it stood.
- Off screen (IntersectionObserver) or in a hidden tab nothing is drawn and no frame is asked for. Under reduced motion one frame is drawn (the wave at 4 s); a new palette then replaces the old at once, in one more still frame, with no loop.
- `destroy()` stops the loop, terminates the worker, drops the graphics context, removes the canvas and brings the still grid back.
- Many waves on a page are many canvases and many workers. One behind the page is the intended use; use at most two or three.

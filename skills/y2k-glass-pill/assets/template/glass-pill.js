/* y2k-glass-pill: draws the beam of light that runs round a pill of glass.
   Each pill owns a small canvas behind its glass. The four colours of its edge are painted
   once for a size on a canvas of their own; every frame a fan-shaped window is cut out of
   them with destination-in, right on the canvas that is on the page, and that window runs
   round the pill. One frame loop serves every pill on the page, at 30 frames a second, and
   stops when no pill is in sight, when the tab is hidden, and under reduced motion (one
   still frame then: the beam rests on the lower left). Nothing is measured while a frame
   is drawn. Where createConicGradient is missing the pill stays plain glass. */
(function () {
  'use strict';

  window.y2k = window.y2k || {};
  if (window.y2k.glassPill) return; // a second load of this file does nothing

  const RIM = 1.5;                       // px, the border the beam shows whole in
  const STEP = 32;                       // ms between frames: 30 a second is plenty for a slow light
  // The reduced-motion setting lives in `calm`, fed by the query's change event (see watch())
  // and read nowhere else. Reading the query's `.matches` in a frame is not safe: it refreshes
  // the query's own copy, so the browser finds nothing changed and never sends the event
  // (Chrome: switching the setting on while the beam ran froze it mid-lap).
  const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let calm = false;
  const pills = new Map();               // element -> pill, for every pill that is mounted
  const probe = (() => {                 // paints a colour on one pixel, to read it back as numbers
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    return c.getContext('2d', { willReadFrequently: true });
  })();
  let ratioQuery = null;                 // matches while the pixel ratio is the one the pills were drawn at
  let seeing = null;                     // one IntersectionObserver for all
  let measuring = null;                  // one ResizeObserver for all
  let frame = 0;
  let last = 0;                          // when the last frame was drawn (0: the loop is starting)
  let clock = 0;                         // ms the beam has run; kept across a pause

  const lit = () => typeof CanvasRenderingContext2D !== 'undefined' && !!CanvasRenderingContext2D.prototype.createConicGradient;

  // '12, 34, 56' for any colour the browser reads (hex, names, hsl, oklch, color-mix, a token
  // that resolves to one of them): the colour is painted on a pixel and read back. One it
  // cannot read, or a fully clear one, gives the fallback.
  function rgb(value, fallback, currentColor) {
    if (!probe || !value) return fallback;
    value = String(value).replace(/currentcolor/gi, currentColor || '#000'); // the probe has no colour of its own
    const paint = (guard) => {
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = guard;   // a value the parser rejects leaves this one in place
      probe.fillStyle = value;
      probe.fillRect(0, 0, 1, 1);
      return probe.getImageData(0, 0, 1, 1).data;
    };
    const a = paint('#010203');
    const b = paint('#fdfcfb');
    if (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2] || a[3] !== b[3] || !a[3]) return fallback;
    return a[0] + ', ' + a[1] + ', ' + a[2];
  }

  // A lap in seconds: 3, '3', '3s', '3000ms'. Anything else (NaN, 0, negative, null, a word)
  // gives the fallback, so no value a caller passes can reach the loop.
  function seconds(value, fallback) {
    const n = parseFloat(value);
    if (!(n > 0) || !Number.isFinite(n)) return fallback;
    return /ms\s*$/.test(String(value)) ? n / 1000 : n;
  }

  // A pill's outline, as a path.
  function outline(g, x, y, w, h) {
    const r = h / 2;
    g.beginPath();
    g.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
    g.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    g.closePath();
  }

  // The colours of a pill's edge, which stand still: left end, top, right end, bottom, each
  // brightest on the edge and fading inwards; and a pale line all round, which keeps the rim
  // lit between two of them. Painted once for a size; the beam only uncovers it.
  function tint(p) {
    const { w, h, ratio } = p;
    const layer = p.layer || document.createElement('canvas');
    layer.width = Math.ceil(w * ratio);
    layer.height = Math.ceil(h * ratio);
    const g = layer.getContext('2d');
    if (!g) return null;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    const spot = (x, y, rx, ry, colour) => {
      g.save();
      g.translate(x, y);
      g.scale(rx, ry);
      const fill = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      fill.addColorStop(0, 'rgb(' + colour + ')');
      fill.addColorStop(1, 'rgba(' + colour + ', 0)');
      g.fillStyle = fill;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    };
    const spots = () => {
      spot(w * 0.3, h, w * 0.48, 15, p.colours.bottom);
      spot(w, h * 0.34, 18, 30, p.colours.right);
      spot(w * 0.7, 0, w * 0.64, 16, p.colours.top);
      spot(0, h * 0.62, 18, 30, p.colours.left);
    };
    g.globalCompositeOperation = 'source-over';
    spots();
    outline(g, RIM / 2, RIM / 2, w - RIM, h - RIM);
    g.lineWidth = RIM;
    g.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    g.stroke();
    // The colours once more in the rim alone, over the pale line: the rim is the brightest.
    g.save();
    outline(g, 0, 0, w, h);
    const r = h / 2 - RIM; // the inner edge of the rim, drawn the other way round: a ring
    g.moveTo(RIM + r, h - RIM);
    g.arc(w - RIM - r, RIM + r, r, Math.PI / 2, -Math.PI / 2, true);
    g.arc(RIM + r, RIM + r, r, Math.PI * 1.5, Math.PI / 2, true);
    g.closePath();
    g.clip();
    spots();
    g.restore();
    // Cut to the pill's shape once, so no frame has to clip.
    g.globalCompositeOperation = 'destination-in';
    outline(g, 0, 0, w, h);
    g.fillStyle = '#000';
    g.fill();
    g.globalCompositeOperation = 'source-over';
    return layer;
  }

  // One frame of one pill: its colours, then the window cut out of them. Reads nothing from
  // the page: the size and the colours were taken when the pill was measured.
  function draw(p, phase) {
    const { ctx, w, h, ratio, layer } = p;
    if (!ctx || !layer || w <= 0 || h <= 0) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(layer, 0, 0, w, h);
    const fan = ctx.createConicGradient((phase % 1) * Math.PI * 2 - Math.PI / 2, w / 2, h / 2);
    fan.addColorStop(0, 'rgba(0, 0, 0, 0)');
    fan.addColorStop(0.24, 'rgba(0, 0, 0, 0)');
    fan.addColorStop(0.3, 'rgba(0, 0, 0, 0.12)');
    fan.addColorStop(0.38, 'rgba(0, 0, 0, 0.4)');
    fan.addColorStop(0.48, '#000');
    fan.addColorStop(0.82, '#000');
    fan.addColorStop(0.88, 'rgba(0, 0, 0, 0.4)');
    fan.addColorStop(0.94, 'rgba(0, 0, 0, 0.12)');
    fan.addColorStop(0.97, 'rgba(0, 0, 0, 0)');
    fan.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = fan;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }

  // Where in its lap a pill's beam is. Still, on the lower left, under reduced motion.
  const phaseOf = (p) => {
    const phase = calm ? 0 : clock / (p.lap * 1000) + p.lead;
    return Number.isFinite(phase) ? phase : 0;
  };

  function loop(time) {
    frame = 0;
    if (calm || document.hidden) return;
    if (!last) last = time;
    if (time - last >= STEP) {
      clock += Math.min(time - last, 100); // a long gap (a stall) is not a jump
      last = time;
      let any = false;
      for (const p of pills.values()) {
        if (!p.seen) continue;
        any = true;
        draw(p, phaseOf(p));
      }
      if (!any) return; // nobody in sight: the observer starts the loop again
    }
    frame = requestAnimationFrame(loop);
  }

  function start() {
    if (frame || calm || document.hidden) return;
    for (const p of pills.values()) {
      if (p.seen) {
        last = 0; // the clock keeps its place; only the gap is forgotten
        frame = requestAnimationFrame(loop);
        return;
      }
    }
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  // Taken when the size changes, never while a frame is drawn.
  function measure(p, entry) {
    const el = p.el;
    const box = entry && entry.borderBoxSize && (entry.borderBoxSize[0] || entry.borderBoxSize);
    const w = box && box.inlineSize ? box.inlineSize : p.w || el.offsetWidth;
    const h = box && box.blockSize ? box.blockSize : p.h || el.offsetHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const style = getComputedStyle(el);
    const ink = style.color; // what `currentColor` means in an edge colour
    const colours = {
      left: rgb(style.getPropertyValue('--edge-left').trim(), '255, 79, 163', ink),
      top: rgb(style.getPropertyValue('--edge-top').trim(), '255, 211, 107', ink),
      right: rgb(style.getPropertyValue('--edge-right').trim(), '107, 240, 255', ink),
      bottom: rgb(style.getPropertyValue('--edge-bottom').trim(), '180, 140, 255', ink),
    };
    // The same reading for the option, `data-lap` and `--lap`; the first that is a real time wins.
    p.lap = seconds(p.options.lap, 0) || seconds(el.dataset.lap, 0) || seconds(style.getPropertyValue('--lap'), 2.6);
    const lead = [p.options.lead, el.dataset.lead, style.getPropertyValue('--lead')].map(parseFloat).find(Number.isFinite);
    p.lead = lead === undefined ? 0 : lead;
    const same = w === p.w && h === p.h && ratio === p.ratio && Object.keys(colours).every((k) => colours[k] === p.colours[k]);
    p.w = w;
    p.h = h;
    p.ratio = ratio;
    p.colours = colours;
    if (same && p.layer) return;
    if (w <= 0 || h <= 0) return; // not shown
    p.canvas.width = Math.ceil(w * ratio);
    p.canvas.height = Math.ceil(h * ratio);
    p.canvas.style.width = w + 'px';
    p.canvas.style.height = h + 'px';
    p.layer = tint(p);
    if (p.layer) p.el.classList.add('is-lit');
    draw(p, phaseOf(p));
  }

  function watch() {
    if (!seeing) {
      seeing = new IntersectionObserver((entries) => {
        for (const e of entries) {
          const p = pills.get(e.target);
          if (p) p.seen = e.isIntersecting;
        }
        start();
      });
      measuring = new ResizeObserver((entries) => {
        for (const e of entries) {
          const p = pills.get(e.target);
          if (p) measure(p, e);
        }
      });
      document.addEventListener('visibilitychange', onVisible);
      calm = calmQuery.matches; // read once, before the listener that keeps it current
      calmQuery.addEventListener('change', onCalm);
      watchRatio();
      window.addEventListener('resize', onResize);
    }
  }

  // A window moved to a screen of another pixel ratio: draw every pill again at the new one.
  // The query matches the current ratio, so it fires when the ratio leaves it, and is then
  // set up again for the next.
  function watchRatio() {
    if (ratioQuery) ratioQuery.removeEventListener('change', onRatio);
    ratioQuery = window.matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)');
    ratioQuery.addEventListener('change', onRatio);
  }

  function onRatio() {
    watchRatio();
    for (const p of pills.values()) measure(p);
  }

  // Some browsers say nothing through the query when a window changes screen but do resize it.
  function onResize() {
    if (Math.min(window.devicePixelRatio || 1, 2) === lastRatio()) return;
    onRatio();
  }
  const lastRatio = () => { for (const p of pills.values()) return p.ratio; return 0; };

  function unwatch() {
    if (!seeing) return;
    seeing.disconnect();
    measuring.disconnect();
    seeing = measuring = null;
    document.removeEventListener('visibilitychange', onVisible);
    calmQuery.removeEventListener('change', onCalm);
    if (ratioQuery) ratioQuery.removeEventListener('change', onRatio);
    ratioQuery = null;
    window.removeEventListener('resize', onResize);
    stop();
  }

  function onVisible() {
    if (document.hidden) stop();
    else start();
  }

  function onCalm(event) {
    calm = event.matches;
    stop();
    // One frame that stands for the piece: the beam at rest. Or, when motion is back, the loop.
    for (const p of pills.values()) draw(p, phaseOf(p));
    start();
  }

  const nothing = () => ({ destroy() {}, refresh() {} }); // a handle for what cannot be mounted

  function mount(el, options) {
    if (!el || el.nodeType !== 1) return nothing(); // null, undefined, a string: no throw
    if (pills.has(el)) pills.get(el).destroy(); // a second mount never leaves two loops
    const canvas = document.createElement('canvas');
    const ctx = lit() ? canvas.getContext('2d') : null;
    const p = {
      el, canvas, ctx, options: options && typeof options === 'object' ? options : {}, handle: null,
      w: 0, h: 0, ratio: 1, lap: 2.6, lead: 0, seen: false, layer: null, colours: {},
      // A handle belongs to one instance: once the element was mounted again, the old one
      // may be called as often as it likes and touches only its own canvas, which is gone.
      destroy() {
        canvas.remove();
        if (pills.get(el) !== p) return;
        pills.delete(el);
        if (seeing) { seeing.unobserve(el); measuring.unobserve(el); }
        el.classList.remove('is-lit');
        if (!pills.size) unwatch();
      },
    };
    if (!ctx) return nothing(); // no conic gradient: plain glass
    canvas.className = 'y2k-glass-pill__beam';
    canvas.setAttribute('aria-hidden', 'true');
    el.prepend(canvas);
    pills.set(el, p);
    watch();
    seeing.observe(el);
    measuring.observe(el);
    p.handle = {
      destroy: p.destroy,
      // After a knob or a colour was changed from outside: take them again.
      refresh() { if (pills.get(el) === p) { p.layer = null; measure(p); } },
    };
    return p.handle;
  }

  // The live handle of a pill (also one the script mounted itself from data-y2k), or null.
  const get = (el) => (pills.get(el) && pills.get(el).handle) || null;

  window.y2k.glassPill = { mount, get };

  function mountAll() {
    document.querySelectorAll('[data-y2k="glass-pill"]').forEach((el) => mount(el));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll);
  else mountAll();
})();

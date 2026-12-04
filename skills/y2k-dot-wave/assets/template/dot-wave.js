// y2k-dot-wave: a field of dots that rolls like a wave, small and dim in the troughs, big
// and bright on the crests, coloured by four spots of a palette that drift slowly.
//
// This one file runs in two places. The page loads it as a classic script, which mounts every
// [data-y2k="dot-wave"] and then starts this same file once more as a worker, handing it the
// canvas, so the wave never takes the page's thread. The worker's address is the script's own
// (document.currentScript.src while it first runs), or what a page names with the worker option
// or data-worker (a page that bundles its scripts must, or the worker would run the bundle).
// Where a canvas cannot be handed over (a page opened from disk, an old browser, a worker that
// does not start) the wave is drawn here with the same code. The two halves are kept apart at
// the bottom: a worker has no window and no document.
//
// There are two ways to draw the same picture. With WebGL every dot is one point and the
// graphics card works out its place, size and colour: a frame is one draw call. Without it
// the dots are filled on a 2D canvas, seven fills a frame.
(function () {
  'use strict';

  const scope = self;

  // A script that is loaded twice does nothing the second time: on the page the first copy
  // has already put its API on window.y2k, and in a worker the first copy has taken the
  // worker's messages. (Two copies would leave two canvases and two frame loops on a block.)
  if (typeof document === 'undefined') {
    if (scope.y2kDotWaveWorker) return;
    scope.y2kDotWaveWorker = true;
  } else if (window.y2k && window.y2k.dotWave) {
    return;
  }

  // Read now, while the script first runs: it is only set then. It is the script's own
  // address, which is how it starts itself as a worker.
  const home = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';

  const STEP = 16;      // the grid's pitch, the same as the still grid in the stylesheet
  const LEVELS = 7;     // steps of brightness
  const COARSE = 8;     // 2D: the colours are painted this many times smaller and stretched
  const FRAME = 30;     // ms between frames: the wave is slow, 30 a second is as smooth as 60
  const GREY = 118;     // #767676, the dots' colour where no spot reaches
  const STILL = 4;      // the moment of the wave that is drawn under reduced motion
  const FLOW = 1600;    // ms a palette takes to flow into the next
  const RATIO = 1.5;    // the most a canvas that fills a section is drawn at, per CSS pixel
  const TAU = Math.PI * 2;
  const GREYS = [[GREY, GREY, GREY], [GREY, GREY, GREY], [GREY, GREY, GREY], [GREY, GREY, GREY]];

  // ---- The picture: where the four spots are, and how far each one reaches ----

  const spots = (t, width, height) => [0, 1, 2, 3].map((i) => [
    width * (i % 2 ? 0.86 : 0.14) + Math.sin(t * 0.07 + i * 1.7) * width * 0.12,
    height * (i < 2 ? 0.18 : 0.82) + Math.cos(t * 0.06 + i * 2.3) * height * 0.16,
  ]);
  const reachOf = (width, height) => Math.max(width, height) * 0.6;

  // ---- WebGL ----

  const GL = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true };
  const EDGE = 8; // px of room past the canvas, so a dot half over the edge is still drawn

  // The same sums as draw() of the 2D way below, once per dot. In the alpha, level 0 is on
  // its own because some graphics drivers make pow(0, y) "not a number".
  const VERTEX = `
    attribute vec2 grid;
    uniform vec3 clock;
    uniform vec4 place;
    uniform float ratio;
    uniform float reach;
    uniform vec2 spot[4];
    uniform vec3 tint[4];
    varying vec4 paint;
    varying float radius;
    varying float span;
    void main() {
      float bend = 1.4 * sin(grid.y * 0.004 + clock.y);
      float phase = grid.x * 0.017 + grid.y * 0.009 - clock.x + bend;
      float swell = 0.5 + 0.5 * sin(grid.x * 0.006 - grid.y * 0.012 + clock.z);
      float lift = (0.5 + 0.5 * sin(phase)) * 0.75 + swell * 0.25;
      vec2 at = vec2(grid.x, grid.y + 2.5 * cos(phase));
      float level = min(${LEVELS - 1}.0, floor(lift * ${LEVELS}.0));
      float alpha = 0.13 + (level > 0.0 ? 0.87 * pow(level / ${LEVELS - 1}.0, 1.7) : 0.0);
      vec3 colour = vec3(${(GREY / 255).toFixed(5)});
      for (int i = 0; i < 4; i++) {
        colour = mix(colour, tint[i], 0.95 * clamp(1.0 - distance(at, spot[i]) / reach, 0.0, 1.0));
      }
      paint = vec4(colour * alpha, alpha);
      radius = (0.8 + lift * lift * 1.5) * ratio;
      span = 2.0 * radius + 2.0;
      gl_PointSize = span;
      gl_Position = vec4(at.x * place.x + place.z, place.w - at.y * place.y, 0.0, 1.0);
    }`;
  const FRAGMENT = `
    precision mediump float;
    varying vec4 paint;
    varying float radius;
    varying float span;
    void main() {
      float away = length(gl_PointCoord - 0.5) * span;
      gl_FragColor = paint * clamp(radius - away + 0.5, 0.0, 1.0);
    }`;

  function build(gl) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
  }

  const blank = () => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(1, 1) : document.createElement('canvas'));

  // Tried once, on a canvas of its own: a canvas that was given a WebGL context cannot go
  // back to 2D, so the real one is only asked when this has worked.
  let works = null;
  function glWorks() {
    if (works !== null) return works;
    works = false;
    try {
      const gl = blank().getContext('webgl', GL);
      works = Boolean(gl && gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1] >= 32 && build(gl));
      const lose = gl && gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    } catch {
      works = false;
    }
    return works;
  }

  function glWave(canvas, again, gone) {
    if (!glWorks()) return null;
    let gl = null;
    try {
      gl = canvas.getContext('webgl', GL);
    } catch {
      gl = null;
    }
    if (!gl) return null;
    let at = null; // where the uniforms live
    let count = 0;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let middle = null;
    let patience = 0;
    let over = false; // lost for good, or disposed

    function setup() {
      const program = build(gl);
      if (!program) return;
      gl.useProgram(program);
      at = {};
      for (const name of ['clock', 'place', 'ratio', 'reach', 'spot', 'tint']) at[name] = gl.getUniformLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      const grid = gl.getAttribLocation(program, 'grid');
      gl.enableVertexAttribArray(grid);
      gl.vertexAttribPointer(grid, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      lay();
    }

    // The grid, without the dots the column hides: it only changes with the window.
    function lay() {
      if (!at || !width) return;
      const dots = [];
      for (let y = STEP / 2; y < height + STEP; y += STEP) {
        for (let x = STEP / 2; x < width + STEP; x += STEP) {
          if (middle && x > middle[0] && x < middle[1]) continue;
          dots.push(x, y);
        }
      }
      count = dots.length / 2;
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dots), gl.STATIC_DRAW);
      // A canvas too large for the graphics card gets a smaller picture, stretched over it:
      // the dots are placed in that picture's pixels. (Normally both fits are exactly 1.)
      const fitX = gl.drawingBufferWidth / canvas.width;
      const fitY = gl.drawingBufferHeight / canvas.height;
      const w = gl.drawingBufferWidth + EDGE * 2;
      const h = gl.drawingBufferHeight + EDGE * 2;
      gl.viewport(-EDGE, -EDGE, w, h);
      gl.uniform4f(at.place, (2 * ratio * fitX) / w, (2 * ratio * fitY) / h, (2 * EDGE) / w - 1, 1 - (2 * EDGE) / h);
      gl.uniform1f(at.ratio, ratio * Math.min(fitX, fitY));
      gl.uniform1f(at.reach, reachOf(width, height));
    }

    function resize(w, h, scale, hidden) {
      width = w;
      height = h;
      ratio = scale;
      middle = hidden;
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      lay();
    }

    function draw(seconds, colours) {
      if (!at || !count || gl.isContextLost()) return false;
      const t = seconds;
      // Whole turns taken off, so the numbers stay small however long the page is open.
      gl.uniform3f(at.clock, (t * 1.1) % TAU, (t * 0.3) % TAU, (t * 0.5) % TAU);
      gl.uniform2fv(at.spot, new Float32Array(spots(t, width, height).flat()));
      gl.uniform3fv(at.tint, new Float32Array(colours.flatMap((c) => c.map((v) => v / 255))));
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
      return true;
    }

    // A lost context usually returns within a moment. If it has not after a while it will
    // not (the browser gave up on the graphics card): the next wave is drawn the 2D way.
    const giveUp = () => {
      over = true;
      works = false;
      if (gone) gone();
    };
    const onLost = (event) => {
      if (over) return; // the page has moved on to another canvas
      event.preventDefault(); // it may come back
      at = null;
      clearTimeout(patience);
      patience = setTimeout(giveUp, 3000);
      if (again) again(); // nothing can be drawn now: a try lets the page see that
    };
    const onRestored = () => {
      clearTimeout(patience);
      if (over) return;
      setup();
      if (!at) return giveUp(); // it came back and still cannot draw
      if (again) again();
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    // Let go of the graphics context, so a wave that is taken away leaves nothing behind: no
    // listener on the canvas either (the canvas may outlive the wave in a page's own hands).
    function dispose() {
      over = true;
      clearTimeout(patience);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    }

    setup();
    return at ? { resize, draw, dispose } : null;
  }

  // ---- 2D ----

  function flatWave(canvas) {
    const ctx = canvas.getContext('2d');
    const field = blank();
    const fieldCtx = field.getContext('2d');
    if (!ctx || !fieldCtx) return null;
    let width = 0;
    let height = 0;
    let middle = null; // the part a column hides

    function resize(w, h, ratio, hidden) {
      width = w;
      height = h;
      middle = hidden;
      canvas.width = Math.max(1, Math.round(w * ratio));
      canvas.height = Math.max(1, Math.round(h * ratio));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      field.width = Math.ceil(w / COARSE) + 1;
      field.height = Math.ceil(h / COARSE) + 1;
    }

    // The colour of every point: grey under four soft spots of the palette that drift slowly.
    // It changes so gently that a picture COARSE times smaller holds it all; the dots are then
    // filled with that picture, so only the dots themselves are painted.
    function colourField(t, colours) {
      const w = width + COARSE;
      const h = height + COARSE;
      fieldCtx.setTransform(1 / COARSE, 0, 0, 1 / COARSE, 0, 0);
      fieldCtx.fillStyle = `rgb(${GREY}, ${GREY}, ${GREY})`;
      fieldCtx.fillRect(0, 0, w, h);
      const reach = reachOf(width, height);
      spots(t, width, height).forEach(([cx, cy], i) => {
        const [r, g, b] = colours[i].map(Math.round);
        const spot = fieldCtx.createRadialGradient(cx, cy, 0, cx, cy, reach);
        spot.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
        spot.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        fieldCtx.fillStyle = spot;
        fieldCtx.fillRect(0, 0, w, h);
      });
      const paint = ctx.createPattern(field, 'no-repeat');
      paint.setTransform({ a: COARSE, b: 0, c: 0, d: COARSE, e: 0, f: 0 });
      return paint;
    }

    function draw(seconds, colours) {
      if (!width || !height) return false;
      const t = seconds;
      // One path per brightness: seven fills a frame. (Filling every dot on its own costs the
      // browser twice as much: a thousand drawing commands to pass along.)
      const levels = Array.from({ length: LEVELS }, () => new Path2D());
      for (let y = STEP / 2; y < height + STEP; y += STEP) {
        const bend = 1.4 * Math.sin(y * 0.004 + t * 0.3);
        for (let x = STEP / 2; x < width + STEP; x += STEP) {
          if (middle && x > middle[0] && x < middle[1]) continue;
          const phase = x * 0.017 + y * 0.009 - t * 1.1 + bend;
          const swell = 0.5 + 0.5 * Math.sin(x * 0.006 - y * 0.012 + t * 0.5);
          const lift = (0.5 + 0.5 * Math.sin(phase)) * 0.75 + swell * 0.25;
          const r = 0.8 + lift * lift * 1.5;
          const dy = 2.5 * Math.cos(phase);
          const path = levels[Math.min(LEVELS - 1, Math.floor(lift * LEVELS))];
          path.moveTo(x + r, y + dy);
          path.arc(x, y + dy, r, 0, TAU);
        }
      }
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = colourField(t, colours);
      levels.forEach((path, i) => {
        ctx.globalAlpha = 0.13 + 0.87 * (i / (LEVELS - 1)) ** 1.7;
        ctx.fill(path);
      });
      ctx.globalAlpha = 1;
      return true;
    }

    return { resize, draw, dispose() {} };
  }

  // WebGL where it works, the 2D canvas where it does not. again(): the picture was lost and
  // wants drawing once more. gone(): it was lost and did not come back.
  const engine = (canvas, again, gone) => glWave(canvas, again, gone) || flatWave(canvas);

  // ---- The clock, the pause and the palette, the same on the page and in the worker ----

  // CSS "ease", cubic-bezier(0.25, 0.1, 0.25, 1): the curve a palette flows along.
  function ease(p) {
    let u = p;
    for (let i = 0; i < 6; i++) {
      const x = 0.75 * (1 - u) * (1 - u) * u + 0.75 * (1 - u) * u * u + u * u * u - p;
      const slope = 0.75 * (1 - u) * (1 - u) + 2.25 * u * u;
      if (!slope) break;
      u = Math.min(1, Math.max(0, u - x / slope));
    }
    return 0.3 * (1 - u) * (1 - u) * u + 3 * (1 - u) * u * u + u * u * u;
  }

  // Drives one engine. report(drew): dots are on the canvas, or are not. gone(): it cannot go
  // on. set({ size, colours, flow, calm, hidden }) is all the news there is.
  function runner(report, gone) {
    const frames = typeof scope.requestAnimationFrame === 'function';
    const ask = frames ? (fn) => scope.requestAnimationFrame(fn) : (fn) => setTimeout(() => fn(performance.now()), 16);
    const drop = frames ? (id) => scope.cancelAnimationFrame(id) : (id) => clearTimeout(id);
    let dots = null;
    let calm = false;
    let hidden = false;
    let over = false;
    let frame = 0;
    let last = -Infinity;
    let stamp = -1;   // when the clock was last moved; -1 after a pause, so the pause is not counted
    let clock = 0;    // seconds of the wave: it keeps its place across a pause
    let told = null;  // what the page knows
    let now = GREYS;  // the palette as it flows
    let from = GREYS;
    let to = GREYS;
    let began = 0;
    let span = 0;

    const colours = (time) => {
      const p = calm || span <= 0 ? 1 : Math.min(1, Math.max(0, (time - began) / span));
      if (p >= 1) return to;
      const e = ease(p);
      return from.map((c, i) => c.map((v, k) => v + (to[i][k] - v) * e));
    };

    function paint(seconds, time) {
      now = colours(time);
      const drew = dots.draw(seconds, now);
      if (drew === told) return;
      told = drew;
      report(drew);
    }

    function loop(time) {
      frame = 0;
      if (over || !dots) return;
      if (hidden) {
        stamp = -1;
        return;
      }
      try {
        if (calm) {
          stamp = -1;
          paint(STILL, time); // a still page: one frame, drawn again only on news
          return;
        }
        if (time - last >= FRAME) {
          last = time;
          if (stamp >= 0) clock += Math.min(time - stamp, 100) / 1000;
          stamp = time;
          paint(clock, time);
        }
      } catch {
        over = true;
        gone();
        return;
      }
      frame = ask(loop);
    }

    function wake() {
      if (over) return;
      last = -Infinity; // at once, not a frame late
      if (!frame) frame = ask(loop);
    }

    return {
      wake,
      attach(engineOfCanvas) { dots = engineOfCanvas; },
      set(news) {
        if (over) return;
        try {
          if (typeof news.calm === 'boolean') calm = news.calm;
          if (typeof news.hidden === 'boolean') hidden = news.hidden;
          if (news.colours) {
            // From wherever the palette is now. The very first one does not flow.
            const first = to === GREYS;
            from = first ? news.colours : now;
            to = news.colours;
            began = performance.now();
            span = first ? 0 : Number(news.flow) >= 0 ? Number(news.flow) : FLOW;
          }
          if (news.size && dots) dots.resize(...news.size);
        } catch {
          over = true;
          gone();
          return;
        }
        wake();
      },
      destroy() {
        over = true;
        if (frame) drop(frame);
        frame = 0;
        if (dots) dots.dispose();
        dots = null;
      },
    };
  }

  // ---- As a worker: the page sends the canvas, then every piece of news ----

  function inWorker() {
    let run = null;
    const gone = () => {
      if (run) run.destroy();
      scope.postMessage('gone');
    };
    // The page keeps its still grid until it hears 'drawn', and shows it again on 'blank'.
    const report = (drew) => scope.postMessage(drew ? 'drawn' : 'blank');
    scope.onmessage = (event) => {
      const news = event.data;
      try {
        if (news.canvas) {
          run = runner(report, gone);
          const dots = engine(news.canvas, run.wake, gone);
          if (!dots) return scope.postMessage('gone'); // no way to draw here at all
          run.attach(dots);
        }
        if (run) run.set(news);
      } catch {
        gone();
      }
    };
    scope.postMessage('ready');
  }

  // ---- On the page ----

  function onPage() {
    const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const made = new WeakMap();
    let swatch; // a 1x1 canvas that turns any CSS colour into numbers

    // Any CSS colour ('#ff8fc6', 'pink', 'hsl(...)', 'rgb(...)') as [r, g, b]; an unknown one is grey.
    function rgb(colour) {
      if (swatch === undefined) swatch = document.createElement('canvas').getContext('2d');
      if (!swatch) return [GREY, GREY, GREY];
      const read = (probe) => {
        swatch.fillStyle = probe;
        swatch.fillStyle = String(colour);
        return swatch.fillStyle;
      };
      const a = read('#010203');
      if (a !== read('#040506')) return [GREY, GREY, GREY]; // the colour was not understood
      const hex = a.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
      if (hex) return hex.slice(1).map((h) => parseInt(h, 16));
      const found = (a.match(/[\d.]+/g) || []).map(Number);
      return found.length >= 3 ? found.slice(0, 3) : [GREY, GREY, GREY];
    }

    // The block's own custom properties, the ones that are not colours, as text.
    const KNOBS = ['--color-1', '--color-2', '--color-3', '--color-4', '--avoid', '--flow'];
    const unquote = (text) => text.trim().replace(/^(["'])(.*)\1$/, '$2').trim();
    // '1600', '1600ms' or '1.6s' as milliseconds; anything else is no value.
    function millis(text) {
      const found = /^\s*(\d*\.?\d+)\s*(ms|s)?\s*$/i.exec(String(text));
      return found ? Number(found[1]) * (found[2] && found[2].toLowerCase() === 's' ? 1000 : 1) : undefined;
    }

    // What mount() returns when there is nothing to mount on: the same shape, doing nothing.
    const nothing = () => ({ setPalette() {}, refresh() {}, destroy() {} });

    function mount(el, options) {
      if (!el || el.nodeType !== 1) return nothing();
      if (made.has(el)) made.get(el).destroy(); // never two waves on one block
      const given = Object.assign({}, options);
      let flow;          // ms a new palette takes; from the option, data-flow or --flow
      let avoid = null;  // the element the dots leave alone; from the option, data-avoid or --avoid
      let sizes = null;

      let canvas = document.createElement('canvas');
      canvas.className = 'y2k-dot-wave__canvas';
      canvas.setAttribute('aria-hidden', 'true');
      el.prepend(canvas);

      const heard = new AbortController();
      const ears = { signal: heard.signal };
      const state = { size: null, colours: null, calm: calmQuery.matches, hidden: document.hidden };
      let visible = true;
      let route = null;  // where news goes: the runner here, or the worker
      let run = null;
      let worker = null;
      let patience = 0;
      let starts = 0;
      let dead = false;
      let seen = '';    // the block's colours as last read

      const hold = () => document.hidden || !visible;
      const push = (news) => {
        Object.assign(state, news);
        if (route) route(news);
      };

      // Measured here, when the block changes, never while a frame is drawn.
      const measure = () => {
        const middle = [];
        if (avoid && el.clientWidth > avoid.clientWidth + 2) {
          const box = el.getBoundingClientRect();
          const column = avoid.getBoundingClientRect();
          middle.push(column.left - box.left + 4, column.right - box.left - 4);
        }
        return [el.clientWidth, el.clientHeight, Math.min(window.devicePixelRatio || 1, RATIO), middle.length ? middle : null];
      };
      const remeasure = () => push({ size: measure() });

      // The block's custom properties, read here and never in a frame: at mount, when the
      // block's own style or class changes, and on refresh(). Where an option is set twice,
      // the mount() option wins over the data attribute, and that over the custom property.
      const read = () => {
        const style = getComputedStyle(el);
        const prop = (name) => style.getPropertyValue(name).trim();
        return { colours: [1, 2, 3, 4].map((i) => prop(`--color-${i}`)), avoid: unquote(prop('--avoid')), flow: prop('--flow') };
      };
      const choose = (css) => {
        const time = given.flow !== undefined ? millis(given.flow) : el.dataset.flow !== undefined ? millis(el.dataset.flow) : millis(css.flow);
        flow = time;
        const gap = given.avoid || el.dataset.avoid || (css.avoid && css.avoid !== 'none' ? css.avoid : null);
        let next = gap;
        if (typeof gap === 'string') {
          try {
            next = document.querySelector(gap);
          } catch {
            next = null; // not a selector
          }
        }
        next = next || null;
        if (next === avoid) return;
        if (sizes && avoid) sizes.unobserve(avoid);
        avoid = next;
        if (sizes && avoid) sizes.observe(avoid);
        if (sizes) remeasure();
      };
      const refresh = () => {
        const css = read();
        choose(css);
        const key = css.colours.join('|');
        if (key === seen) return; // only a change of the block's own colours counts
        const first = seen === '';
        seen = key;
        push({ colours: css.colours.map(rgb), flow: first ? 0 : flow });
      };

      // Lost for good (a worker that died, a graphics context that did not come back): the still
      // grid is back at once, and the wave starts again here on a fresh canvas. A canvas that was
      // handed to a worker cannot be taken back, and one that had a graphics context cannot be
      // given the other kind.
      function lost() {
        if (dead) return;
        el.classList.remove('is-live');
        stopWorker();
        if (run) run.destroy();
        run = null;
        route = null;
        const fresh = canvas.cloneNode(false);
        canvas.replaceWith(fresh);
        canvas = fresh;
        if (++starts <= 2) onMain(); // twice at most: after that the still grid stays
      }

      function stopWorker() {
        clearTimeout(patience);
        if (worker) worker.terminate();
        worker = null;
      }

      const report = (drew) => el.classList.toggle('is-live', drew);

      function onMain() {
        run = runner(report, lost);
        const dots = engine(canvas, run.wake, lost);
        if (!dots) return;
        run.attach(dots);
        route = run.set;
        run.set(state);
      }

      // Answers false when the canvas could not be handed over after all.
      function handOver() {
        let offscreen = null;
        try {
          offscreen = canvas.transferControlToOffscreen();
        } catch {
          return false;
        }
        route = (news) => worker.postMessage(news);
        worker.postMessage(Object.assign({ canvas: offscreen }, state), [offscreen]);
        return true;
      }

      // The file the worker runs: the mount() option, else the block's data-worker, else this
      // script's own address. A page that bundles this script into one file names the dot wave's
      // own file here, since the worker would otherwise run the whole bundle.
      const workerAddress = () => {
        const named = given.worker || el.dataset.worker || home;
        if (!named) return '';
        try {
          return new URL(String(named), document.baseURI).href;
        } catch {
          return '';
        }
      };

      function start() {
        const address = workerAddress();
        if (address && canvas.transferControlToOffscreen && window.Worker) {
          try {
            worker = new Worker(address);
          } catch {
            worker = null; // a page opened from disk, or another origin, may not start workers
          }
        }
        if (!worker) return onMain();
        // The canvas goes over only once the worker has said it is up; if it never does, the wave
        // is drawn here after all. The still grid stays until the worker says dots are on the
        // canvas ('drawn') and returns while it has nothing to show ('blank'); if it says it
        // cannot go on ('gone'), or fails, the wave comes back to this thread.
        let settled = false;
        const settle = (up) => {
          if (settled || dead) return;
          settled = true;
          clearTimeout(patience);
          if (up && handOver()) return;
          stopWorker();
          onMain();
        };
        patience = setTimeout(() => settle(false), 4000);
        worker.addEventListener('message', (event) => {
          if (event.data === 'ready') settle(true);
          else if (event.data === 'drawn') el.classList.add('is-live');
          else if (event.data === 'blank') el.classList.remove('is-live');
          else if (event.data === 'gone') lost();
        }, ears);
        worker.addEventListener('error', (event) => {
          event.preventDefault(); // handled here: the wave goes on on this thread, nothing is thrown
          if (settled) lost();
          else settle(false);
        }, ears);
      }

      // Watching: the block's size, whether it is in sight, the tab, the setting for motion,
      // and the block's own colours.
      sizes = new ResizeObserver(remeasure);
      sizes.observe(el);
      if (avoid) sizes.observe(avoid);
      const sight = new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        push({ hidden: hold() });
      });
      sight.observe(el);
      // A page may animate the block's inline style or toggle is-live: that is no news. Style
      // is only worked out again when the block's own knobs, its class (but for is-live) or its
      // data attributes are not what they were, which is checked without asking for a style.
      const inputs = () => KNOBS.map((name) => el.style.getPropertyValue(name)).join('|')
        + `#${[...el.classList].filter((c) => c !== 'is-live').join(' ')}#${el.dataset.avoid}|${el.dataset.flow}`;
      let before = inputs();
      const paints = new MutationObserver(() => {
        const now = inputs();
        if (now === before) return;
        before = now;
        refresh();
      });
      paints.observe(el, { attributes: true, attributeFilter: ['style', 'class', 'data-avoid', 'data-flow'] });
      document.addEventListener('visibilitychange', () => push({ hidden: hold() }), ears);
      calmQuery.addEventListener('change', () => push({ calm: calmQuery.matches }), ears);
      window.addEventListener('resize', remeasure, ears);

      state.hidden = hold();
      refresh();
      state.size = measure();
      if (given.colors) state.colours = given.colors.map(rgb);
      start();

      const instance = {
        // Four CSS colours; the wave flows from the old palette to the new one.
        setPalette(list) {
          if (dead || !Array.isArray(list)) return;
          push({ colours: [0, 1, 2, 3].map((i) => rgb(list[i % (list.length || 1)])), flow });
        },
        // Take the colours from the block's custom properties again.
        refresh,
        destroy() {
          if (dead) return;
          dead = true;
          heard.abort();
          sizes.disconnect();
          sight.disconnect();
          paints.disconnect();
          stopWorker();
          if (run) run.destroy();
          run = null;
          route = null;
          canvas.remove();
          el.classList.remove('is-live');
          if (made.get(el) === instance) made.delete(el); // an old handle never takes a newer wave's place
        },
      };
      made.set(el, instance);
      return instance;
    }

    window.y2k = window.y2k || {};
    window.y2k.dotWave = { mount, get: (el) => made.get(el) || null };

    const mountAll = () => document.querySelectorAll('[data-y2k="dot-wave"]').forEach((el) => mount(el));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll);
    else mountAll();
  }

  if (typeof document === 'undefined') {
    if (typeof scope.postMessage === 'function') inWorker();
  } else {
    onPage();
  }
})();

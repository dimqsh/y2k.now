/* y2k-cassette: builds the faces of a compact cassette inside every [data-y2k="cassette"],
   turns it under the pointer and the arrow keys, keeps a slow sway, and winds the tape on
   its reels. Classic script, no dependency, no request.

     window.y2k.cassette.mount(el, options) -> { destroy(), setProgress(p), setRolling(on) }

   Options (also data-* on the element; the argument wins): title, time, ink, face
   ("bubble" or "serif"), credit, note, run (seconds one side takes to wind), intro
   ("spin" or "none"). An attribute that is there but empty counts (data-note="" shows no
   note). The colour: the ink option or data-ink wins; with neither, --ink on the element
   (a stylesheet's rule or an inline style) is used, and with that unset, the token.
   setProgress(0..1) lets a page drive the reels (a clip's time, say); setProgress() gives
   them back to their own clock. setRolling(false) stops the hubs and the own clock. */
(function () {
  'use strict';

  window.y2k = window.y2k || {};
  if (window.y2k.cassette) return; // loaded twice: the first copy stays, nothing is built again

  const REST_X = -10; // the three-quarter view it settles at, in degrees
  const REST_Y = -24;
  const SPIN_FROM = -200; // where the first spin starts
  // Speeds are in degrees per FRAME, a frame being 1000 / 60 ms, and what is left of a speed
  // after one such frame is DECAY. Every step is worked out from the time that passed, so a
  // 120 Hz screen turns the cassette exactly as far as a 60 Hz one (see step()).
  const FRAME = 1000 / 60;
  const DECAY = 0.92;
  // The throw of the first spin: a speed that decays by DECAY a frame covers speed / (1 - DECAY)
  // in all, however the time is cut into steps, so this one stops exactly at REST_Y.
  const SPIN_SPEED = (REST_Y - SPIN_FROM) * (1 - DECAY);
  const STILL = 0.4; // how far the tape has wound in the still frame of reduced motion
  const FIT = 660; // the longest title the label takes, in the picture's units
  const live = new Set(); // the cassettes that want a frame: one loop serves them all
  const mounted = new WeakMap();
  let frameId = 0;
  let uid = 0;

  function frame(time) {
    frameId = 0;
    for (const item of live) {
      if (!item.step(time)) live.delete(item);
    }
    if (live.size) frameId = requestAnimationFrame(frame);
  }

  function wake(item) {
    if (!live.has(item)) {
      item.last = 0;
      live.add(item);
    }
    if (!frameId) frameId = requestAnimationFrame(frame);
  }

  function sleep(item) {
    live.delete(item);
    if (!live.size && frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }

  // The two big faces of a cassette, drawn after the owner's reference: a dark shell with
  // five screws, a cream and grey label with the side's letter, the window over the reels,
  // the running time and the title; the head opening below. Ids are unique per cassette.
  function face(side, id) {
    const u = `y2k-cassette-${id}${side}`;
    const screw = (x, y, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})"><circle r="14" fill="url(#${u}-screw)" stroke="#0b0b0b" stroke-width="2"/><path d="M-8 0H8M0 -8V8" stroke="#3a3a3a" stroke-width="3"/></g>`;
    return `<svg class="y2k-cassette__art" viewBox="0 0 1004 638" aria-hidden="true"><defs>
      <linearGradient id="${u}-shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#333336"/><stop offset="1" stop-color="#151517"/></linearGradient>
      <linearGradient id="${u}-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4efe2"/><stop offset="1" stop-color="#e6dfcc"/></linearGradient>
      <linearGradient id="${u}-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d7d0"/><stop offset="1" stop-color="#c2c0b9"/></linearGradient>
      <radialGradient id="${u}-screw" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#e4e4e4"/><stop offset="1" stop-color="#6a6a6a"/></radialGradient>
      <filter id="${u}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    </defs>
      <rect width="1004" height="638" rx="30" fill="url(#${u}-shell)"/>
      <rect x="2" y="2" width="1000" height="634" rx="28" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="3"/>
      <rect x="60" y="24" width="884" height="456" rx="22" fill="#0d0d0f"/>
      <rect x="68" y="32" width="868" height="440" rx="18" fill="url(#${u}-top)"/>
      <path d="M68 200H936V454a18 18 0 0 1-18 18H86a18 18 0 0 1-18-18Z" fill="url(#${u}-band)"/>
      <rect class="y2k-cassette__ink" x="68" y="196" width="868" height="8"/>
      <path d="M220 104H900M220 152H900" stroke="#d6ccb3" stroke-width="2"/>
      <text class="y2k-cassette__ink y2k-cassette__side" x="104" y="168">${side}</text>
      <rect class="y2k-cassette__ink" x="104" y="226" width="104" height="104" rx="6"/>
      <g fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" transform="translate(156 278)">
        <circle r="12"/><circle r="25" stroke-dasharray="118 39" transform="rotate(30)"/><circle r="38" stroke-dasharray="170 69" transform="rotate(200)"/>
      </g>
      <rect x="240" y="220" width="524" height="116" rx="16" fill="#09090a"/>
      <rect x="796" y="226" width="104" height="104" rx="4" fill="none" stroke="#222222" stroke-width="4"/>
      <text class="y2k-cassette__time" x="848" y="294" text-anchor="middle"></text>
      <text class="y2k-cassette__title" x="240" y="410"></text>
      <text class="y2k-cassette__credit" x="240" y="450"></text>
      <text class="y2k-cassette__note" x="900" y="450" text-anchor="end"></text>
      <path d="M236 486H768L816 638H188Z" fill="#202023"/>
      <path d="M236 486H768" stroke="rgba(255,255,255,0.12)" stroke-width="3"/>
      <circle cx="300" cy="566" r="15" fill="#050505"/><circle cx="704" cy="566" r="15" fill="#050505"/>
      <rect x="400" y="590" width="26" height="22" rx="3" fill="#050505"/><rect x="578" y="590" width="26" height="22" rx="3" fill="#050505"/>
      ${screw(36, 36, 20)}${screw(968, 36, 65)}${screw(36, 602, 110)}${screw(968, 602, 35)}${screw(502, 584, 80)}
      <rect width="1004" height="638" rx="30" fill="#ffffff" filter="url(#${u}-grain)"/>
    </svg>`;
  }

  // The reels behind the window: the tape wound on each, the white hubs turning.
  function hub(right) {
    return `<svg class="y2k-cassette__hub${right ? ' is-right' : ''}" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="#0b0b0c"/><circle r="31" fill="#f2f1ed"/><circle r="18" fill="#0b0b0c"/><path d="M-4-18h8v8h-8zM-4 10h8v8h-8zM10-4h8v8h-8zM-18-4h8v8h-8z" fill="#f2f1ed"/></svg>`;
  }

  function glass(supplyLeft) {
    return `<div class="y2k-cassette__window">
        <i class="y2k-cassette__pack" data-reel="${supplyLeft ? 'supply' : 'takeup'}"></i><i class="y2k-cassette__pack is-right" data-reel="${supplyLeft ? 'takeup' : 'supply'}"></i>
        ${hub(false)}${hub(true)}
        <span class="y2k-cassette__glass"></span>
      </div>`;
  }

  function edge(kind) {
    const long = kind === 'top' || kind === 'bottom';
    let art;
    if (long) {
      const parts = kind === 'top'
        ? '<rect x="70" y="30" width="60" height="60" rx="4" fill="#070707"/><rect x="874" y="30" width="60" height="60" rx="4" fill="#070707"/>'
        : '<rect x="236" y="18" width="532" height="84" rx="6" fill="#070707"/><rect x="236" y="50" width="532" height="20" fill="#4a3121"/><rect x="482" y="40" width="40" height="12" fill="#c8b98d"/><circle cx="300" cy="60" r="9" fill="#111"/><circle cx="704" cy="60" r="9" fill="#111"/>';
      art = `<svg class="y2k-cassette__art" viewBox="0 0 1004 120" preserveAspectRatio="none" aria-hidden="true"><rect width="1004" height="120" fill="#1b1b1e"/><path d="M0 60H1004" stroke="rgba(255,255,255,0.07)" stroke-width="2"/>${parts}</svg>`;
    } else {
      art = '<svg class="y2k-cassette__art" viewBox="0 0 120 638" preserveAspectRatio="none" aria-hidden="true"><rect width="120" height="638" fill="#1a1a1d"/><path d="M60 0V638" stroke="rgba(255,255,255,0.07)" stroke-width="2"/></svg>';
    }
    return `<div class="y2k-cassette__face y2k-cassette__${kind}">${art}</div>`;
  }

  function read(el, options, name, fallback) {
    if (options && options[name] != null) return String(options[name]);
    const value = el.getAttribute(`data-${name}`);
    return value == null ? fallback : value; // an empty attribute is an answer: no credit, no note
  }

  // What mount() returns when there is nothing to mount on: the same shape, doing nothing.
  const nothing = () => ({ destroy() {}, setProgress() {}, setRolling() {} });

  // Under a policy that wants TrustedHTML (require-trusted-types-for 'script') the faces are
  // handed over through a policy named y2k-cassette, which the page's trusted-types list must
  // allow. The markup is this file's own: the page's words are only ever set as text.
  let policy;
  function html(markup) {
    const types = window.trustedTypes;
    if (!types || !types.createPolicy) return markup;
    if (policy === undefined) {
      try { policy = types.createPolicy('y2k-cassette', { createHTML: (text) => text }); } catch (error) { policy = null; }
    }
    return policy ? policy.createHTML(markup) : markup;
  }

  function mount(el, options) {
    if (!el || el.nodeType !== 1) return nothing();
    const earlier = mounted.get(el);
    if (earlier) earlier.destroy(); // a second mount never leaves two of anything running

    const title = read(el, options, 'title', 'Side Project');
    const time = read(el, options, 'time', '3:42');
    const ink = read(el, options, 'ink', '');
    const serif = read(el, options, 'face', 'bubble') === 'serif';
    const credit = read(el, options, 'credit', 'Mixtape');
    const note = read(el, options, 'note', 'High bias');
    const run = Math.max(5, Number(read(el, options, 'run', '120')) || 120);
    const intro = read(el, options, 'intro', 'spin') !== 'none';
    const id = ++uid;
    // The setting lives in `calm`, fed by the query's change event and read nowhere else.
    // Reading `.matches` in a frame is not safe: it refreshes the query's own copy, and the
    // browser then finds nothing changed and never sends the event (Chrome, seen when the
    // setting was switched on while the loop ran). One query per cassette, read once here.
    const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let calm = calmQuery.matches;

    // The faces first: if the page's policy refuses them, the block stays as it was.
    const body = document.createElement('div');
    body.className = 'y2k-cassette__body';
    try {
      body.innerHTML = html(`<div class="y2k-cassette__face y2k-cassette__front">${face('A', id)}${glass(true)}<span class="y2k-cassette__shine"></span></div>
      <div class="y2k-cassette__face y2k-cassette__back">${face('B', id)}${glass(false)}<span class="y2k-cassette__shine"></span></div>
      ${edge('top')}${edge('bottom')}${edge('left')}${edge('right')}`);
    } catch (error) {
      console.warn('y2k-cassette: the page\'s policy refused the faces (it must allow a trusted-types policy named y2k-cassette); the flat label stays.');
      return nothing();
    }

    const was = {
      role: el.getAttribute('role'),
      label: el.getAttribute('aria-label'),
      tabindex: el.getAttribute('tabindex'),
      ink: el.style.getPropertyValue('--ink'),
    };
    if (ink) el.style.setProperty('--ink', ink);
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', `Cassette, ${title}, ${time}. Drag it or use the arrow keys to turn it.`);
    if (was.tabindex == null) el.setAttribute('tabindex', '0');

    for (const node of body.querySelectorAll('.y2k-cassette__title')) {
      node.classList.add(serif ? 'is-serif' : 'is-bubble');
      node.textContent = serif ? title : title.toUpperCase();
    }
    for (const node of body.querySelectorAll('.y2k-cassette__time')) node.textContent = time;
    for (const node of body.querySelectorAll('.y2k-cassette__credit')) node.textContent = `${credit ? `${credit} · ` : ''}SIDE ${node.closest('.y2k-cassette__back') ? 'B' : 'A'}`;
    for (const node of body.querySelectorAll('.y2k-cassette__note')) node.textContent = note;
    el.append(body);
    el.classList.add('is-ready');

    const packs = [...body.querySelectorAll('.y2k-cassette__pack')];
    const shines = [...body.querySelectorAll('.y2k-cassette__shine')];
    const titles = [...body.querySelectorAll('.y2k-cassette__title')];
    const times = [...body.querySelectorAll('.y2k-cassette__time')];

    // A title too long for the label is pressed to fit, as a printer would.
    function fit() {
      for (const node of titles) {
        node.removeAttribute('textLength');
        node.removeAttribute('lengthAdjust');
        try {
          if (node.getComputedTextLength() > FIT) {
            node.setAttribute('textLength', String(FIT));
            node.setAttribute('lengthAdjust', 'spacingAndGlyphs');
          }
        } catch (error) { /* not laid out yet; it stays as it is */ }
      }
      for (const node of times) { // the box on the label holds 88 units
        node.removeAttribute('textLength');
        try { if (node.getComputedTextLength() > 88) node.setAttribute('textLength', '88'); } catch (error) { /* as above */ }
      }
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!state.gone) fit(); });

    const state = {
      gone: false,
      last: 0,
      step: null,
    };
    let spinX = REST_X;
    let spinY = calm || !intro ? REST_Y : SPIN_FROM; // it spins in once, when first seen
    let speedX = 0; // degrees per frame, after a throw
    let speedY = 0;
    let held = null; // the pointer turning it
    let sway = 0; // 0 to 1: the idle sway fades in when it is let go
    let clock = 0; // milliseconds spent awake: the sway and the reels keep it across a pause
    let paintedAt = -1000;
    let windAt = -1000;
    let progress = 0;
    let driven = false; // a page is setting the progress
    let rolling = true;
    let visible = false;
    let introduced = false;

    // How much tape is on each reel, from how far the side has played (0 to 1).
    function wind(played) {
      const EMPTY = 0.34; // the hub's share of a full reel
      for (const pack of packs) {
        const left = pack.dataset.reel === 'supply' ? 1 - played : played;
        pack.style.scale = String(Math.sqrt(EMPTY * EMPTY + (1 - EMPTY * EMPTY) * left));
      }
    }
    const windNow = () => wind(driven || !calm ? progress : STILL);

    function paint() {
      const swing = calm ? 0 : sway * Math.max(0, 1 - Math.abs(speedY) / 2);
      const x = Math.max(-50, Math.min(50, spinX)) + Math.sin(clock / 2300) * 3 * swing;
      const y = spinY + Math.sin(clock / 1700) * 7 * swing;
      body.style.transform = `rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`;
      // The light slides over the label as it turns: the band is three faces wide, so a
      // shift of two thirds of its own width takes it right across.
      const shift = `${((50 - Math.sin((y * Math.PI) / 180) * 60) * -0.666667).toFixed(2)}% 0`;
      for (const shine of shines) shine.style.translate = shift;
    }

    state.step = function step(time) {
      // Time, not frames: dt is the milliseconds since the last step (none on the first, and
      // at most 50 after a stall, so a tab that was away does not fling it), k the same in
      // 60 Hz frames. A speed that decays by DECAY a frame covers speed * (1 - DECAY ** k) /
      // (1 - DECAY) in k frames and keeps speed * DECAY ** k, so any cutting of the time into
      // steps gives the same angle: a spin-in ends exactly at REST_Y at 30 or 144 Hz.
      const dt = state.last ? Math.max(0, Math.min(50, time - state.last)) : 0;
      const k = dt / FRAME;
      state.last = time;
      clock += dt;
      if (!held) {
        const keep = DECAY ** k;
        const reach = (1 - keep) / (1 - DECAY);
        spinY += speedY * reach;
        spinX += speedX * reach;
        speedY *= keep;
        speedX *= keep;
        sway = Math.min(1, sway + 0.01 * k);
      }
      spinX = Math.max(-50, Math.min(50, spinX));
      if (!calm && rolling && !driven) {
        progress = (progress + dt / 1000 / run) % 1;
        if (clock - windAt >= 250) {
          windAt = clock;
          wind(progress);
        }
      }
      const moving = held || Math.abs(speedY) > 0.05 || Math.abs(speedX) > 0.05;
      // Resting, the sway is slow: 30 frames a second is plenty.
      if (moving || clock - paintedAt >= 33) {
        paintedAt = clock;
        paint();
      }
      if (calm && !held && Math.abs(speedY) < 0.01 && Math.abs(speedX) < 0.01) {
        paint();
        state.last = 0;
        return false; // nothing moves until it is touched
      }
      return true;
    };

    // Whether the cassette is being looked at, and what that asks of the loop.
    function refresh() {
      if (state.gone) return; // an old handle after a remount must not touch the live cassette
      const on = visible && !document.hidden && !state.gone;
      el.classList.toggle('is-rolling', on && rolling && !calm);
      if (!on) {
        sleep(state);
        state.last = 0;
        return;
      }
      if (!introduced) {
        introduced = true;
        if (intro && !calm) {
          spinY = SPIN_FROM;
          speedY = SPIN_SPEED;
          sway = 0;
        }
      }
      if (calm) {
        paint();
        windNow();
      } else {
        wake(state);
      }
    }

    function kick() {
      if (!state.gone && visible && !document.hidden) wake(state);
    }

    const onCalm = (event) => {
      calm = event.matches;
      if (calm) {
        held = null;
        speedX = 0;
        speedY = 0;
        sway = 0;
        spinX = REST_X;
        spinY = REST_Y;
        introduced = true;
      }
      windNow();
      paint();
      refresh();
    };
    const onHidden = () => refresh();
    // A let-go throws it at the hand's speed, measured over the last moments of the drag and
    // not from one event: two moves can carry the same time, a fast mouse sends one every
    // millisecond, a 120 Hz screen sends half the distance per event, and a hand that rests
    // before it lets go throws nothing. The trail keeps where the pointer was over the last
    // THROW_SPAN ms, and one older point to measure from.
    const THROW_SPAN = 50; // ms of the drag the throw is measured over
    const THROW_REST = 100; // ms without a move: the hand has stopped
    const THROW_MAX = 30; // degrees per frame: the hardest flick is about one whole turn
    const capped = (speed) => Math.max(-THROW_MAX, Math.min(THROW_MAX, speed));
    const onDown = (event) => {
      if (event.button !== 0) return;
      held = { x: event.clientX, y: event.clientY, trail: [{ t: event.timeStamp, x: event.clientX, y: event.clientY }] };
      sway = 0;
      speedX = 0;
      speedY = 0;
      try { el.setPointerCapture(event.pointerId); } catch (error) { /* it still turns */ }
      kick();
    };
    const onMove = (event) => {
      if (!held) return;
      spinY += (event.clientX - held.x) * 0.45;
      spinX += -(event.clientY - held.y) * 0.35;
      held.x = event.clientX;
      held.y = event.clientY;
      const trail = held.trail;
      trail.push({ t: event.timeStamp, x: event.clientX, y: event.clientY });
      while (trail.length > 2 && event.timeStamp - trail[1].t >= THROW_SPAN) trail.shift();
    };
    const onUp = (event) => {
      if (held && !calm) { // under reduced motion there is no throw: it stops where it is let go
        const from = held.trail[0];
        const to = held.trail[held.trail.length - 1];
        const frames = (to.t - from.t) / FRAME;
        if (frames > 0 && event.timeStamp - to.t <= THROW_REST) {
          speedY = capped(((to.x - from.x) * 0.45) / frames); // degrees per 60 Hz frame
          speedX = capped((-(to.y - from.y) * 0.35) / frames);
        }
      }
      held = null;
      kick();
    };
    const onKey = (event) => {
      const turn = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [1, 0], ArrowDown: [-1, 0] }[event.key];
      if (!turn) return;
      event.preventDefault();
      if (calm) {
        spinX += turn[0] * 15;
        spinY += turn[1] * 20;
      } else {
        speedX += turn[0] * 1.2;
        speedY += turn[1] * 1.6;
      }
      kick();
    };

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(el);
    calmQuery.addEventListener('change', onCalm);
    document.addEventListener('visibilitychange', onHidden);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('keydown', onKey);

    wind(calm ? STILL : 0);
    paint();

    const instance = {
      destroy() {
        if (state.gone) return;
        state.gone = true;
        sleep(state);
        observer.disconnect();
        calmQuery.removeEventListener('change', onCalm);
        document.removeEventListener('visibilitychange', onHidden);
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        el.removeEventListener('keydown', onKey);
        body.remove();
        el.classList.remove('is-ready', 'is-rolling');
        const restore = (name, value) => (value == null ? el.removeAttribute(name) : el.setAttribute(name, value));
        restore('role', was.role);
        restore('aria-label', was.label);
        restore('tabindex', was.tabindex);
        if (was.ink) el.style.setProperty('--ink', was.ink);
        else el.style.removeProperty('--ink');
        if (mounted.get(el) === instance) mounted.delete(el);
      },
      // Let a page drive the reels (0 is a full supply reel, 1 a full take-up reel); with
      // no argument they go back to their own clock.
      setProgress(value) {
        if (state.gone) return;
        if (value == null || Number.isNaN(Number(value))) {
          driven = false;
        } else {
          driven = true;
          progress = Math.max(0, Math.min(1, Number(value)));
        }
        windNow();
      },
      // Stop (or start) the hubs and the own clock, as when a clip is paused.
      setRolling(on) {
        if (state.gone) return;
        rolling = Boolean(on);
        refresh();
      },
    };
    mounted.set(el, instance);
    return instance;
  }

  window.y2k.cassette = { mount };

  function start() {
    for (const el of document.querySelectorAll('[data-y2k="cassette"]')) mount(el);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

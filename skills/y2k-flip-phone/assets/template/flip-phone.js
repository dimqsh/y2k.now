/* y2k-flip-phone: opens the lid when the phone scrolls into view, wires the keys, lets the
   phone run down its contacts by itself and buzz now and then. A classic script, no
   dependency, no request. Every piece of state lives in the closure of one mount(), so two
   phones on a page share nothing.

   window.y2k.flipPhone.mount(el, options) -> { destroy(), open(), close(), select(i) }
   Options (data-attributes on the block, or the object):
     wake    "view" (default): shut until it scrolls into view, then it flips open once.
             "open": open from the start.
     browse  ms between steps of the run down the list; 0 turns it off. Default 2200.
     buzz    ms between buzzes, plus up to 7000 more at random; 0 turns it off. Default 9000. */
(function () {
  'use strict';

  // Loaded a second time (two tags, a bundle plus a tag): nothing happens, the first copy
  // keeps its phones.
  if (window.y2k && window.y2k.flipPhone) return;

  var NAME = 'y2k-flip-phone';
  var mounted = new WeakMap();

  function pick(options, key, attr, fallback) {
    if (options && options[key] !== undefined) return options[key];
    return attr !== null && attr !== undefined && attr !== '' ? attr : fallback;
  }

  function mount(el, options) {
    // Anything that is not an element (nothing, a selector string, a text node) gets a handle
    // that does nothing: mount() never throws.
    if (!el || el.nodeType !== 1) return { destroy: function () {}, open: function () {}, close: function () {}, select: function () {} };
    if (mounted.has(el)) mounted.get(el).destroy(); // a second mount never leaves two phones running
    options = options || {};

    var wake = String(pick(options, 'wake', el.getAttribute('data-wake'), 'view'));
    var browseEvery = Number(pick(options, 'browse', el.getAttribute('data-browse'), 2200));
    var buzzEvery = Number(pick(options, 'buzz', el.getAttribute('data-buzz'), 9000));

    var q = function (selector) { return el.querySelector(selector); };
    var qa = function (selector) { return Array.prototype.slice.call(el.querySelectorAll(selector)); };
    var lid = q('.' + NAME + '__lid');
    var inner = q('.' + NAME + '__inner');
    var outer = q('.' + NAME + '__outer');
    var base = q('.' + NAME + '__base');
    var note = q('.' + NAME + '__note');
    var rows = qa('.' + NAME + '__contacts li');
    var numKeys = qa('.' + NAME + '__keys [data-key]');
    if (!lid || !inner || !outer || !base || !rows.length) return { destroy: function () {}, open: function () {}, close: function () {}, select: function () {} };

    // The rings are built first and without innerHTML (a page under Trusted Types forbids it):
    // nothing is listened to or observed before everything that could throw has run. They are
    // put in the phone at the very end of the setup.
    var rings = document.createElement('span');
    rings.className = NAME + '__rings';
    rings.setAttribute('aria-hidden', 'true');
    for (var r = 0; r < 3; r++) rings.appendChild(document.createElement('i'));

    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    var calmNow = calm.matches; // kept up to date by the change event below
    var hidden = document.hidden; // kept up to date by visibilitychange
    var dead = false;
    var selected = 0;
    var noteTimer = 0;
    var browseTimer = 0;
    var buzzTimer = 0;
    var pressTimer = 0;
    var seen = false;
    var touched = 0; // when the visitor last touched it
    var observers = [];

    function flash(text) {
      note.textContent = text;
      clearTimeout(noteTimer);
      noteTimer = setTimeout(function () { note.textContent = ''; }, 2400);
    }

    function select(index) {
      selected = (index + rows.length) % rows.length;
      rows.forEach(function (row, i) { row.classList.toggle('is-selected', i === selected); });
    }

    // Open: the screen and the keys work, the outside of the lid is gone. Shut: only the
    // outside of the lid is there, so the hidden contacts and keys leave the tab order.
    // Focus follows, so a keyboard user never lands on something turned away.
    function setOpen(open) {
      if (el.classList.contains('is-open') === open) return; // keys press on an open phone
      var focusInside = el.contains(document.activeElement);
      el.classList.toggle('is-open', open);
      outer.inert = open;
      inner.inert = !open;
      base.inert = !open;
      if (!focusInside) return;
      if (open) (rows[selected].querySelector('a') || q('.' + NAME + '__contacts a') || outer).focus();
      else outer.focus();
    }

    // The green key and OK follow the selected contact's link, as tapping it does.
    function call() {
      var row = rows[selected];
      var link = row.querySelector('a');
      var name = row.querySelector('.' + NAME + '__name').textContent;
      if (!link) {
        flash(name + ': no number yet');
        return;
      }
      flash('Calling ' + name + '…');
      link.click(); // keeps the link's own target and rel, and works for mailto
    }

    function onClick(event) {
      var key = event.target.closest('[data-key]');
      if (!key || !el.contains(key)) return;
      var name = key.getAttribute('data-key');
      if (name === 'end') {
        setOpen(false);
        return;
      }
      setOpen(true);
      if (name === 'up') select(selected - 1);
      else if (name === 'down') select(selected + 1);
      else if (name === 'call' || name === 'ok') call();
      else select(Number(name) - 1);
    }

    // Any tap on a shut lid opens it, wherever it lands.
    function onLid() {
      if (!el.classList.contains('is-open')) setOpen(true);
    }

    var rowEvents = [];
    rows.forEach(function (row, i) {
      var go = function () { select(i); };
      row.addEventListener('pointerenter', go);
      row.addEventListener('focusin', go);
      rowEvents.push([row, go]);
    });
    function touch() { touched = Date.now(); }
    var touchEvents = ['pointerdown', 'pointerenter', 'keydown', 'focusin'];
    touchEvents.forEach(function (type) { el.addEventListener(type, touch); });
    el.addEventListener('click', onClick);
    lid.addEventListener('click', onLid);

    // Never quite still: while nobody touches it, the phone runs down its contacts by itself,
    // the matching key going down lit pink, and now and then it buzzes and rings out.
    // Timers run only while the phone is on screen, the tab is visible and motion is allowed.
    function running() { return seen && !calmNow && !hidden; }

    function idle() {
      return seen && !calmNow && !hidden && el.classList.contains('is-open')
        && Date.now() - touched > 6000 && !el.matches(':hover') && !el.contains(document.activeElement);
    }

    function browse() {
      if (idle()) {
        select(selected + 1);
        var key = numKeys.filter(function (button) { return button.getAttribute('data-key') === String(selected + 1); })[0];
        if (key) {
          key.classList.add('is-pressed');
          clearTimeout(pressTimer);
          pressTimer = setTimeout(function () { key.classList.remove('is-pressed'); }, 240);
        }
      }
      browseTimer = running() ? setTimeout(browse, browseEvery) : 0;
    }

    function buzz() {
      if (idle()) {
        el.classList.remove('is-buzzing');
        void el.offsetWidth; // the buzz starts again (once per buzz, not per frame)
        el.classList.add('is-buzzing');
      }
      buzzTimer = running() ? setTimeout(buzz, buzzEvery + Math.random() * 7000) : 0;
    }

    function onAnimationEnd(event) {
      if (event.animationName === 'y2k-flip-phone-buzz') el.classList.remove('is-buzzing');
    }
    el.addEventListener('animationend', onAnimationEnd);

    function stopTimers() {
      clearTimeout(browseTimer);
      clearTimeout(buzzTimer);
      browseTimer = buzzTimer = 0;
    }

    function startTimers() {
      stopTimers();
      if (!running()) return;
      if (browseEvery > 0) browseTimer = setTimeout(browse, browseEvery + 400);
      if (buzzEvery > 0) buzzTimer = setTimeout(buzz, 4200);
    }

    // Under reduced motion nothing runs by itself; when the setting changes, so does the phone.
    function onCalm() {
      calmNow = calm.matches;
      if (calmNow) {
        stopTimers();
        el.classList.remove('is-buzzing');
        unpress();
      } else {
        startTimers();
      }
    }
    function unpress() { numKeys.forEach(function (button) { button.classList.remove('is-pressed'); }); }
    if (calm.addEventListener) calm.addEventListener('change', onCalm);
    else if (calm.addListener) calm.addListener(onCalm);

    // A hidden tab runs nothing: the timers are cleared, and start again when it is shown.
    function onVisibility() {
      hidden = document.hidden;
      if (hidden) stopTimers();
      else startTimers();
    }
    document.addEventListener('visibilitychange', onVisibility);

    var watchSeen = null;
    var watchOpen = null;
    if ('IntersectionObserver' in window) {
      watchSeen = new IntersectionObserver(function (entries) {
        seen = entries[entries.length - 1].isIntersecting;
        el.classList.toggle('is-away', !seen); // the stylesheet pauses the gleam while it is out of sight
        if (seen) startTimers();
        else stopTimers();
      });
      watchSeen.observe(el);
      observers.push(watchSeen);
    } else {
      seen = true;
      startTimers();
    }

    select(0);
    el.classList.add('is-wired'); // the keys show only when they work

    // Shut until it scrolls into view, then it flips open once. Under reduced motion, or
    // without an IntersectionObserver, it is simply open. The first shut is not animated.
    if (wake === 'view' && !calmNow && watchSeen) {
      lid.style.transition = 'none';
      setOpen(false);
      void lid.offsetWidth; // once, at mount
      lid.style.transition = '';
      watchOpen = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          setOpen(true);
          watchOpen.disconnect();
        }
      }, { threshold: 0.4 });
      watchOpen.observe(el);
      observers.push(watchOpen);
    } else {
      setOpen(true);
    }

    el.prepend(rings);

    var instance = {
      destroy: function () {
        if (dead) return; // an old handle must not undo the phone that replaced it
        dead = true;
        stopTimers();
        clearTimeout(noteTimer);
        clearTimeout(pressTimer);
        observers.forEach(function (observer) { observer.disconnect(); });
        observers = [];
        el.removeEventListener('click', onClick);
        lid.removeEventListener('click', onLid);
        el.removeEventListener('animationend', onAnimationEnd);
        touchEvents.forEach(function (type) { el.removeEventListener(type, touch); });
        rowEvents.forEach(function (pair) {
          pair[0].removeEventListener('pointerenter', pair[1]);
          pair[0].removeEventListener('focusin', pair[1]);
        });
        document.removeEventListener('visibilitychange', onVisibility);
        if (calm.removeEventListener) calm.removeEventListener('change', onCalm);
        else if (calm.removeListener) calm.removeListener(onCalm);
        if (rings.parentNode) rings.parentNode.removeChild(rings);
        // Back to what it was without the script: open, its links working.
        el.classList.remove('is-wired', 'is-away', 'is-buzzing');
        unpress();
        note.textContent = ''; // the flash, if one was showing
        rows.forEach(function (row) { row.classList.remove('is-selected'); });
        lid.style.transition = '';
        el.classList.add('is-open');
        outer.inert = true;
        inner.inert = false;
        base.inert = false;
        mounted.delete(el);
      },
      // An old handle does nothing: the phone that replaced it is not its to move.
      open: function () { if (!dead) setOpen(true); },
      close: function () { if (!dead) setOpen(false); },
      select: function (index) { if (!dead) select(index); }
    };
    mounted.set(el, instance);
    return instance;
  }

  window.y2k = window.y2k || {};
  window.y2k.flipPhone = { mount: mount };

  function mountAll() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-y2k="flip-phone"]'), function (el) { mount(el); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll);
  else mountAll();
})();

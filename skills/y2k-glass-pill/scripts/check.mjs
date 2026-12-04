#!/usr/bin/env node
// Checks a copy of a y2k piece against the kit's contract. Node only, no packages.
//
//   node check.mjs <folder with the piece's template files>
//
// Prints one line for each thing to fix, or "ok". Every line says what to do.
// The reasons are in references/perf.md.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir || !fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
  console.error('usage: node check.mjs <folder with the piece\'s template files>');
  process.exit(2);
}

const files = fs.readdirSync(dir).filter((f) => /\.(css|js|html)$/.test(f)).sort();
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const problems = [];
const say = (file, text) => problems.push(`${file}: ${text}`);
const noComments = (text, kind) => (kind === 'html'
  ? text.replace(/<!--[\s\S]*?-->/g, '')
  : text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1'));

const sheets = files.filter((f) => f.endsWith('.css'));
const scripts = files.filter((f) => f.endsWith('.js'));
const pages = files.filter((f) => f.endsWith('.html'));
if (!sheets.length) problems.push(`${dir}: no stylesheet found (a piece has <name>.css)`);
if (!pages.length) problems.push(`${dir}: no markup found (a piece has <name>.html)`);

const CHEAP = new Set(['translate', 'rotate', 'scale', 'transform', 'opacity']);

for (const file of sheets) {
  const name = file.replace(/\.css$/, '');
  const block = `.y2k-${name}`;
  const raw = read(file);
  const css = noComments(raw, 'css');

  // Keyframes, by name.
  const frames = new Map();
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) frames.set(m[1], m[2]);
  for (const key of frames.keys()) {
    if (!key.startsWith(`y2k-${name}-`)) say(file, `@keyframes ${key}: name it y2k-${name}-..., so it cannot meet another piece's`);
  }
  const repaints = new Set([...raw.matchAll(/y2k-repaints:\s*([\w-]+)\s*:/g)].map((m) => m[1]));

  // Rules outside keyframes and at-rule heads.
  const flat = css.replace(/@keyframes\s+[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '');
  const rules = [...flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ head: m[1].trim(), body: m[2] }));
  const looping = [];
  for (const { head, body } of rules) {
    if (head.startsWith('@')) continue; // the head of @media or @supports, its rules follow
    const selectors = head.replace(/^[^{}]*\{/, '').split(',').map((s) => s.trim()).filter(Boolean);
    for (const selector of selectors) {
      const own = selector.replace(/^@media[^{]*\{\s*/, '');
      if (!own.startsWith(block)) say(file, `"${own}": start every selector with ${block}, so the piece cannot restyle a page`);
    }
    const anims = [...body.matchAll(/animation(?:-name)?\s*:\s*([^;]+);?/g)].map((m) => m[1]);
    const forever = /animation-iteration-count\s*:\s*infinite/.test(body); // the longhand loops too
    for (const value of anims) {
      if (!forever && !/infinite/.test(value)) continue;
      const keyframes = value.split(/\s+/).find((word) => frames.has(word));
      looping.push({ selectors, keyframes });
      if (!keyframes) continue;
      if (repaints.has(keyframes)) continue;
      for (const [, prop] of frames.get(keyframes).matchAll(/([a-z-]+)\s*:/g)) {
        if (!CHEAP.has(prop)) say(file, `@keyframes ${keyframes} loops and animates ${prop}, which repaints every frame: move, turn, scale or fade a finished picture instead, or name it in a comment "y2k-repaints: ${keyframes}: <why>"`);
      }
    }
  }

  // Reduced motion: the last block names every selector that loops.
  const calmAt = [...flat.matchAll(/@media[^{]*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/g)].reduce((at, m) => m.index, -1);
  if (looping.length && calmAt < 0) say(file, 'something loops and there is no @media (prefers-reduced-motion: reduce) block: end the file with one that stops every loop');
  if (calmAt >= 0) {
    const calm = flat.slice(calmAt);
    for (const { selectors } of looping) {
      for (const selector of selectors) {
        if (!calm.includes(selector)) say(file, `"${selector}" loops and is not stopped in the reduced-motion block`);
      }
    }
  }

  // A set size must hold on any page: a piece cannot count on the page's reset.
  const hasSize = /(^|[;{\s])(width|height|min-width|min-height|max-width|max-height)\s*:/.test(flat);
  const hasEdge = /(^|[;{\s])(padding|border)(-(top|right|bottom|left|inline|block|width)(-[a-z]+)?)?\s*:/.test(flat);
  if (hasSize && hasEdge && !/box-sizing\s*:\s*border-box/.test(flat)) say(file, `a box here has a set size and a padding or a border: give ${block} and its parts box-sizing: border-box, because the page it lands on may have no reset`);

  if (/@property[^{]*\{[^}]*<angle>/.test(css)) say(file, 'an angle registered with @property repaints every frame when animated: turn a finished disc instead');
  if (/:root\b|(^|[\s,}])(html|body)\s*[{,]/.test(flat)) say(file, 'set nothing on :root, html or body: knobs go on the piece\'s own block');
  if (/url\(\s*['"]?https?:/.test(css)) say(file, 'no external URL: a piece asks no other server for anything');
}

for (const file of scripts) {
  const name = file.replace(/\.js$/, '');
  const raw = read(file);
  const js = noComments(raw, 'js');
  if (!/window\.y2k\b/.test(js)) say(file, 'register the piece on window.y2k (window.y2k = window.y2k || {})');
  if (!js.includes(`data-y2k="${name}"`) && !js.includes(`[data-y2k='${name}']`) && !new RegExp(`data-y2k[^\\n]*${name}`).test(js) && !new RegExp(`dataset\\.y2k\\s*===?\\s*['"]${name}['"]`).test(js)) say(file, `mount every [data-y2k="${name}"] when the script runs`);
  if (!/\bdestroy\b/.test(js)) say(file, 'mount() returns { destroy() }, which undoes everything mount() set up');
  if (/^\s*(import|export)\s/m.test(js)) say(file, 'a classic script, not a module: the page must work from file://');
  if (/\bfetch\s*\(|XMLHttpRequest|\bimportScripts\s*\(\s*['"]https?:|https?:\/\//.test(js)) say(file, 'no request and no external URL in a piece');
  if (/requestAnimationFrame/.test(js)) {
    if (!/IntersectionObserver/.test(js)) say(file, 'a loop stops when its element is off screen: use an IntersectionObserver');
    if (!/visibilitychange|document\.hidden/.test(js)) say(file, 'a loop stops in a hidden tab: listen for visibilitychange or ask document.hidden');
    if (!/prefers-reduced-motion/.test(js)) say(file, 'under prefers-reduced-motion draw one still frame and start no loop');
    if (!/cancelAnimationFrame/.test(js)) say(file, 'destroy() cancels the frame that is waiting');
  }
  if (/getContext\s*\(/.test(js) && /devicePixelRatio/.test(js) && !/Math\.min\([^)]*devicePixelRatio[^)]*\)|Math\.min\(\s*(window\.)?devicePixelRatio/.test(js)) say(file, 'cap the pixel ratio: Math.min(devicePixelRatio, 2), or 1.5 for a canvas that fills a section');
  // A function that runs every frame reads no layout and asks no media query, and neither does
  // a function it calls by name. This reads the frame function's own body and those it calls
  // directly, no deeper: what a callee calls is often done once and kept.
  const closes = (from, open, close) => { // where the bracket opened at `from` closes
    let depth = 0;
    for (let i = from; i >= 0 && i < js.length; i++) {
      if (js[i] === open) depth++;
      else if (js[i] === close && --depth === 0) return i;
    }
    return -1;
  };
  const arrowBody = (at) => { // the body of an arrow function that starts after its "=>"
    if (js[at] === '{') return js.slice(at, closes(at, '{', '}') + 1);
    const stop = js.slice(at).search(/;|\n\s*\n/);
    return js.slice(at, stop < 0 ? js.length : at + stop);
  };
  const bodyOf = (fn) => {
    const id = fn.replace(/\$/g, '\\$');
    // function name(...) { }   name = function (...) { }   name: function (...) { }
    let found = new RegExp(`(?:function\\s+${id}|(?:^|[\\s,;{(.])${id}\\s*[:=]\\s*(?:async\\s+)?function\\b[^(]*)\\s*\\(`).exec(js);
    if (found) {
      const open = js.indexOf('{', closes(found.index + found[0].length - 1, '(', ')'));
      return open < 0 ? '' : js.slice(open, closes(open, '{', '}') + 1);
    }
    // name = (...) => ...   name = arg => ...
    found = new RegExp(`(?:^|[\\s,;{(.])${id}\\s*[:=]\\s*(?:async\\s+)?(?:\\([^)]*\\)|[A-Za-z_$][\\w$]*)\\s*=>\\s*`).exec(js);
    return found ? arrowBody(found.index + found[0].length) : '';
  };
  const LAYOUT = /getBoundingClientRect|offset(Width|Height|Left|Top)\b|client(Width|Height)\b|getComputedStyle/;
  const ASKS = /\.matches\b(?!\s*(?:\?\.)?\s*\()/; // the property of a media query, not el.matches(selector)
  const judge = (who, body) => {
    if (LAYOUT.test(body)) say(file, `${who} and reads layout: measure in a ResizeObserver and keep the numbers`);
    // A media query asked in every frame can lose its change event in Chrome (seen twice).
    if (ASKS.test(body)) say(file, `${who} and reads a media query's .matches: keep the setting in a variable that the query's change event updates`);
  };
  const frames = new Map(); // what requestAnimationFrame is given: a name, or an arrow written in place
  for (const m of js.matchAll(/requestAnimationFrame\(\s*([A-Za-z_$][\w$.]*)\s*\)/g)) {
    const fn = m[1].split('.').pop();
    if (!frames.has(fn)) frames.set(fn, bodyOf(fn));
  }
  for (const m of js.matchAll(/requestAnimationFrame\(\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*/g)) {
    frames.set(`the function given to requestAnimationFrame at ${m.index}`, arrowBody(m.index + m[0].length));
  }
  for (const [fn, body] of frames) {
    if (!body) continue;
    const name = /^the function/.test(fn) ? fn : `${fn}()`;
    judge(`${name} runs every frame`, body);
    const called = new Set([...body.matchAll(/(?:^|[^\w$])([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]));
    for (const callee of called) {
      if (frames.has(callee)) continue;
      const inner = bodyOf(callee);
      if (inner) judge(`${name} runs every frame, calls ${callee}()`, inner);
    }
  }
}

for (const file of pages) {
  const name = file.replace(/\.html$/, '');
  const html = noComments(read(file), 'html');
  if (!new RegExp(`class="[^"]*\\by2k-${name}\\b`).test(html)) say(file, `the markup has no element with class y2k-${name}`);
  if (/<script\b/i.test(html)) say(file, 'the fragment carries no <script>: the page loads the piece\'s .js itself');
  if (/\s(src|href)="https?:/.test(html) && !/<a\s[^>]*href="https?:/.test(html)) say(file, 'no external file in the markup');
  if (/<img\b(?![^>]*\balt=)/i.test(html)) say(file, 'every <img> has an alt (empty if it only decorates)');
}

if (problems.length) {
  for (const line of new Set(problems)) console.log(line); // one line for one thing to fix
  process.exit(1);
}
console.log('ok');

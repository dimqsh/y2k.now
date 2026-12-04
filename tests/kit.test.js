// The kit's contract, held for every piece. A new piece is covered by adding its folder:
// nothing here names a piece, except the worked example.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), 'utf8');
const exists = (...parts) => fs.existsSync(path.join(root, ...parts));
const pieces = fs.readdirSync(path.join(root, 'skills')).filter((dir) => /^y2k-[a-z0-9-]+$/.test(dir)).sort();
const short = (piece) => piece.slice('y2k-'.length);
const template = (piece) => path.join('skills', piece, 'assets', 'template');
const frontMatter = (text) => {
  const block = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!block) return null;
  const field = (name) => (block[1].match(new RegExp(`^${name}: (.+)$`, 'm')) || [])[1];
  return { name: field('name'), description: field('description') };
};

test('the worked example is among the pieces', () => {
  assert.ok(pieces.includes('y2k-cd'), pieces.join(' '));
});

test('every piece has the files of the contract', () => {
  for (const piece of pieces) {
    const name = short(piece);
    for (const file of ['SKILL.md', path.join('assets', 'template', `${name}.html`), path.join('assets', 'template', `${name}.css`), path.join('references', 'perf.md'), path.join('scripts', 'check.mjs')]) {
      assert.ok(exists('skills', piece, file), `${piece} has no ${file}`);
    }
    // Nothing else lives beside the template's own three files: no picture, no font.
    const extra = fs.readdirSync(path.join(root, template(piece))).filter((file) => ![`${name}.html`, `${name}.css`, `${name}.js`].includes(file));
    assert.deepEqual(extra, [], `${piece}: only ${name}.html, ${name}.css and ${name}.js in its template`);
  }
});

test('every SKILL.md names its piece, says when to use it, and has its sections in order', () => {
  for (const piece of pieces) {
    const text = read('skills', piece, 'SKILL.md');
    const head = frontMatter(text);
    assert.ok(head, `${piece}: front matter`);
    assert.equal(head.name, piece, `${piece}: the name is the folder's`);
    assert.match(head.description || '', /\. Use when .+\.$/, `${piece}: the description ends with "Use when ..."`);
    assert.ok((head.description || '').length <= 600, `${piece}: a description an agent can scan (${(head.description || '').length} characters)`);
    const titles = [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    assert.deepEqual(titles, ['What to build', 'Workflow', 'FIXED', 'VARIABLE', 'Accessibility'], piece);
    assert.match(text, /^# .+$/m, `${piece}: a title`);
    assert.match(text, /\| Name \| Default \| What it changes \|\n\|-\|-\|-\|\n(\|.+\|\n?)+/, `${piece}: the VARIABLE table`);
    // The script is in the skill's folder and the copy is in the project: the command says both.
    assert.ok(text.includes(`node <this skill's folder>/scripts/check.mjs components/${piece}`), `${piece}: the workflow ends with the check, run from the skill's own folder on the copied one`);
    assert.match(text, /references\/perf\.md/, `${piece}: the workflow points at the performance contract`);
  }
});

// An installer reads the front matter with a YAML parser. Two were tried on these files
// (js-yaml and PyYAML): a value that holds ": " ends there and the skill gets no name.
test('front matter is plain YAML: one line per key, no ": " and no " #" inside a value', () => {
  for (const skill of ['y2k', ...pieces]) {
    const block = read('skills', skill, 'SKILL.md').match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(block, `${skill}: front matter`);
    for (const line of block[1].split('\n')) {
      const pair = line.match(/^([a-z-]+): (.*)$/);
      assert.ok(pair, `${skill}: "${line.slice(0, 40)}" is not a key and its value on one line`);
      const [, key, value] = pair;
      assert.ok(value.length > 0 && value.trim() === value, `${skill}: ${key} has a value, with no space round it`);
      assert.ok(!/^[[\]{}>|*&!%@`'"#,?-]/.test(value), `${skill}: ${key} starts with a character YAML reads as syntax`);
      assert.ok(!/: | #|:$/.test(value), `${skill}: ${key} holds ": " or " #" or ends with ":", which ends a plain YAML value: reword it`);
    }
  }
});

// demo.html and an agent both tell a piece with a script by this attribute.
test('a piece has a script exactly when its markup carries data-y2k="<name>"', () => {
  for (const piece of pieces) {
    const name = short(piece);
    const marked = read(template(piece), `${name}.html`).includes(`data-y2k="${name}"`);
    assert.equal(marked, exists(template(piece), `${name}.js`), `${piece}: data-y2k="${name}" in the markup and ${name}.js go together`);
  }
});

test('every piece carries the kit\'s check and its performance contract, unchanged', () => {
  const check = read('scripts', 'check-piece.mjs');
  const contract = read('skills', 'y2k', 'references', 'perf.md');
  for (const piece of pieces) {
    assert.equal(read('skills', piece, 'scripts', 'check.mjs'), check, `${piece}: scripts/check.mjs is a copy of scripts/check-piece.mjs`);
    const own = read('skills', piece, 'references', 'perf.md');
    assert.ok(own.startsWith(contract), `${piece}: references/perf.md starts with the kit's contract, word for word`);
    assert.match(own.slice(contract.length), /^\n## This piece\n\n- /, `${piece}: then "## This piece" with what is its own`);
  }
});

test('every piece passes the check it ships with', () => {
  for (const piece of pieces) {
    const run = spawnSync(process.execPath, [path.join(root, 'skills', piece, 'scripts', 'check.mjs'), path.join(root, template(piece))], { encoding: 'utf8' });
    assert.equal(run.stdout.trim(), 'ok', `${piece}:\n${run.stdout}${run.stderr}`);
    assert.equal(run.status, 0, piece);
  }
});

test('a piece uses only tokens the kit defines, each with a fallback', () => {
  const tokens = new Set([...read('skills', 'y2k', 'assets', 'tokens.css').matchAll(/^\s*(--y2k-[a-z0-9-]+):/gm)].map((m) => m[1]));
  assert.ok(tokens.size >= 25, `tokens found: ${tokens.size}`);
  for (const piece of pieces) {
    const name = short(piece);
    for (const file of [`${name}.css`, `${name}.js`]) {
      if (!exists(template(piece), file)) continue;
      const text = read(template(piece), file);
      for (const [, token, fallback] of text.matchAll(/var\(\s*(--y2k-[a-z0-9-]+)\s*(,)?/g)) {
        assert.ok(tokens.has(token), `${piece}/${file}: ${token} is not in tokens.css`);
        assert.ok(fallback, `${piece}/${file}: var(${token}) needs a fallback, so the piece works without the tokens`);
      }
    }
  }
});

test('a token\'s fallback is the token\'s own value, so a piece looks the same with the tokens and without', () => {
  const tokens = new Map([...read('skills', 'y2k', 'assets', 'tokens.css').matchAll(/^\s*(--y2k-[a-z0-9-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2]]));
  const plain = (value) => value.trim().toLowerCase().replace(/"/g, "'").replace(/\s+/g, ' ');
  for (const piece of pieces) {
    const name = short(piece);
    for (const file of [`${name}.css`, `${name}.js`]) {
      if (!exists(template(piece), file)) continue;
      const text = read(template(piece), file);
      for (const use of text.matchAll(/var\(\s*(--y2k-[a-z0-9-]+)\s*,/g)) {
        // The fallback runs to the bracket that closes this var().
        let depth = 1;
        let end = use.index + use[0].length;
        while (end < text.length && depth) {
          if (text[end] === '(') depth++;
          else if (text[end] === ')') depth--;
          end++;
        }
        const fallback = text.slice(use.index + use[0].length, end - 1);
        if (!tokens.has(use[1])) continue; // the test above names it
        assert.equal(plain(fallback), plain(tokens.get(use[1])), `${piece}/${file}: the fallback of ${use[1]}`);
      }
    }
  }
});

test('a piece ships no picture of the owner\'s and asks no other server for anything', () => {
  for (const piece of pieces) {
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));
    const files = walk(path.join(root, 'skills', piece));
    const pictures = files.filter((file) => /\.(png|jpe?g|webp|gif|avif|mp4|mov|woff2?)$/i.test(file));
    assert.deepEqual(pictures.map((file) => path.relative(root, file)), [], `${piece}: draw in code`);
  }
});

test('no file links to an address that is not decided', () => {
  // The name is y2k.now; the domain is not the owner's. Pages are named by their path.
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (['.git', '.scratch', 'node_modules', 'fonts'].includes(entry.name)) return [];
    return entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)];
  });
  for (const file of walk(root).filter((f) => /\.(md|html|css|js|mjs|txt|json)$/.test(f))) {
    if (path.basename(file) === 'kit.test.js') continue;
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /https?:\/\/(www\.)?y2k\.now/, path.relative(root, file));
  }
});

// What is published must not carry the machine it was made on: a home folder, or the port of
// the owner's own page. Local notes belong in .scratch/, which git ignores.
test('no file outside .scratch holds a home path or the port of a local server of the owner\'s', () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (['.git', '.scratch', 'node_modules', 'fonts'].includes(entry.name)) return [];
    return entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)];
  });
  const homePath = /\/Users\/|\/home\/|[A-Za-z]:\\Users\\|localhost:4173/;
  for (const file of walk(root).filter((f) => !/\.(png|jpe?g|webp|gif|woff2?|ico)$/i.test(f))) {
    if (path.basename(file) === 'kit.test.js') continue;
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), homePath, path.relative(root, file));
  }
});

// The checker itself. A made-up piece that keeps the contract prints ok, and each way of
// breaking one that a review met prints its line. The piece lives in a temp folder.
test('the checker passes a correct piece and names each known way of breaking one', () => {
  const os = require('node:os');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'y2k-check-'));
  const good = {
    css: [
      '.y2k-x { box-sizing: border-box; width: 10px; padding: 1px; }',
      '.y2k-x__dot { animation: y2k-x-turn 2s linear infinite; }',
      '@keyframes y2k-x-turn { to { rotate: 1turn; } }',
      '@media (prefers-reduced-motion: reduce) { .y2k-x__dot { animation: none; } }',
    ].join('\n'),
    html: '<div class="y2k-x" data-y2k="x"><i class="y2k-x__dot"></i></div>\n',
    js: [
      '(function () {',
      '  window.y2k = window.y2k || {};',
      '  if (window.y2k.x) return;',
      "  const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');",
      '  let calm = calmQuery.matches;',
      "  calmQuery.addEventListener('change', (event) => { calm = event.matches; });",
      '  let frame = 0;',
      '  const seen = new IntersectionObserver(() => {});',
      '  function phase() { return calm ? 0 : 1; }',
      '  function loop() { frame = 0; if (document.hidden) return; phase(); frame = requestAnimationFrame(loop); }',
      '  function mount(el) { seen.observe(el); frame = requestAnimationFrame(loop); return { destroy() { cancelAnimationFrame(frame); seen.disconnect(); } }; }',
      '  window.y2k.x = { mount };',
      "  document.querySelectorAll('[data-y2k=\"x\"]').forEach(mount);",
      '})();',
    ].join('\n'),
  };
  const check = (change = {}) => {
    for (const kind of ['css', 'html', 'js']) fs.writeFileSync(path.join(dir, `x.${kind}`), change[kind] ? change[kind](good[kind]) : good[kind]);
    return spawnSync(process.execPath, [path.join(root, 'scripts', 'check-piece.mjs'), dir], { encoding: 'utf8' }).stdout.trim();
  };
  try {
    assert.equal(check(), 'ok', 'the made-up piece keeps the contract');

    // A helper the frame function calls asks the media query: the bug two pieces shipped with.
    assert.match(check({ js: (s) => s.replace('return calm ? 0 : 1;', 'return calmQuery.matches ? 0 : 1;') }),
      /loop\(\) runs every frame, calls phase\(\) and reads a media query's \.matches/);
    // The same in the frame function itself, written as an arrow.
    assert.match(check({ js: (s) => s.replace('function loop() {', 'const loop = () => {').replace('if (document.hidden) return;', 'if (document.hidden || calmQuery.matches) return;') }),
      /loop\(\) runs every frame and reads a media query's \.matches/);
    // el.matches(selector) is a method of an element, not a media query.
    assert.equal(check({ js: (s) => s.replace('if (document.hidden) return;', "if (document.hidden || document.body.matches?.('.off') || document.body.matches('.away')) return;") }), 'ok');
    // A helper that reads layout in every frame.
    assert.match(check({ js: (s) => s.replace('return calm ? 0 : 1;', 'return document.body.getBoundingClientRect().width;') }),
      /loop\(\) runs every frame, calls phase\(\) and reads layout/);

    // A reduced-motion block behind a media type, written tight, still counts.
    assert.equal(check({ css: (s) => s.replace('@media (prefers-reduced-motion: reduce)', '@media screen and (prefers-reduced-motion:reduce)') }), 'ok');
    // No reduced-motion block at all.
    assert.match(check({ css: (s) => s.replace(/@media[^\n]*$/, '') }), /no @media \(prefers-reduced-motion: reduce\) block/);
    // A loop written with the longhand is a loop, and one fault is one line.
    const longhand = check({ css: (s) => s
      .replace('animation: y2k-x-turn 2s linear infinite;', 'animation-name: y2k-x-paint; animation-duration: 2s; animation-iteration-count: infinite;')
      .replace('@keyframes y2k-x-turn { to { rotate: 1turn; } }', '@keyframes y2k-x-paint { from { background-color: red; } to { background-color: blue; } }') });
    assert.match(longhand, /@keyframes y2k-x-paint loops and animates background-color/);
    assert.equal(longhand.split('\n').length, 1, longhand);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// The site's contract: every piece has its card and its page, every page loads that piece's
// own files, the install command is built from the one REPO, every local file a page names
// exists, and no page links to an address that is not decided. Plus the two pure parts of
// site/site.js: the Markdown renderer and the token reader.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), 'utf8');
const exists = (...parts) => fs.existsSync(path.join(root, ...parts));
const site = require('../site/site.js');

const pieces = fs.readdirSync(path.join(root, 'skills')).filter((dir) => /^y2k-[a-z0-9-]+$/.test(dir)).sort();
const short = (piece) => piece.slice('y2k-'.length);
const template = (piece, ext) => path.join('skills', piece, 'assets', 'template', `${short(piece)}.${ext}`);
const pagesOf = () => {
  const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : entry.name.endsWith('.html') ? [path.join(dir, entry.name)] : []));
  return ['index.html', ...walk('pieces'), ...walk('system')];
};
const pages = pagesOf();

test('REPO is named once, in site/site.js, and the commands are built from it', () => {
  const script = read('site', 'site.js');
  assert.equal([...script.matchAll(/const REPO = '([^']+)'/g)].length, 1);
  assert.equal(site.REPO, 'dimqsh/y2k.now');
  assert.equal(site.installCommand('y2k-cd'), 'npx skills add dimqsh/y2k.now --skill y2k-cd');
  assert.equal(site.installCommand(''), 'npx skills add dimqsh/y2k.now');
});

test('every install command in the repository names that repository', () => {
  const files = [...pages, 'llms.txt', 'README.md', path.join('site', 'site.js')];
  let found = 0;
  for (const file of files) {
    for (const [, target] of read(file).matchAll(/skills add ([\w./-]+)/g)) {
      if (target.startsWith('$')) continue; // the template literal in site.js
      found += 1;
      assert.equal(target, site.REPO, `${file}: ${target}`);
    }
  }
  assert.ok(found >= 10, `commands found: ${found}`);
});

test('every piece folder has its card and its page, and every card has a folder', () => {
  const cards = [...read('pieces', 'index.html').matchAll(/<li class="card"[\s\S]*?<a href="([a-z0-9-]+)\/">/g)].map((m) => `y2k-${m[1]}`);
  assert.deepEqual([...cards].sort(), pieces, 'the cards on pieces/index.html are the piece folders');
  for (const piece of pieces) {
    assert.ok(exists('pieces', short(piece), 'index.html'), `${piece}: pieces/${short(piece)}/index.html`);
    assert.match(read('pieces', short(piece), 'index.html'), new RegExp(`data-skill="${piece}"`), `${piece}: the page reads its own SKILL.md`);
  }
});

test('a page loads the piece\'s own files by the contract\'s paths, and pastes its markup unchanged', () => {
  const rel = (page) => '../'.repeat(page.split(path.sep).length - 1);
  // Every page pastes the dot wave (its background). The home page uses glitter-text by its
  // classes (the headline is the piece) and pastes none of its sample words.
  const holders = {};
  for (const page of pages) holders[page] = ['y2k-dot-wave'];
  holders['index.html'] = pieces.filter((piece) => piece !== 'y2k-glitter-text');
  holders[path.join('pieces', 'index.html')] = pieces;
  for (const piece of pieces) holders[path.join('pieces', short(piece), 'index.html')] = [...new Set([piece, 'y2k-dot-wave'])];
  const loads = { ...holders, 'index.html': pieces };
  for (const [page, names] of Object.entries(holders)) {
    const html = read(page);
    for (const piece of loads[page]) {
      const css = `<link rel="stylesheet" href="${rel(page)}${template(piece, 'css')}">`;
      const js = `<script src="${rel(page)}${template(piece, 'js')}" defer></script>`;
      assert.ok(html.includes(css), `${page}: loads ${template(piece, 'css')}`);
      assert.equal(html.includes(js), exists(template(piece, 'js')), `${page}: loads ${template(piece, 'js')} exactly when the piece has one`);
    }
    for (const piece of names) {
      const name = short(piece);
      const blocks = [...html.matchAll(new RegExp(`<!--y2k:${name}:start-->([\\s\\S]*?)<!--y2k:${name}:end-->`, 'g'))];
      assert.ok(blocks.length, `${page}: a region for ${name}`);
      for (const block of blocks) assert.equal(block[1].trim(), read(template(piece, 'html')).trim(), `${page}: the pasted markup of ${name} is the template's`);
    }
  }
  assert.doesNotMatch(read('index.html'), /<!--y2k:glitter-text:start-->/, 'the home page has no sample words');
});

test('every page has the dot wave as its fixed background, first in the body, told to leave the column alone, with its own sky', () => {
  const css = read('site', 'site.css');
  const skies = new Set();
  for (const page of pages) {
    const html = read(page);
    const body = html.match(/<body data-root="[^"]*" data-sky="([a-z]+)">\n([\s\S]*?)<a class="skip"/);
    assert.ok(body, `${page}: data-sky on the body, the wave before the skip link`);
    skies.add(body[1]);
    assert.match(body[2], /^<div class="site-wave" aria-hidden="true"><!--y2k:dot-wave:start-->/, page);
    assert.doesNotMatch(body[2], /dataset\.avoid/, `${page}: the wave is told what to avoid by the stylesheet`);
  }
  assert.deepEqual([...skies].sort(), ['home', 'pieces', 'system']);
  for (const sky of skies) assert.match(css, new RegExp(`\\[data-sky="${sky}"\\] \\.site-wave \\.y2k-dot-wave \\{ --color-1`), `${sky}: a palette`);
  assert.match(css, /\.site-wave \.y2k-dot-wave \{[^}]*--avoid: \.column;/, 'the wave leaves the column alone, set from the stylesheet');
  assert.match(css, /\.site-wave \{[^}]*position: fixed;[^}]*z-index: -1;/);
  assert.doesNotMatch(css, /body::before/, 'the still grid is the piece\'s own');
});

test('the home page: the headline is the glitter-text piece, "Get the system" is a glass pill, "See the pieces" the one pink button', () => {
  const html = read('index.html');
  assert.match(html, /<h1 id="headline" class="y2k-glitter-text y2k-glitter-text--big">Give agents Y2K taste!<\/h1>/);
  assert.match(html, /<a class="btn primary" href="pieces\/">See the pieces<\/a>/);
  assert.match(html, /<a class="y2k-glass-pill" href="system\/" data-y2k="glass-pill"[^>]*>Get the system<\/a>/);
  assert.equal((html.match(/class="btn primary"/g) || []).length, 1);
  assert.doesNotMatch(read('site', 'site.css'), /\.hero h1 \{/, 'no copy of the glitter look in site.css');
});

test('every local file a page names exists', () => {
  for (const page of pages) {
    const html = read(page);
    for (const [, , target] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
      if (/^(https?:|data:|#|mailto:)/.test(target)) continue;
      const clean = target.split('#')[0].split('?')[0];
      const resolved = path.join(path.dirname(page), clean);
      const ok = clean === '' || (clean.endsWith('/') || clean === '.' || clean === './' ? exists(resolved, 'index.html') : exists(resolved));
      assert.ok(ok, `${page}: ${target} is not a file`);
    }
  }
  for (const target of ['llms.txt', 'skills/y2k/assets/tokens.css', 'skills/y2k/references/rules.md']) assert.ok(exists(target), target);
});

test('the one address a page may link to is the owner\'s', () => {
  // example.com is the reserved placeholder host the flip phone's sample contacts use.
  const allowed = ['https://dimqhs.me', 'https://example.com/you'];
  for (const file of [...pages, 'llms.txt', 'README.md']) {
    for (const [, url] of read(file).matchAll(/(https?:\/\/[^\s"'<>)]*[^\s"'<>).,;])/g)) {
      assert.ok(allowed.includes(url.replace(/\/$/, '')) || /^https:\/\/example\.com\//.test(url), `${file}: ${url} is not decided`);
    }
  }
});

test('every page has the same frame: skip link, three links in the nav, one main, the footer', () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<a class="skip" href="#main">/, page);
    assert.equal((html.match(/<main id="main">/g) || []).length, 1, page);
    assert.equal((html.match(/<nav class="nav"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length, 3, page);
    assert.match(html, /By <a href="https:\/\/dimqhs\.me">Dinmukhammed Arystambek<\/a>/, page);
    assert.match(html, /<meta name="viewport"/, page);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${page}: one h1`);
  }
  assert.match(read('index.html'), /Give agents Y2K taste!/);
  assert.match(read('index.html'), /Free Y2K pieces for coding agents\. Each one installs with one command\./);
});

test('the site keeps the kit\'s own rules', () => {
  const css = read('site', 'site.css');
  assert.doesNotMatch(css, /backdrop-filter/);
  assert.doesNotMatch(css, /@property/);
  const motion = css.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/);
  assert.ok(motion, 'a reduced-motion block');
  for (const [, name] of css.matchAll(/animation:[^;]*?\b(site-[a-z-]+)\b/g)) {
    assert.ok(new RegExp(`@keyframes ${name}\\b`).test(css), name);
  }
  assert.match(motion[1], /\.drift,\s*\.stage-home \.y2k-glass-pill\s*\{\s*animation:\s*none/);
  // what drifts only moves
  const frames = css.match(/@keyframes site-drift \{([\s\S]*?)\n\}/)[1];
  assert.match(frames, /translate/);
  assert.doesNotMatch(frames, /filter|mask|background|box-shadow|width|height/);
  assert.doesNotMatch(css, /@keyframes site-drift-c/, 'a drift moves in pixels only, so the compositor can run it');
  // what is out of sight waits, by pausing
  assert.match(css, /\.stage-home\.is-away \.drift,[\s\S]*?animation-play-state: paused/);
  assert.match(css, /:focus-visible/);
});

test('scripts/sync-pages.mjs runs from a folder whose name has a space in it, on a copy, and leaves the real pages alone', () => {
  const os = require('node:os');
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'y2k sync '));
  try {
    for (const entry of ['index.html', 'pieces', 'system', 'skills', 'scripts']) fs.cpSync(path.join(root, entry), path.join(copy, entry), { recursive: true });
    const before = pages.map((page) => read(page));
    const run = spawnSync(process.execPath, [path.join(copy, 'scripts', 'sync-pages.mjs')], { encoding: 'utf8', timeout: 20000 });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, new RegExp(`${pages.length} pages, \\d+ changed`));
    // run again: what it wrote is what it would write
    const again = spawnSync(process.execPath, [path.join(copy, 'scripts', 'sync-pages.mjs')], { encoding: 'utf8', timeout: 20000 });
    assert.match(again.stdout, new RegExp(`${pages.length} pages, 0 changed`));
    assert.deepEqual(pages.map((page) => read(page)), before, 'the run touched the real pages');
  } finally {
    fs.rmSync(copy, { recursive: true, force: true });
  }
});

test('no script turns a file URL into a path by hand: that breaks on a space and on Windows', () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (['.git', '.scratch', 'node_modules', 'fonts'].includes(entry.name)) return [];
    return entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)];
  });
  for (const file of walk(root).filter((f) => /\.(mjs|js|cjs)$/.test(f))) {
    if (path.basename(file) === 'site.test.js') continue;
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /import\.meta\.url\)\.pathname|\.href\)\.pathname|new URL\([^)]*\)\.pathname/, path.relative(root, file));
  }
});

test('demo.html decides whether a piece has a script by its markup, and reads no folder listing', () => {
  const html = read('demo.html');
  assert.match(html, /markup\.includes\(`data-y2k="\$\{name\}"`\)/);
  assert.doesNotMatch(html, /fetch\([^)]*template\/`/, 'a static host gives no listing of a folder');
  assert.equal((html.match(/\bfetch\(/g) || []).length, 1, 'the one fetch is the piece\'s markup');
});

test('no file claims the site itself works from disk: from file:// its links open folder listings', () => {
  for (const file of ['README.md', 'AGENTS.md', 'llms.txt']) {
    assert.match(read(file), /file:\/\/[\s\S]{0,200}folder\s+listing/, `${file} says what happens to the site from disk`);
  }
  // the pieces do work from disk; nothing says the site does
  for (const file of ['README.md', 'AGENTS.md', 'llms.txt']) {
    assert.doesNotMatch(read(file), /\b(site|home page)\b(?! does not)[^.\n;]{0,40}\bworks? (from|on) (disk|`?file:\/\/`?)/i, file);
    assert.doesNotMatch(read(file), /(open|double-click)[^.\n]{0,30}index\.html[^.\n]{0,30}(from disk|in (a|your) browser)/i, file);
  }
});

test('the contract names the one exception to "no filter on an element that moves", in perf.md\'s words', () => {
  const contract = read('AGENTS.md');
  const perf = read('skills', 'y2k', 'references', 'perf.md');
  assert.match(perf, /y2k-repaints/);
  assert.match(contract, /glitter text[\s\S]{0,200}`drop-shadow`[\s\S]{0,200}`y2k-repaints`|`y2k-repaints`[\s\S]{0,400}glitter text[\s\S]{0,200}`drop-shadow`/);
  assert.match(contract, /small and slow/);
});

test('llms.txt names the pieces by their paths and the install command', () => {
  const text = read('llms.txt');
  for (const piece of pieces) assert.match(text, new RegExp(`skills/${piece}/SKILL\\.md`), piece);
  assert.match(text, /skills\/y2k\/SKILL\.md/);
  assert.match(text, /npx skills add dimqsh\/y2k\.now/);
  assert.doesNotMatch(text, /not public yet/i);
});

test('the Markdown renderer handles what the kit\'s files use, and escapes the rest', () => {
  const html = site.renderMarkdown([
    '# Title', '', 'A line with `code <b>` and **bold** and [a link](references/perf.md).', '',
    '## Knobs', '', '| Name | Default | What it changes |', '|-|-|-|', '| `--size` | `18px` | The size. |', '',
    '## Steps', '', '1. First', '2. Second', '   - nested', '', '```css', 'a { color: red; }', '```', '',
    '## Workflow', '', 'Left out.', '', '## After', '', '<script>alert(1)</script> [bad](javascript:alert(1))',
  ].join('\n'), { dropTitle: true, skip: ['Workflow'], base: '../x/' });
  assert.doesNotMatch(html, /<h1/);
  assert.match(html, /<code>code &lt;b&gt;<\/code>/);
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<a href="\.\.\/x\/references\/perf\.md">a link<\/a>/);
  assert.match(html, /<th>Name<\/th><th>Default<\/th>/);
  assert.match(html, /<td data-label="Default"><code>18px<\/code><\/td>/);
  assert.match(html, /<ol><li>First<\/li><li>Second<\/li><ul><li>nested<\/li><\/ul><\/ol>|<ol><li>First<\/li><li>Second<ul><li>nested<\/li><\/ul><\/li><\/ol>/);
  assert.match(html, /<pre class="code"><code>a \{ color: red; \}<\/code><\/pre>/);
  assert.doesNotMatch(html, /Left out/);
  assert.doesNotMatch(html, /<script/);
  assert.doesNotMatch(html, /href="javascript/);
  assert.match(html, /<h2 id="after">After<\/h2>/);
});

test('the Markdown renderer ends on lines that hold U+2028: a heading, a quote, a table row', () => {
  // `.` does not match U+2028, so such a line was no heading, yet the paragraph reader refused
  // to take a line that starts with "# ": nothing consumed it and the loop never ended. What
  // this holds is those lines; it does not prove the renderer ends on every input.
  const script = `const site = require(${JSON.stringify(path.join(root, 'site', 'site.js'))});
    const html = site.renderMarkdown('# A\\u2028B\\n\\ntext\\n\\n## C\\u2028D\\n\\n> q\\u2028r\\n\\n| a |\\u2028\\n|-|\\n');
    process.stdout.write(html);`;
  const run = spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', timeout: 5000 });
  assert.equal(run.error, undefined, 'the renderer did not return within 5 s');
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /<h1 id="[a-z-]*">A\u2028B<\/h1>/);
  assert.match(run.stdout, /<h2 id="[a-z-]*">C\u2028D<\/h2>/);
});

test('the Markdown renderer: a numbered list split by blank lines is one list that counts on', () => {
  assert.equal(site.renderMarkdown('1. one\n\n2. two\n\n3. three'), '<ol><li>one</li><li>two</li><li>three</li></ol>');
  assert.equal(site.renderMarkdown('- a\n\n- b'), '<ul><li>a</li><li>b</li></ul>');
  // a list ends at a blank line followed by anything else, and a numbered list is not a bulleted one
  assert.equal(site.renderMarkdown('1. one\n\ntext\n\n2. two'), '<ol><li>one</li></ol>\n<p>text</p>\n<ol><li>two</li></ol>');
  assert.equal(site.renderMarkdown('1. one\n\n- a'), '<ol><li>one</li></ol>\n<ul><li>a</li></ul>');
});

test('the Markdown renderer: a link whose text is code, a pipe inside code in a table, a fence inside a list', () => {
  assert.equal(site.renderMarkdown('See [`perf.md`](references/perf.md) and **`x`**.', { base: '../' }), '<p>See <a href="../references/perf.md"><code>perf.md</code></a> and <strong><code>x</code></strong>.</p>');
  // code stays literal, and what looks like a link inside it is no link
  assert.equal(site.renderMarkdown('`[a](b)` and `*x*`'), '<p><code>[a](b)</code> and <code>*x*</code></p>');
  const table = site.renderMarkdown('| Name | Use |\n|-|-|\n| `a | b` | pipe |');
  assert.match(table, /<td data-label="Name"><code>a \| b<\/code><\/td><td data-label="Use">pipe<\/td>/);
  assert.equal((table.match(/<td /g) || []).length, 2);
  const list = site.renderMarkdown('1. Run:\n\n   ```sh\n   node a.mjs\n   ```\n2. Done');
  assert.equal(list, '<ol><li>Run:<pre class="code"><code>node a.mjs</code></pre></li><li>Done</li></ol>');
  // nothing reaches the page unescaped
  assert.doesNotMatch(site.renderMarkdown('[`<img onerror=x>`](javascript:alert(1)) [<b>](https://a.b/"x)'), /<img|<b>|href="javascript/);
});

test('every piece\'s SKILL.md renders to its sections, its knobs table and no stray markup', () => {
  for (const piece of pieces) {
    const file = path.join('skills', piece, 'SKILL.md');
    if (!exists(file)) continue; // a piece's page says so itself while its notes are being written
    const { meta, body } = site.frontMatter(read(file));
    assert.equal(meta.name, piece);
    const html = site.renderMarkdown(body, { dropTitle: true, skip: ['Workflow'] });
    for (const title of ['What to build', 'FIXED', 'VARIABLE', 'Accessibility']) assert.match(html, new RegExp(`<h2 id="[a-z-]+">${title}</h2>`), `${piece}: ${title}`);
    assert.doesNotMatch(html, /<h2 id="workflow"/, piece);
    assert.match(html, /<table>/, `${piece}: the knobs table`);
    assert.doesNotMatch(html, /\|-\||\*\*[^<]|(^|\s)`[^`<]*\s/, `${piece}: markup left over`);
  }
});

test('the token reader finds every token with what it is for', () => {
  const css = read('skills', 'y2k', 'assets', 'tokens.css');
  const groups = site.parseTokens(css);
  const tokens = groups.flatMap((group) => group.tokens);
  const declared = [...css.matchAll(/^\s*(--y2k-[a-z0-9-]+):/gm)].map((m) => m[1]);
  assert.deepEqual(tokens.map((t) => t.name), declared);
  assert.ok(tokens.length >= 25);
  for (const group of groups) {
    for (const token of group.tokens) assert.ok(token.use || group.note, `${token.name} says nothing about what it is for`);
  }
  assert.equal(tokens.find((t) => t.name === '--y2k-pink').value, '#ff4fa3');
  assert.equal(tokens.find((t) => t.name === '--y2k-page').use, 'behind everything');
});

test('no page has an inline script: every script is a file', () => {
  for (const page of pages) {
    const html = read(page);
    for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
      assert.match(attrs, /\ssrc="[^"]+"/, `${page}: an inline script`);
      assert.equal(body.trim(), '', `${page}: a script with a src has no body`);
    }
  }
});

test('the home stage shows no sample control: a button or a link that does nothing is hidden, and site.js wires nothing to them', () => {
  const css = read('site', 'site.css');
  assert.match(css, /\.stage-home \.y2k-glass-pill:is\(button, \[href\]\) \{ display: none; \}/);
  assert.doesNotMatch(read('site', 'site.js'), /Side [AB]|Flip to side|y2k-glass-pill__name/);
  assert.doesNotMatch(css, /\.stage-home \.y2k-glass-pill:is\(button\) \{[^}]*--x/, 'the hidden button is not placed');
});

test('the phone is sized by its own knob, never scaled from outside; the cassette\'s --w takes no percentage', () => {
  const css = read('site', 'site.css');
  assert.match(css, /\.stage-home \.y2k-flip-phone \{ --size: [\d.]+; \}/);
  assert.match(css, /\.stage\.fixed \.y2k-flip-phone \{ --size: [\d.]+; \}/);
  assert.doesNotMatch(css, /\.y2k-flip-phone[^{]*\{[^}]*\bscale:/);
  for (const page of pages) {
    const html = read(page);
    for (const [, wrapper] of html.matchAll(/(<[^<>]*>(?:<div class="drift"[^>]*>)?)<!--y2k:flip-phone:start-->/g)) {
      assert.doesNotMatch(wrapper, /--k|--mk|scale/, `${page}: the phone's wrapper scales it: ${wrapper}`);
    }
  }
  for (const rule of css.matchAll(/--w:\s*([^;}]+)[;}]/g)) assert.doesNotMatch(rule[1], /%/, `--w: ${rule[1]}`);
});

// The repository is public (2026-12-04): no page or file may still say it is not.
test('nothing says the repository is not public', () => {
  const files = ['README.md', 'llms.txt', 'AGENTS.md', 'site/site.js', 'skills/y2k/SKILL.md', ...pages];
  for (const file of files) {
    assert.doesNotMatch(read(...file.split('/')), /not public yet|once (it|that repository) (is|exists)|not ones? (you can run|that work) today/i, file);
  }
});

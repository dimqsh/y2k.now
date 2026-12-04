// Refreshes what the site's pages paste from the pieces. Run it after a piece's template changes:
//   node scripts/sync-pages.mjs
// A page holds two kinds of region and this is the only thing that writes them:
//   <!--y2k:NAME:start--> ... <!--y2k:NAME:end-->   a piece's markup, pasted from its template
//                                                   (a page may paste the same piece twice)
//   <!--y2k-assets:start--> ... <!--y2k-assets:end--> the stylesheets and scripts of every piece
//                                                   the page pastes or names in
//                                                   <!--y2k-uses: name name-->
// A piece that a page only uses by its classes (the headline wears glitter-text, a button wears
// glass-pill) is named in a y2k-uses comment, so the page still loads its files. Nothing else
// in a page is touched: the pages themselves are written by hand.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath, not .pathname: the latter keeps %20 for a space and puts a slash before C: on Windows.
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const P = (...a) => path.join(root, ...a);

const pieces = fs.readdirSync(P('skills')).filter((d) => /^y2k-[a-z0-9-]+$/.test(d)).map((d) => d.slice(4)).sort();
const tpl = (n, ext) => P('skills', `y2k-${n}`, 'assets', 'template', `${n}.${ext}`);
const landed = (n) => fs.existsSync(tpl(n, 'html')) && fs.existsSync(tpl(n, 'css'));
const hasJs = (n) => fs.existsSync(tpl(n, 'js'));

const walk = (dir) => fs.readdirSync(P(dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.html') ? [path.join(dir, e.name)] : []));
const pages = ['index.html', ...walk('pieces'), ...walk('system')];

let changed = 0;
for (const file of pages) {
  const before = fs.readFileSync(P(file), 'utf8');
  let text = before;
  const rel = '../'.repeat(file.split(path.sep).length - 1);
  const pasted = [...text.matchAll(/<!--y2k:([a-z0-9-]+):start-->/g)].map((m) => m[1]);
  const named = [...text.matchAll(/<!--y2k-uses:([^>]*?)-->/g)].flatMap((m) => m[1].trim().split(/\s+/)).filter(Boolean);
  const used = pieces.filter((n) => pasted.includes(n) || named.includes(n));
  const assets = [];
  for (const n of used) if (landed(n)) assets.push(`<link rel="stylesheet" href="${rel}skills/y2k-${n}/assets/template/${n}.css">`);
  for (const n of used) if (landed(n) && hasJs(n)) assets.push(`<script src="${rel}skills/y2k-${n}/assets/template/${n}.js" defer></script>`);
  text = text.replace(/<!--y2k-assets:start-->[\s\S]*?<!--y2k-assets:end-->/, () => `<!--y2k-assets:start-->${assets.length ? '\n' + assets.join('\n') + '\n' : ''}<!--y2k-assets:end-->`);
  for (const n of new Set(pasted)) {
    const html = landed(n) ? '\n' + fs.readFileSync(tpl(n, 'html'), 'utf8').trim() + '\n' : '';
    text = text.replace(new RegExp(`<!--y2k:${n}:start-->[\\s\\S]*?<!--y2k:${n}:end-->`, 'g'), () => `<!--y2k:${n}:start-->${html}<!--y2k:${n}:end-->`);
  }
  if (text !== before) { fs.writeFileSync(P(file), text); changed += 1; console.log('updated', file); }
}
console.log(`${pages.length} pages, ${changed} changed; pieces with a template: ${pieces.filter(landed).join(' ')}`);

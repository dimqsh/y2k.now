// The site's one script. Classic, one IIFE, no dependency. It does five small jobs:
//   - fills every install command from REPO, the one place the repository is named;
//   - copies a command and says whether that worked;
//   - on a piece page, shows the piece's SKILL.md for people (rendered) and for agents (as is);
//   - on the system page, draws the tokens from tokens.css and renders rules.md;
//   - holds the floating things on the home stage still while they are out of sight.
// Every page works without it: the pieces are pasted into the pages, and where this script
// has to fetch a file, the page says what did not load and links the raw file.
// The pure parts (the Markdown renderer, the token reader) are exported for tests/site.test.js.
(function (root) {
  'use strict';

  // The one place the repository is named: every install command on the site is built from it.
  const REPO = 'dimqsh/y2k.now';
  const installCommand = (skill) => `npx skills add ${REPO}${skill ? ` --skill ${skill}` : ''}`;

  // ---- Markdown, only what the kit's own files use ----
  // Headings, paragraphs, lists (nested), a table, fenced code, quotes, a rule, and inline
  // code, bold, italic and links. Everything is escaped first, so a file cannot inject markup.

  const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const slug = (text) => text.toLowerCase().replace(/`/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  function safeHref(href, base) {
    if (/^(https?:|#)/i.test(href)) return href;
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return null;
    return (base || '') + href;
  }

  // Code spans are set aside first, so that a link may have code for its text, and what looks
  // like markup inside code stays literal. A marker holds each one's place.
  const MARK = '\u0001';
  function inline(text, base) {
    const codes = [];
    const held = text.replace(/\u0001/g, '').replace(/`[^`]+`/g, (span) => { codes.push(span.slice(1, -1)); return `${MARK}${codes.length - 1}${MARK}`; });
    const back = (html) => html.replace(/\u0001(\d+)\u0001/g, (all, n) => `<code>${escapeHtml(codes[n])}</code>`);
    let html = escapeHtml(held);
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:]|$)/g, '$1<em>$2</em>');
    html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, href) => {
      // a link's address is text: code inside it goes back as the characters it was typed with
      const typed = href.replace(/\u0001(\d+)\u0001/g, (m, n) => `\`${codes[n]}\``).replace(/&amp;/g, '&');
      const safe = safeHref(typed, base);
      return safe === null ? label : `<a href="${escapeHtml(safe)}">${label}</a>`;
    });
    return back(html);
  }

  function frontMatter(text) {
    const block = text.match(/^---\n([\s\S]*?)\n---\n?/);
    if (!block) return { meta: {}, body: text };
    const meta = {};
    for (const line of block[1].split('\n')) {
      const pair = line.match(/^([a-z-]+): (.*)$/);
      if (pair) meta[pair[1]] = pair[2];
    }
    return { meta, body: text.slice(block[0].length) };
  }

  // A row's cells; a "|" inside a code span (one that is closed) belongs to the code.
  function cells(line) {
    const row = line.trim().replace(/^\||\|$/g, '');
    const out = [];
    let cell = '';
    for (let n = 0; n < row.length; n += 1) {
      if (row[n] === '`') {
        const end = row.indexOf('`', n + 1);
        if (end > n) { cell += row.slice(n, end + 1); n = end; continue; }
      }
      if (row[n] === '|') { out.push(cell.trim()); cell = ''; continue; }
      cell += row[n];
    }
    out.push(cell.trim());
    return out;
  }
  const isRule = (line) => /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(line) && line.includes('-');

  // options: dropTitle (leave out the first "# ..."), skip (titles of "## ..." sections to
  // leave out), base (what a relative link starts with).
  function renderMarkdown(source, options = {}) {
    const base = options.base || '';
    const skip = new Set(options.skip || []);
    const lines = source.replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    const seen = new Set();
    let skipping = false;
    let i = 0;

    const push = (html) => { if (!skipping) out.push(html); };
    const listItem = (line) => line.match(/^([ \t]*)([-*]|\d+\.)\s+([^]*)$/);

    // A list, nested ones inside. A blank line does not end it when the next line is an item of
    // the same kind at the same depth ("1. a", blank, "2. b" is one list that counts on).
    function readList() {
      const first = listItem(lines[i]);
      const baseIndent = first[1].length;
      const ordered = /\d/.test(first[2]);
      let html = ordered ? '<ol>' : '<ul>';
      while (i < lines.length) {
        let at = i;
        while (at < lines.length && !lines[at].trim()) at += 1;
        const item = at < lines.length ? listItem(lines[at]) : null;
        if (!item || item[1].length < baseIndent) break;
        if (at > i && (item[1].length !== baseIndent || /\d/.test(item[2]) !== ordered)) break;
        i = at;
        if (item[1].length > baseIndent) { html = html.replace(/<\/li>$/, '') + readList() + '</li>'; continue; }
        let text = item[3];
        let extra = '';
        i += 1;
        while (i < lines.length && lines[i].trim() && !listItem(lines[i]) && /^\s+/.test(lines[i])) { text += ' ' + lines[i].trim(); i += 1; }
        // a fence indented under the item belongs to it (blank lines may come before it)
        for (;;) {
          let open = i;
          while (open < lines.length && !lines[open].trim()) open += 1;
          const fenced = open < lines.length && /^\s+```/.test(lines[open]) ? lines[open].match(/^(\s+)```/)[1].length : 0;
          if (!fenced) break;
          const code = [];
          i = open + 1;
          while (i < lines.length && !/^\s*```/.test(lines[i])) { code.push(lines[i].slice(Math.min(fenced, lines[i].length - lines[i].trimStart().length))); i += 1; }
          i += 1;
          extra += `<pre class="code"><code>${escapeHtml(code.join('\n'))}</code></pre>`;
        }
        html += `<li>${inline(text, base)}${extra}</li>`;
      }
      return html + (ordered ? '</ol>' : '</ul>');
    }

    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i += 1; continue; }

      const fence = line.match(/^```(\S*)/);
      if (fence) {
        const code = [];
        i += 1;
        while (i < lines.length && !/^```/.test(lines[i])) { code.push(lines[i]); i += 1; }
        i += 1;
        push(`<pre class="code"><code>${escapeHtml(code.join('\n'))}</code></pre>`);
        continue;
      }

      const heading = line.match(/^(#{1,4})\s+([^]*)$/);
      if (heading) {
        const level = heading[1].length;
        const title = heading[2].replace(/\s+#+$/, '');
        i += 1;
        if (level === 1 && options.dropTitle && !out.length) continue;
        if (level === 2) skipping = skip.has(title);
        if (skipping) continue;
        let id = slug(title) || 'section';
        for (let n = 2; seen.has(id); n += 1) id = `${slug(title)}-${n}`;
        seen.add(id);
        push(`<h${level} id="${id}">${inline(title, base)}</h${level}>`);
        continue;
      }

      if (/^(-{3,}|\*{3,})\s*$/.test(line)) { push('<hr>'); i += 1; continue; }

      if (line.startsWith('|') && i + 1 < lines.length && isRule(lines[i + 1])) {
        const head = cells(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].startsWith('|')) { rows.push(cells(lines[i])); i += 1; }
        // Each cell knows its column's name: on a phone a row stacks and says it again.
        const body = rows.map((row) => `<tr>${row.map((cell, n) => `<td data-label="${escapeHtml(head[n] || '')}">${inline(cell, base)}</td>`).join('')}</tr>`).join('');
        push(`<div class="table"><table><thead><tr>${head.map((cell) => `<th>${inline(cell, base)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`);
        continue;
      }

      if (listItem(line)) { const html = readList(); push(html); continue; }

      if (line.startsWith('>')) {
        const quote = [];
        while (i < lines.length && lines[i].startsWith('>')) { quote.push(lines[i].replace(/^>\s?/, '')); i += 1; }
        push(`<blockquote>${inline(quote.join(' '), base)}</blockquote>`);
        continue;
      }

      // The line that got us here is always taken, so whatever it holds the reader moves on.
      const paragraph = [line.trim()];
      i += 1;
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>)/.test(lines[i]) && !listItem(lines[i]) && !(lines[i].startsWith('|') && i + 1 < lines.length && isRule(lines[i + 1]))) {
        paragraph.push(lines[i].trim());
        i += 1;
      }
      push(`<p>${inline(paragraph.join(' '), base)}</p>`);
    }
    return out.join('\n');
  }

  // ---- tokens.css, read for the system page ----
  // A comment on a line of its own describes the tokens under it; a comment after a token
  // says what that token is for.
  function parseTokens(css) {
    const inRoot = (css.match(/:root\s*\{([\s\S]*)\}/) || [, ''])[1];
    const groups = [];
    let current = null;
    let comment = null;
    const lines = inRoot.split('\n');
    for (let n = 0; n < lines.length; n += 1) {
      const line = lines[n].trim();
      if (!line) { continue; }
      if (comment) {
        comment.push(line.replace(/\*\/$/, '').trim());
        if (/\*\/$/.test(line)) { current = { note: comment.join(' ').replace(/\s+/g, ' ').trim(), tokens: [] }; groups.push(current); comment = null; }
        continue;
      }
      if (line.startsWith('/*')) {
        const closed = /\*\/$/.test(line);
        const text = line.replace(/^\/\*\s*/, '').replace(/\*\/$/, '').trim();
        if (closed) { current = { note: text, tokens: [] }; groups.push(current); } else { comment = [text]; }
        continue;
      }
      const token = line.match(/^(--y2k-[a-z0-9-]+):\s*(.+?);\s*(?:\/\*\s*(.*?)\s*\*\/)?$/);
      if (token) {
        if (!current) { current = { note: '', tokens: [] }; groups.push(current); }
        current.tokens.push({ name: token[1], value: token[2], use: token[3] || '' });
      }
    }
    return groups.filter((group) => group.tokens.length);
  }

  const api = { REPO, installCommand, renderMarkdown, frontMatter, parseTokens, escapeHtml };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  // ---- The page ----

  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
  const prefix = document.body.dataset.root || '';
  const rawLink = (path, label) => `<a href="${prefix}${path}">${label || path}</a>`;
  const failed = (path, what) => `<p class="miss">${escapeHtml(what || path)} did not load. Open the raw file instead: ${rawLink(path)}.</p>`;

  async function fetchText(path) {
    const response = await fetch(prefix + path);
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response.text();
  }

  // Install commands: written into the page from REPO. A copy button shows only now that
  // there is a script to make it work.
  $$('[data-copy]').forEach((button) => { button.hidden = false; });
  $$('[data-install]').forEach((el) => { el.textContent = installCommand(el.dataset.install); });

  // Copy. Says it did, or says it could not.
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      const area = Object.assign(document.createElement('textarea'), { value: text });
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.append(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      area.remove();
      return ok;
    }
  }

  const timers = new WeakMap();
  function say(button, text, bad) {
    const note = button.closest('[data-copy-scope]') ? $('[data-copy-note]', button.closest('[data-copy-scope]')) : null;
    if (!note) return;
    note.textContent = text;
    note.classList.toggle('is-bad', Boolean(bad));
    clearTimeout(timers.get(note));
    timers.set(note, setTimeout(() => { note.textContent = ''; note.classList.remove('is-bad'); }, 3200));
  }

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const scope = button.closest('[data-copy-scope]') || document;
    const source = button.dataset.copy;
    const text = source === 'install' ? $('[data-install]', scope).textContent
      : source === 'skill-md' ? (button.copyText || '')
        : source;
    if (!text) return say(button, 'Nothing to copy yet.', true);
    const ok = await copyText(text);
    say(button, ok ? (button.dataset.done || 'Copied') : 'Could not copy. Select the text and copy it yourself.', !ok);
  });

  // Piece pages: People | Agent.
  const doc = $('[data-skill]');
  if (doc) {
    const piece = doc.dataset.skill;
    const path = `skills/${piece}/SKILL.md`;
    const people = $('#view-people', doc);
    const agent = $('#view-agent', doc);
    const tabs = $$('[role="tab"]', doc);
    const copyAgent = $('[data-copy="skill-md"]', doc);

    const choose = (name, focus) => {
      tabs.forEach((tab) => {
        const on = tab.dataset.view === name;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        if (on && focus) tab.focus();
      });
      people.hidden = name !== 'people';
      agent.hidden = name !== 'agent';
      try { history.replaceState(null, '', name === 'agent' ? '#agent' : location.pathname + location.search); } catch (e) { /* a file: page cannot */ }
    };
    tabs.forEach((tab, n) => {
      tab.addEventListener('click', () => choose(tab.dataset.view));
      tab.addEventListener('keydown', (event) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (step) { event.preventDefault(); choose(tabs[(n + step + tabs.length) % tabs.length].dataset.view, true); }
        if (event.key === 'Home') { event.preventDefault(); choose(tabs[0].dataset.view, true); }
        if (event.key === 'End') { event.preventDefault(); choose(tabs[tabs.length - 1].dataset.view, true); }
      });
    });
    choose(location.hash === '#agent' ? 'agent' : 'people');

    fetchText(path).then((text) => {
      const { meta, body } = frontMatter(text);
      const lead = meta.description ? `<p class="lead-doc">${inline(meta.description, '')}</p>` : '';
      // The install command is the page's own (built from REPO), so it is shown where the
      // notes end, after the sections the file has.
      people.innerHTML = lead + renderMarkdown(body, { dropTitle: true, skip: ['Workflow'], base: `${prefix}skills/${piece}/` })
        + `<h2 id="install">Install</h2><p>One command, in the folder of the project that should have the piece. It needs Node.</p><div class="cmd" data-copy-scope><code data-install="${piece}">${escapeHtml(installCommand(piece))}</code><button class="btn small" type="button" data-copy="install">Copy</button><span class="note" role="status" data-copy-note></span></div>`;
      const pre = document.createElement('pre');
      pre.className = 'code agent-text';
      pre.tabIndex = 0;
      pre.setAttribute('aria-label', `${path}, as the agent reads it`);
      pre.textContent = text;
      agent.replaceChildren(pre);
      if (copyAgent) copyAgent.copyText = text;
    }).catch(() => {
      people.innerHTML = failed(path, 'SKILL.md');
      agent.innerHTML = failed(path, 'SKILL.md');
    });
  }

  // The system page.
  const tokensHost = $('[data-tokens]');
  if (tokensHost) {
    const path = 'skills/y2k/assets/tokens.css';
    const faceNames = ['--y2k-sans', '--y2k-serif', '--y2k-round', '--y2k-bubble'];
    const faceSample = {
      '--y2k-sans': ['Inter', 'Text, labels, the words of a page.', 'font-weight:400'],
      '--y2k-serif': ['Instrument Serif, italic', 'Titles, in italic.', 'font-style:italic;font-size:34px'],
      '--y2k-round': ['M PLUS Rounded 1c, 900', 'Big soft words.', 'font-weight:900;font-size:34px'],
      '--y2k-bubble': ['Rubik Bubbles', 'Labels on objects.', 'font-size:30px'],
    };
    const isColour = (value) => /^(#|rgba?\()/.test(value);
    fetchText(path).then((css) => {
      const groups = parseTokens(css);
      const faces = [];
      const html = groups.map((group) => {
        const rows = group.tokens.filter((token) => {
          if (faceNames.includes(token.name)) { faces.push(token); return false; }
          return true;
        }).map((token) => `<li class="token"><span class="chip" style="${isColour(token.value) ? `background:${escapeHtml(token.value)}` : ''}" aria-hidden="true"></span><span class="token-text"><code class="token-name">${escapeHtml(token.name)}</code><span class="token-value">${escapeHtml(token.value)}</span>${token.use ? `<span class="token-use">${escapeHtml(token.use)}</span>` : ''}</span></li>`).join('');
        return rows ? `${group.note ? `<p class="group-note">${escapeHtml(group.note)}</p>` : ''}<ul class="tokens">${rows}</ul>` : '';
      }).join('');
      tokensHost.innerHTML = html;
      const facesHost = $('[data-faces]');
      if (facesHost) {
        facesHost.innerHTML = faces.map((token) => {
          const [name, job, style] = faceSample[token.name] || [token.name, token.use, ''];
          return `<li class="face"><span class="face-sample" style="font-family:${escapeHtml(token.value)};${style}">${escapeHtml(name.split(',')[0])}</span><span class="token-text"><code class="token-name">${escapeHtml(token.name)}</code><span class="token-use">${escapeHtml(job)}</span></span></li>`;
        }).join('');
      }
    }).catch(() => {
      tokensHost.innerHTML = failed(path, 'tokens.css');
      const facesHost = $('[data-faces]');
      if (facesHost) facesHost.innerHTML = failed(path, 'tokens.css');
    });
  }

  const rulesHost = $('[data-rules]');
  if (rulesHost) {
    const path = 'skills/y2k/references/rules.md';
    fetchText(path).then((text) => {
      rulesHost.innerHTML = renderMarkdown(text, { dropTitle: true, base: `${prefix}skills/y2k/references/` });
      // A short way in: the rules are long, so each section is a link.
      const sections = $$('h2', rulesHost);
      if (sections.length > 2) {
        const nav = document.createElement('nav');
        nav.className = 'toc';
        nav.setAttribute('aria-label', 'Rules, by section');
        nav.innerHTML = sections.map((h) => `<a href="#${h.id}">${h.innerHTML}</a>`).join('');
        rulesHost.prepend(nav);
      }
    }).catch(() => { rulesHost.innerHTML = failed(path, 'rules.md'); });
  }

  // The home stage: what drifts there waits while it is out of sight, as the contract asks.
  const stage = $('[data-float-stage]');
  if (stage && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => stage.classList.toggle('is-away', !entry.isIntersecting)).observe(stage);
  }
})(typeof self !== 'undefined' ? self : this);

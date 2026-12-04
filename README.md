# y2k.now

Free Y2K pieces for coding agents. Each piece is an agent skill with a plain HTML, CSS and JS
template; this repository is also the static site that shows every piece running. After
design.how, in my own style: near black, glass, glitter, die-cut stickers, a flip phone, a
cassette. No build, no packages.

Install with one command, in the folder of the project that should have the piece (it needs
Node):

```
npx skills add dimqsh/y2k.now --skill y2k-cd     # one piece
npx skills add dimqsh/y2k.now --skill y2k        # the system: tokens, rules, what to refuse
npx skills add dimqsh/y2k.now                    # everything
```

## Look at it

```
python3 scripts/serve.py          # then open localhost, port 4180
```

The site needs that server: opened from disk (`file://`), its links to a folder show a folder
listing instead of a page. The pieces themselves work from disk.

- `index.html`: home. `pieces/`: a card per piece, running. `pieces/<name>/`: one piece, with a
  People view and an Agent view. `system/`: the tokens, the four faces, the rules.
- `llms.txt`: the same, for an agent that lands on the site.

## What is where

- `skills/y2k/`: the system skill. `skills/y2k-<name>/`: one piece each.
- `site/`: the site's own stylesheet, script and fonts.
- `scripts/verify.sh`: syntax, every piece's check, and the tests. Run it before anything else.

## Adding a piece to the site

A page pastes a piece's `assets/template/<name>.html` between `<!--y2k:<name>:start-->` and
`<!--y2k:<name>:end-->` and loads its `.css` (and `.js`), and `tests/site.test.js` fails when a
pasted copy drifts from the template. Do not edit a paste: change what shows with the site's
own CSS (`site/site.css`), or a piece's own knobs.

`node scripts/sync-pages.mjs` refreshes every paste and every `<!--y2k-assets:start-->` list of
stylesheets and scripts from the templates; run it after a piece changes. A piece a page only
uses by its classes (the home headline wears glitter-text) is named in a
`<!--y2k-uses: name-->` comment so the page still loads its files.

Every page starts with the dot wave as its fixed background (`<div class="site-wave">`, the
piece pasted once, `data-sky` on the body for its palette). A new piece needs its card in
`pieces/index.html` and its page `pieces/<name>/index.html`: copy an existing page, rename, and
run the sync.

By Dinmukhammed Arystambek, https://dimqhs.me. No licence has been chosen yet. The fonts in
`site/fonts/` are under the SIL Open Font License; their licences are next to them.

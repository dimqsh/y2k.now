# Rules

What an agent is checked against when it builds in this style. Each rule is one line an agent
can match:

`y2k-<topic>-<name>` MUST, NEVER or SHOULD, what to do. Because the reason.

Under it, `From:` names where the rule comes from. Quotation marks always hold a source's own
words, exactly. There are four kinds of source, and the `From:` line says which:

- His words: a sentence the owner (Dinmukhammed "Dimash" Arystambek, the kit's author) said,
  which his site notes quote under his name and a date. The `From:` line says "owner" before
  it. A quote without a date is undated in its source. Words in square brackets after a quote
  are a translation.
- The site notes: the prose of `me/DESIGN.md` and `me/AGENTS.md` that describes what was built
  or measured. It is the notes' voice, not his sentence. A quote from those files with no
  "owner" before it is the notes'.
- Measured: a number measured on his page, in the performance audit or after it.
- Contract: a choice of this kit (`AGENTS.md`, `references/perf.md`). It has no measurement
  behind it unless a number is given, and the rule says so.

A rule says no more than its source does. Where the source covers one object, the rule is
scoped to that kind of object. Where a rule goes wider than its source it says so in plain
words, "The kit's own reading:", and what follows that is this kit's and not his or the
notes'. `Correct:` and `Wrong:` lines are this kit's illustrations, not his words. A rule with no source is not written: the list of those is at the end.

Sources, by the short names used below. An agent that has installed this skill cannot read
them, so every quote that matters is written out here.

- `me/DESIGN.md`, `me/AGENTS.md`, `me/public/css/styles.css`: the design notes, the project
  notes and the stylesheet of the owner's resume page (live at https://dimqhs.me): his
  decisions, dated, what was measured in the audit of 2026-12-03, and the page's own numbers.
- `DESIGN.md`, `AGENTS.md`: this kit's brief with his verdicts, and its piece contract.
- `references/perf.md`, `assets/tokens.css`: this skill's performance contract and tokens.
- `ui-taste`: the owner's own UI skill, his defaults for any UI he builds. It bans gradients,
  glow, glassmorphism, backdrop blur and sparkle icons "Unless the user's design explicitly
  uses one of these", and caps type at two families. This style uses all of them on purpose:
  his design is the exception it names.

Topics: light and materials (`y2k-light-`), type (`y2k-type-`), colour (`y2k-colour-`), motion
and performance (`y2k-motion-`), behaviour (`y2k-behaviour-`), anti-slop (`y2k-slop-`). After
the rules come a short Judgement section, which is not rules, and the list of what is not
written.

## Light and materials

`y2k-light-one-source` MUST light an object that is drawn as a box in 3D (a tape, a cassette)
from one light at the upper left: the face toward the light lit, the right side in shade, the
top the lightest. Because he said "смотри тут не очень 3d" [look, this is not very 3D] of his
tapes, whose side the notes describe as "a flat dark flap for a side", and the notes record
that his page fixed it with one light from the upper left. The notes say this of his tapes;
that it holds for every box drawn in 3D is the kit's own reading. The four lights of a beam
are not a second light on the faces: they edge a pill (`y2k-light-four-lights`).

From: `me/DESIGN.md`, Tapes. His sentence, owner 2026-12-04: "смотри тут не очень 3d". The
notes' own description: "a flat dark flap for a side"; the fix, "under one light from the upper
left: the spine lit, the right side in shade", "the top the lightest". Contract: `AGENTS.md`:
"One light, from the upper left." Look for the lit face, the shade and the lightest top in a
screenshot.

Wrong: `box-shadow: 4px -4px ...` on a box (a shadow that falls up and to the right means a light
from below left).

`y2k-light-solid-object` MUST build an object that is drawn as a box in 3D as a closed solid: a
lit front, a shaded side, the lightest top, a bright edge at the seam. NEVER a flat picture
with a flap standing for a side. It does not apply to flat things: his CD, sticker, pill and
glitter text are flat, and on a phone his pile of tapes lies flat. Because he said "не очень
3d" of a tape, and the notes describe that tape's side as a flat flap. The notes describe the
closed solid for his tapes; that every box drawn in 3D should be one is the kit's own reading.

From: `me/DESIGN.md`, Tapes. His sentence, owner 2026-12-04: "смотри тут не очень 3d". The
notes' own description: "a flat dark flap for a side"; then "a closed box", "the spine lit, the
right side in shade", "the top the lightest", "a bright edge at the seam"; "On a phone the pile
is flat, with no faces."

`y2k-light-four-lights` MUST, where the four lights are set on the edges of an element (a
beam, a ring of light), put pink on the left, yellow on top, cyan on the right and violet below,
whatever else the beam does. The glass pill's four edge colours default to the four tokens
(`--y2k-pink`, `--y2k-yellow`, `--y2k-cyan`, `--y2k-violet`). Because that is the order of his
pill's beam.

From: `me/DESIGN.md`, the pills: "pink on the left end, yellow along the top, cyan on the right
end, violet along the bottom". `assets/tokens.css`: "In this order round an object: left, top,
right, bottom." Check the four colours on the four edges.

`y2k-light-glass-recipe` MUST make a glass pill of four parts: a light tint (`--y2k-glass`), a
gloss fading down from the upper edge (`--y2k-gloss`), a bright upper lip (`--y2k-lip`) and a
hairline all round. Because that is the glass of the two pills on his page, built after he asked
for "glassmorphed", then "like his" (the design.how chip on arlan.me).

From: `me/DESIGN.md`, 2026-12-04: "glassmorphed", then "like his"; "Glass: a light tint, a
gloss fading down from the upper edge, a bright upper lip, a hairline all round".

`y2k-light-glass-behind` SHOULD give glass something behind it to frost or to light (a canvas, a
pattern, a wave). Alone, it is plain glass: tint, gloss, lip and hairline, which still passes.
Because on his page "The frost and the beam are light behind the glass", and without a script
the pills are plain glass.

From: `me/DESIGN.md`: "The frost and the beam are light behind the glass, drawn with the
grooves: without JavaScript the pills are plain glass".

`y2k-light-beam` MUST, where a beam runs round glass, run it as the beam of his two pills runs:
the four lights sit still on the edge, the beam lights them one after another, about two at a
time, as a soft glow on the inside of the edge and a bright line in the rim; one lap takes
`--y2k-lap` (2.6s); under reduced motion the beam rests on the lower left. Because he asked for
the beam of the chip on arlan.me ("like his") and his page was built that way; he gave no reason
for the offset below. On his page one pair is offset: the side's tag runs half a lap ahead of
the button. The kit's own reading: neighbouring pills start at different places in the lap
(the lead knob), so that they do not run in step.

From: `me/DESIGN.md`, the pills, the notes' description: "about two at a time, as a soft
glow on the inside of the edge and a bright line in the rim", "A lap takes 2.6 s; the tag's beam
runs half a lap ahead of the button's.", "Still under reduced motion: the beam rests on the
lower left." His words, owner 2026-12-04, as the notes give them in English: "like his".

`y2k-light-plastic-glitter` MUST make glitter plastic of fine flakes sunk in the shell: light
ones, a few deeper pink ones, a rare four-point glint, denser toward the upper left where the
light falls; one still sheet. Colours: `--y2k-shell-1` to `--y2k-shell-3`. His sheet has no
blend mode, no filter and nothing animated: treat a change of that as a new decision. Because
the strength was "chosen by eye at 2x: it reads as sparkle at arm's length, not as noise", and a
first, finer sheet "read as dust".

From: `me/DESIGN.md`, Phone. His words, owner 2026-12-04: "давай добавим текстуру y2k" [let's
add a Y2K texture]. The notes' description: "fine flakes sunk in the shell", "denser toward the
upper left where the light falls", "No blend mode, no filter, nothing animated." He gave no
reason for that last line.

`y2k-light-holo-fill` MUST fill text that is made glitter (his name, his About title) with the
four paler lights (`--y2k-holo-1` to `--y2k-holo-4`) in order, ending on the first so that the
fill can slide without a seam, over a tile of glitter specks, with a pink and cyan split on the
edges. Not every name or big word is glitter: his footer name is plain Instrument Serif italic.
Because the About title "is filled like the glitter name", which he asked for as "gradient too"
and "Y2K maximalism".

From: `me/DESIGN.md`, Fonts, the bullet of 2026-12-03: "The title is filled like the glitter
name: the holographic gradient with the glitter tile, sliding slowly, with a pink and cyan
split"; "gradient too", "Y2K maximalism". `me/AGENTS.md`: "a 96px tile of random specks".
`assets/tokens.css`: "end on the first, so the fill can slide or turn without a seam". The
footer name: `me/public/css/styles.css`, `.footer-name`: "font: italic 400 30px/36px var(--serif);".

`y2k-light-sticker-recipe` MUST make a die-cut star sticker the way his Socials stickers are
made: inked like his drawing, with halftone and a gloss, and a white glyph on top. The kit's
piece adds a white cut border and halftone on one side. Because those are the stickers he has
round his character, which he asked for as "icons with stars, animated, switching with the
pose".

From: `me/DESIGN.md`, Socials, the entry of 2026-12-03: "die-cut stars inked like his drawing,
with halftone and a gloss, a white glyph on each"; owner: "icons with stars, animated,
switching with the pose". What a gel sticker is not: `y2k-slop-gel-jelly`.

`y2k-light-sparkle-few` SHOULD place a four-point sparkle in a few places, each twinkling on its
own beat. NEVER one on every element. Because the notes list among the Y2K maximalism of his
About Me, under his name and the date 2026-12-03, "the owner's chrome sparkle in a few places,
twinkling on their own beat": that line is the notes' wording, not a sentence of his. The NEVER
is the kit's own reading of that and of `ui-taste`, which bans sparkle icons by default.

From: `me/DESIGN.md`, About Me, Y2K maximalism (owner, 2026-12-03), the notes' description: "the
owner's chrome sparkle in a few places, twinkling on their own beat"; and "a rare four-point
glint" in glitter plastic.
`ui-taste`, Banned: "Sparkle or wand icons". The chrome sparkle itself is his picture and is not
in the kit: draw a four-point shape in code.

## Type

`y2k-type-four-faces` MUST use four faces, one job each, named by token: `--y2k-sans` (Inter)
for text, `--y2k-serif` (Instrument Serif, italic) for titles, `--y2k-round` (M PLUS Rounded 1c,
900) for big soft words, `--y2k-bubble` (Rubik Bubbles) for labels on objects. Because those are
the faces of his page. A fifth face is a question for the person you build for, and `ui-taste`'s
default of two families does not apply: his design uses four.

From: `me/DESIGN.md`, Fonts: "Text: Inter", "Instrument Serif italic", "M PLUS Rounded 1c Black
900", "Rubik Bubbles 400"; `DESIGN.md`, Fonts; `assets/tokens.css`. `ui-taste`, Banned: "more than
two type families" (unless the design uses them).

`y2k-type-serif-titles` MUST set the title of a section on a title band in `--y2k-serif`,
italic. The one section title that is not on a band, his About title, is a big soft word in
`--y2k-round` (`y2k-type-big-word`). Because that is how his bands and his footer name are set.

From: `me/DESIGN.md`, Fonts: "Section titles, the glitter name, the footer name, the script
tape: Instrument Serif italic." `me/public/css/styles.css`, `.bar`: "font: italic 400 30px/1
var(--serif);"; `.y2k-title`: "font: 900 84px/1 var(--round);".

`y2k-type-big-word` MUST set a big soft word in `--y2k-round` at 900 with no shadow of its own
and no white background behind it, and spell it as he did ("About Me", not "About ME"). Because
he asked for "bolder, soft corners, Me not ME, no white background" (2026-12-03), picked from a
specimen of five faces. The notes' "no shadow" is said of the lettering. The pink and cyan split
of the glitter fill (`y2k-light-holo-fill`) is a `drop-shadow` filter, and his own About title
(`.y2k-title` in his stylesheet) has both. The kit's own reading: the split is the fill's edge
and not a shadow of the lettering, so the two rules do not clash.

From: `me/DESIGN.md`, Fonts, the bullet that begins with the About title: "About Me" and the
record's side names are set in "M PLUS Rounded 1c Black 900, no shadow", and the owner said
"bolder, soft corners, Me not ME, no white background" (2026-12-03), "picked from a specimen of
M PLUS Rounded 1c, Rubik, Nunito, Fredoka, Baloo 2".

`y2k-type-bubble-labels` MUST use `--y2k-bubble` at 400 for labels on objects (a tape's label,
the logo on a TV or a phone). NEVER as a big title. Because he tried it as the About title and
rejected it.

From: `me/DESIGN.md`, Fonts: "The tape labels, the TV and phone logos: Rubik Bubbles 400.";
"Rejected: Figma Hand (Figma-only licence), Kalam, Bagel Fat One, Rubik Bubbles for the About
title."

`y2k-type-rejected-faces` NEVER use Kalam, Bagel Fat One or Figma Hand. Because he rejected
them: Kalam as "AI slop" (the decisions of 2026-12-02), Figma Hand for its Figma-only licence.
His source gives no reason for Bagel Fat One.

From: `me/DESIGN.md`, Brief, decision 5 of 2026-12-02: "Kalam and the jelly lettering were
rejected" ("AI slop"); Fonts: "Rejected: Figma Hand (Figma-only licence), Kalam, Bagel Fat One".
`DESIGN.md`: "Rejected by the owner on his page, so not here either". Jelly lettering:
`y2k-slop-gel-jelly`.

`y2k-type-no-font-cdn` NEVER load a font from a CDN, and a piece bundles none: it names the
token's stack, and the page that uses it loads the faces itself. Because his page has "No font
CDN" (he gave no reason), `ui-taste` says "not the Google Fonts CDN", and this kit's contract
bars an external URL and a bundled font.

From: `me/DESIGN.md`, Fonts: "Self-hosted in `public/assets/fonts/` (files from Fontsource). No
font CDN."; `ui-taste`: "Self-host it via Fontsource", "not the Google Fonts CDN". Contract:
`AGENTS.md`: "No picture of the owner's, no external URL, no bundled font".

## Colour

`y2k-colour-dark-page` MUST put the page on near black (`--y2k-page`, the column on
`--y2k-paper`, title bands on `--y2k-band`). Because the kit's tokens are made for a dark page:
"The page is near black, so the light has something to show against." A light theme is not
written (see the end).

From: `assets/tokens.css`: "The page is near black, so the light has something to show
against."; `me/DESIGN.md`, Brief: "near-black, thin column borders, a dot grid on the sides" and,
of one reference, "Not taken: its light page, its colours."

`y2k-colour-tokens` MUST write every shared colour as `var(--y2k-<name>, <fallback>)`, the
fallback being the token's own value. NEVER a raw hex that a token already names. Because "a
piece works without this file; with it, a project changes the whole kit in one place".

From: Contract: `AGENTS.md`: "Shared colours come from tokens with a fallback that is the
token's own value"; `assets/tokens.css`: "so a piece works without this file; with it, a project
changes the whole kit in one place."

`y2k-colour-section-weather` SHOULD give each section of a page its own palette, "like a weather
app", carried by the dots of the wave on the sides. On his page the four colours are `--w1` to
`--w4` per `[data-sky="<section id>"]`; in the kit's dot wave they are the block's four knobs,
`--color-1` to `--color-4`, set on the block itself (inline, or a rule that targets it such as
`[data-sky="pieces"] .y2k-dot-wave`), and when a rule on a parent changes what they come to the
page calls `refresh()` on the wave. Because he asked for it, and "On the dark page this
lives in the dots on the sides". He gave no way to choose a palette.

From: `me/DESIGN.md`, decision 4 of 2026-12-02: "Each section its own colours, like a weather
app"; "On the dark page this lives in the dots on the sides"; Tokens: "coloured by four drifting
spots of the section's palette". Without a script: "a still `#242424` grid". The knobs:
`y2k-dot-wave`'s own `SKILL.md`, VARIABLE.

`y2k-colour-own-gradient` SHOULD, in a carousel whose slides each show a different thing (his
Open Source), give every slide its own three colours, taken from what that slide really paints;
neighbouring slides share at most one colour. Elsewhere it is a question, not a rule. Because he
asked for it: "и тут у каждого карточки свои градиенты" [and here each card has its own
gradients].

From: `me/DESIGN.md`, Open Source. His words, owner 2026-12-04: "и тут у каждого карточки свои
градиенты". The notes' description: "taken from what its drawing really paints"; "Neighbours
share at most one colour".

`y2k-colour-state-only` SHOULD use green and red only for pass and fail inside a drawing of a
project. Because that is how his drawings use them, and `ui-taste` says colour means state.

From: `me/DESIGN.md`, Open Source: "green and red only for pass and fail"; `ui-taste`: "Color
means state".

`y2k-colour-focus-ring` MUST show a visible focus on every control, drawn in
`--y2k-focus` (his: a 2px outline, offset 2px). On his page the phone's contacts fill pink
instead and its keys take a white ring, and the kit's flip phone does the same. Because "visible focus" is `ui-taste`'s
rule and the token is the focus ring.

From: `me/public/css/styles.css`: "outline: 2px solid var(--focus);", "outline-offset: 2px;"
(`a:focus-visible`), and for the keys "outline: 2px solid #ffffff;"; `assets/tokens.css`:
"--y2k-focus: #ff9ad5;   /* the focus ring */"; `ui-taste`: "visible focus".

## Motion and performance

Numbers in these rules are of two kinds, and each rule says which. Most were measured on the
owner's page (the 40 %, the 11 ms a second, the 821 paints against 351). Two are this kit's own
choices that nobody measured: the pixel ratio of 2 and 1.5 in `y2k-motion-canvas-ratio` and the
30 frames a second in `y2k-motion-slow-light`. The rules without a number are his words or this
kit's contract, and say so. The audit as a whole,
all its changes together and not any one rule: "At rest the page's thread does 53 to 94 % less
than before and all threads together 38 to 69 % less, with the same pixels." (`me/AGENTS.md`,
Performance, 2026-12-03). This kit's contract says of the four rules on backdrop filters, masks,
filters and `@property`: "All four were measured on the owner's page" (`AGENTS.md`); the numbers
that survive are in `references/perf.md`. The check that can be run is `node scripts/check.mjs
<folder>` in each piece.

`y2k-motion-compositor-only` MUST let a CSS loop change only `translate`, `rotate`, `scale`,
`transform` and `opacity`, except the loops named as repaints (`y2k-motion-name-repaints`).
Because "The compositor does those alone, and the page's thread stays free. Anything else
repaints on every frame."

From: `references/perf.md`; `me/AGENTS.md`, Performance: "What loops forever only moves, turns,
scales or fades a finished picture". Contract and measured in the audit, with no number for this
rule alone.

Correct: `@keyframes y2k-cd-turn { to { rotate: 1turn } }`. Wrong: a loop on
`background-position`.

`y2k-motion-name-repaints` MUST name a loop that has to repaint with the comment
`/* y2k-repaints: <keyframes name>: <why> */`, and keep it small and slow. Because his page has
three of them (`glitter`, `shine`, `gust`) and its test holds that no others exist.

From: `me/AGENTS.md`, Performance: "the three that have to repaint are named there"; Contract:
`references/perf.md`: "Keep such a loop small and slow."

`y2k-motion-filter-on-child` MUST put a filter (a blur, a drop shadow) on a still child of what
moves, and NEVER on the mover. The one exception is the glitter text: a `drop-shadow` on the
element whose own fill slides, in a loop named as a repaint (`y2k-repaints`,
`y2k-motion-name-repaints`). His `.glitter` and `.y2k-title` carry it so, and the kit's
glitter text does the same; there the filter runs only when that loop repaints. Because "A
filter on the moving element is run again on every frame; on its child it is drawn once." That
is why `.cloud` drifts and its `<img>` keeps the filter, why `.aura` turns and its `<i>` keeps
the blur, and why `.bob` bobs and the sticker inside keeps the shadow.

From: `me/AGENTS.md`, Performance; `references/perf.md`: "A filter goes on a still child, not on
what moves: on the mover it runs again on every frame, on the child it is drawn once."
`me/public/css/styles.css`, `.glitter`: "filter: drop-shadow(1px 0 0 rgba(255, 40, 140, 0.75))
drop-shadow(-1px 0 0 rgba(40, 200, 255, 0.75));", with `animation: glitter 1.4s steps(7) infinite;`
on the same element. Measured in the audit, with no number for this rule alone. The exception
is the kit's own reading of what the page does, written into the contract in `AGENTS.md` and
into the glitter text's own `references/perf.md`.

`y2k-motion-no-mask-on-mover` NEVER put a mask on what moves. Bake the fade into the picture
that moves. Because a beam built of two masks that turned "cost about 40 % more compositor and
GPU work in its section".

From: `references/perf.md`: "No mask on what turns: a mask is one more surface for the
compositor on every frame. A beam built of two masks that turned cost about 40 % more compositor
and GPU work in its section."; Contract: `AGENTS.md`: "no mask and no filter on an element that
moves". The 40 % was measured on a beam that turned; the rule is written as the contract has
it.

`y2k-motion-no-property-angle` NEVER animate an angle through `@property`. Turn a finished disc.
Because it repaints on every frame.

From: `references/perf.md`: "No angle animated through `@property`: it repaints on every
frame."

`y2k-motion-no-colour-ease` NEVER ease a colour through a registered property over big
gradients. Because "eased over 0.4 s it repainted three large layers on every frame". One
measurement stands behind it, from 2026-12-04 on the owner's page: a change of colour took 821
paints with the easing and 351 with the colour changed at once, and a mask came off one of those
layers in the same change, so the two were measured together. The numbers do not say how much of
the difference the easing alone made.

From: `references/perf.md`: "eased over 0.4 s it repainted three large layers on every frame";
"One change of the colour took 821 paints with the easing and 351 with the colour changed at
once (2026-12-04; a mask came off one of those layers in the same change, so the two were
measured together)". Contract, and measured as said.

`y2k-motion-no-origin-anim` NEVER animate `transform-origin`: keep the origin and move the pose.
Because "it takes the transform off the compositor".

From: `references/perf.md`.

`y2k-motion-no-opacity-3d` NEVER animate opacity on a `preserve-3d` box while its faces show.
Because "it flattens the box".

From: `references/perf.md`.

`y2k-motion-no-backdrop-in-3d` NEVER put `backdrop-filter` inside a plane that turns in 3D: frost
what is behind the glass where it is drawn. Because "Chrome gives such a plane a surface of its
own" and the filter sees nothing.

From: `references/perf.md`, Glass: "`backdrop-filter` sees nothing from inside a plane that turns
in 3D: Chrome gives such a plane a surface of its own."; Contract: `AGENTS.md`.

`y2k-motion-pause-out-of-sight` MUST stop a script's loop (a canvas, a timer) while its element
is off screen (IntersectionObserver) or its tab is hidden (`visibilitychange`). A CSS loop that is
out of sight SHOULD be paused, not removed (`animation-play-state: paused`): on his page main.js
marks the part `is-away` and the stylesheet pauses it; the kit's CSS-only pieces have no script
and carry `is-paused` for the page to set, and the flip phone sets its own `is-away`. Because "a
removed animation drops its layer, and building the layers again at the border of every section
dropped frames in every scroll".

From: `me/AGENTS.md`, Performance: "Pause, not `animation: none`"; `references/perf.md`: "A
script's loop stops when its element is off screen (IntersectionObserver) and when the tab is
hidden"; Contract: `AGENTS.md`: "Timers are loops too".

`y2k-motion-keep-clock` SHOULD keep a script's clock across a pause. Because "so a scroll back
does not jump".

From: `references/perf.md`: "It keeps its clock across a pause, so a scroll back does not
jump."

`y2k-motion-reduced` MUST stop every loop under `prefers-reduced-motion: reduce`: the
stylesheet's last block names each looping selector, because a rule after it would win; a script
draws one still frame, starts no loop, and listens for the setting to change. Because "Every
looping animation stops under reduced motion", and `.glitter` once kept moving because a rule
came after the block.

From: `me/DESIGN.md`, Motion and the bullet "Every looping animation stops under reduced
motion"; "because a rule after it would win"; Contract: `references/perf.md`, Reduced motion:
"Read `prefers-reduced-motion: reduce` before starting, and listen for a change."

`y2k-motion-canvas-ratio` MUST size a canvas at its CSS size times `Math.min(devicePixelRatio,
2)`, and 1.5 for a canvas that fills a section. Contract: the source gives no reason and no
measurement for the cap.

From: Contract: `references/perf.md`, Canvas: "The backing store is the CSS size times
`Math.min(devicePixelRatio, 2)`, never more."

`y2k-motion-measure-outside-frame` MUST measure layout in a ResizeObserver, never while a frame
is drawn. Because "a box asked for in the middle of a frame makes the browser work out style
there and then (11 ms a second, measured)".

From: `references/perf.md`, Canvas.

`y2k-motion-one-canvas` SHOULD draw into the canvas that is on the page. A picture that does not
change may be painted once on a second canvas and reused. Because "A second canvas drawn into
the first on every frame costs the GPU thread a texture upload each time". Contract: no number.

From: `references/perf.md`, Canvas: "A second canvas drawn into the first on every frame costs
the GPU thread a texture upload each time".

`y2k-motion-blur-in-canvas` MUST draw a blur over a live canvas inside the canvas
(`ctx.filter`), with the CSS `filter` only as the fallback for a browser without it. Contract: a
change of the audit of 2026-12-03, for which the sources give no number of its own.

From: `me/AGENTS.md`, Performance: "A blur over a live canvas is drawn inside the canvas"
(`ctx.filter`, class `is-baked`); `references/perf.md`, Canvas.

`y2k-motion-slow-light` SHOULD draw a slow light at 30 frames a second. Because the contract
calls it "plenty"; it was not measured, and the glass pill's beam runs at that rate.

From: Contract: `references/perf.md`, Canvas: "30 frames a second is plenty for a slow light."

`y2k-motion-dispose` MUST return `destroy()` from `mount()`: stop the loop, cancel the frame,
disconnect every observer, remove every listener, drop a WebGL context. A second `mount()` on the
same element MUST NOT leave two loops. Contract: the sources give no measurement for it.

From: Contract: `references/perf.md`, Dispose: "A second `mount()` on the same element must never
leave two loops running."; `AGENTS.md`, the piece contract.

`y2k-motion-never-still` SHOULD give an object that stands in view (not text, not a control) a
motion of its own. Check: with motion not reduced, two screenshots of the idle object three
seconds apart differ. Because he said "too static" of the phone and of the TV: the phone runs
down its contacts by itself, buzzes now and then, and a gleam runs over it; the TV surfs
channels when nothing is in. The notes also say of the phone's browsing: "A touch, a hover or
focus stops the browsing for a few seconds."; that is said of that browsing only. The kit's own
reading: the same holds for any standing object, and a motion that ends a few seconds after a
touch, a hover or focus is a choice you may make, not his rule. At rest, for people who ask:
`y2k-motion-reduced`.

From: `me/DESIGN.md`, two entries without a date, the notes' lines "The phone is never still"
and "The TV is never still"; each carries his words, owner: "too static". The notes' description
of the phone's browsing: "A touch, a hover or focus stops the browsing for a few seconds."
`DESIGN.md`: "too static".

`y2k-motion-same-pixels` MUST NOT change how a thing looks when changing how it is drawn.
Because the audit's order was "optimise, change nothing".

From: `me/DESIGN.md`, Tokens, the bullet on the audit: "The performance audit of 2026-12-03
changed how these are drawn, not how they look", owner: "optimise, change nothing".

`y2k-motion-measure-fairly` MUST, when giving a number for a performance change on a Mac,
measure with a busy loop running beside the measurement, on mains power. Because "Without the
loop macOS slows the clock for a light page: the same tasks take 2 to 4 times longer and the
lighter build looks no better than the heavy one." Below 20 % battery "Chrome draws 30 frames a
second instead of 60".

From: `me/AGENTS.md`, Performance, Measuring on a Mac.

## Behaviour

`y2k-behaviour-control-works` MUST give a control a job. NEVER draw a button, a key or a dot
that does nothing; a brand name, a slot or a lamp is a drawing and is `aria-hidden`. Because "A
control exists only if it works": the Figma's "Edit profile" became "Contact me", and the two
carousel dots were dropped.

From: `me/DESIGN.md`, Project-specific rules: "A control exists only if it works."; "brand names,
slots, LEDs and the earpiece are drawings". `DESIGN.md`. Contract: `AGENTS.md`: what only
decorates is `aria-hidden`.

`y2k-behaviour-real-links` MUST make a contact, a tape or any way to somewhere a real `<a
href>` and an action a `<button>`. Because then they work without a script and from the
keyboard.

From: `me/DESIGN.md`: "The phone's contacts and the tapes are real links, so both work without
JavaScript and from the keyboard."; Contract: `AGENTS.md`.

`y2k-behaviour-works-without-script` MUST keep content as content when the script does not run.
On his page: the pills are plain glass, the wave is a still grid, both sides of the record stand
one under the other, the contacts and the tapes are real links. In the kit's flip phone the
phone is open (his phone is open under reduced motion). Because the script only adds light.

From: `me/DESIGN.md`: "without JavaScript the pills are plain glass", "without JavaScript a
still `#242424` grid", "without JavaScript both sides stand one under the other"; Brief: "the
phone is open" (said of reduced motion). Contract: `AGENTS.md`: "Content stays content without
the script".

`y2k-behaviour-label-not-control` MUST give a label that is drawn as a pill no pointer and no
hover. Because on his page the side's name is "a label, not a control".

From: `me/DESIGN.md`, 2026-12-04: "The tag is a label, not a control: no pointer, no hover."

`y2k-behaviour-soon` MUST show a network or contact that has no link yet as "soon", in plain text,
not as a dead link. Because that is how his phone does it. The kit's contract also bars a dead
link in a sample.

From: `me/DESIGN.md`, Project-specific rules: "A network without a link yet stays on the phone
as" "soon", "not a dead link". Contract: `AGENTS.md`: "The fragment's sample words and links are
for a stranger", with no dead link.

`y2k-behaviour-reduced-still-works` MUST keep an object working when motion is reduced: a tap
still flips, opens, picks or changes the pose, without the motion. Because his page does it and
the contract asks for it; neither gives a further reason.

From: `me/DESIGN.md`: "a tap still changes the pose, without the glitch"; Contract:
`references/perf.md`, Reduced motion: "A still piece must still work: a tap still flips, opens or
picks, without the motion."

`y2k-behaviour-scroll-wins` NEVER call `preventDefault` on a pointer event that a piece only
decorates. Because "a finger moving across it must still scroll the page".

From: Contract: `references/perf.md`, Pointer.

`y2k-behaviour-no-third-party` NEVER load a third-party script or embed. Because his page has
none (he gave no reason).

From: `me/DESIGN.md`, Project-specific rules: "No third-party scripts or embeds."

`y2k-behaviour-draw-in-code` MUST draw a piece's pictures in code (CSS, SVG, canvas) and ship
none of the kit author's generated or personal pictures. Because it is not decided which of them
may be public.

From: `DESIGN.md`, Decided: "A piece ships no picture of his."; `AGENTS.md`, Not decided yet.

`y2k-behaviour-true-copy` MUST state in copy only facts the person you build for gave or
published, and invent no title and no number. Because that is the rule of his own bio: "Bio copy
states only facts the owner has published (LinkedIn, GitHub, his Figma) or told us." Said of his
bio; for another person it is this kit's reading.

From: `me/DESIGN.md`, Project-specific rules: "No invented titles or numbers."; `me/AGENTS.md`,
Gotchas: "Do not add facts he has not confirmed."

`y2k-behaviour-no-sideways-scroll` NEVER let a page scroll sideways at 390px wide. Because
`ui-taste`, his UI skill, says "no horizontal scroll anywhere" on mobile.

From: `ui-taste`, Taste rules: "Mobile 390px: no horizontal scroll anywhere".

`y2k-behaviour-real-states` MUST give what loads, lists or sends its real empty, loading and
error states: empty is one line and one action, loading a skeleton shaped like the content, an
error says what happened and offers a retry with the input kept. Because `ui-taste` asks for
them.

From: `ui-taste`, Taste rules: "Real states for everything: empty (one line plus one action),
loading (skeleton shaped like the content), error (what happened plus retry, input kept)".

## Anti-slop

`y2k-slop-gel-jelly` NEVER use gel stickers, jelly lettering or Kalam. Because he called them
"AI slop": Kalam and the jelly lettering in the decisions of 2026-12-02, the gel stickers on
2026-12-03.

From: `me/DESIGN.md`, Brief, decision 5 of 2026-12-02: "Kalam and the jelly lettering were
rejected" ("AI slop"); About facts, owner 2026-12-03: "the gel stickers were" "AI slop". What he
chose on 2026-12-03 was the record's tracklist; nothing more is claimed about a replacement.

`y2k-slop-object-not-card` NEVER show a set of contacts or links as a row of cards. Make an
object (his: the pink flip phone). It does not cover a catalogue: his Open Source section is a
carousel of cards. Check: in the block, the links are not sibling boxes that each have their own
border and fill. Because Socials must be "a creative thing, not cards standing there".

From: `me/DESIGN.md`, Brief, decision 6 of 2026-12-02: "Socials must be" "a creative thing, not
cards standing there", "the pink flip phone".

`y2k-slop-galaxy-blur` MUST blur a galaxy of dots strongly into a glow (his: 16px), with sharp
twinkling stars over it and behind the content. It is about the galaxy only: his dot wave is
"small and dim in the troughs" and the still grid is `#242424`, not blurred. Because "plain dots
don't make a galaxy, blur it strongly".

From: `me/DESIGN.md`, Open Source. His words, owner (undated, in the entry of 2026-12-03): "plain
dots don't make a galaxy, blur it strongly". The notes' description: "blurred 16px into glow";
"sharp twinkling stars"; Tokens: "small and dim in the troughs". The blur is drawn inside the canvas: `y2k-motion-blur-in-canvas`.

`y2k-slop-no-emoji-icons` NEVER use an emoji as an icon: draw the glyph in code. Because
`ui-taste` bans "Emoji as icons" unless the design uses them, and his designs draw their own
glyphs.

From: `ui-taste`, Banned: "Emoji as icons."; `me/DESIGN.md`: the stickers carry drawn glyphs
("a white glyph on each").

## Judgement

Not rules: nothing here can be checked on a screen or in a file, and no sentence of his draws
the line. Use them to decide, and say what you decided.

- Material or slop. That slop is decoration without an object is the sum of this file, not a
  quote of his. `ui-taste` bans gradients as decoration, gradient text, glow, glassmorphism and
  backdrop blur "Unless the user's design explicitly uses one of these", and his design uses
  them on purpose. The effects on his page, each on a thing: the holographic fill (the glitter
  name, the About title); glass and its beam (two pills); glitter plastic (the phone's shell);
  the die-cut star stickers; the chrome sparkle; the dot wave; the record's grooves with a
  rainbow sheen turning round it "like light on vinyl" (where "Only the grooves catch the
  light"); a Ben-Day comic panel with sunburst rays behind the character; and the glows below.
  Before you add a gradient, a glow, glass or a sparkle, name the thing it belongs to among
  these. If you cannot, ask or leave it out.
- Glows. His page has these, and in each the colour belongs to the thing: the screen's light on
  the wall behind the TV ("lighting tv эффект", the playing picture a few pixels big and blurred
  wide, blue while idle); the galaxy behind the Open Source slides (each slide's own three
  colours, blurred, `y2k-slop-galaxy-blur`); "a rainbow aura turning behind him like the shine of
  a CD"; "a soft glow of the pose's own background colour". Ask of a new glow what gives the
  light and whether the colour is that thing's.

## Not written yet: no source

The owner has not said, and nothing was measured, so no rule is written:

- Spacing and radius scales. Only the gutter (76px on a desktop, 16px on a phone), the 912px
  column and the dot pitch (16px) are his numbers; they are in `SKILL.md` as the page shell.
- Type sizes and weights for text and the body line height. Only the sizes inside pieces (the
  name 36px, the big word 84px) are his numbers, and they live in those pieces.
- How to choose the palette of a new section. He asked for "Each section its own colours" and
  never said how to pick them.
- Form controls in this style (button, field, switch, tabs, dialog). Decided as a later question
  (`DESIGN.md`, Decided).
- Contrast numbers, minimum touch size, and a light theme. He has only a dark page.
- Sound. Nothing in his page or his words.
- An icon set. His page draws its own glyphs; he said nothing about icons in general.
- The voice of copy beyond the rule of no invented facts: the page is English only, and no style of voice
  was given.
- A rule that every glow has a source, or that every effect is a named material: only his page's
  list exists (see Judgement), not his sentence.
- A replacement for what he rejected. "plain, bold, specific" is this kit's old summary, not
  his; his notes say only what he rejected.
- Why four faces, why the beam of a neighbouring pill starts half a lap apart, why 30 frames a
  second and why the pixel ratio caps at 2: the sources give the choice and no reason.
- Rules for the record, the tape shelf, the TV and the comic panel: they are not pieces of v0,
  so their rules stay in his design notes.

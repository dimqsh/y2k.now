---
name: y2k-flip-phone
description: Builds a pink flip phone in glitter plastic whose screen is a list of contacts. The lid opens as it scrolls into view, the number keys pick a contact, the green key follows the link, and now and then it buzzes and rings. Use when someone asks for a flip phone, a Y2K contact list or "Socials" section, a phone as a links menu, or a retro handset with working keys.
---

# Flip phone

A pink flip phone that is also a menu of links. Real links on a small blue screen, keys that
work, a lid that opens by itself. One block, one stylesheet, one small script.

## What to build

A phone 236px wide at `--size: 1` (every length below is that size times `--size`): a lid 300px tall, a hinge 16px tall that overlaps both by 2px, and a base
300px tall, each lit from the upper left. The shell is a 135 degree gradient `#ffb3d9`,
`#ff6fb6` at 30%, `#e93f92` at 62%, `#ff8cc6`, with an inner 2px highlight on top and a
darker 2px lip at the bottom. The lid has corners of 38px above and 12px below, the base 12px
above and 42px below. Over the gradient lies glitter: fine flakes, a few deeper pink ones and
a rare four-point glint, denser toward the upper left. It is drawn as an SVG in a data URI,
not a picture file. The screen, keys and hinge stay clean.

Inside the lid: a 46 by 6px earpiece, then the screen, a 6px near-black frame (`#1b1420`) with
a 12px radius around a vertical blue gradient `#0b1f3a` to `#17417a`. On it, top down: a status
row (four rising signal bars, a short label, a battery, 9px letter-spaced), the title
"Contacts" in Instrument Serif italic 17px with a hairline under it, then one row per contact
(a 12px mark, the name in 12px semibold, the handle on the right in 10px at 70% opacity), a
one-line note, and two soft-key labels "Call" and "Close". The picked row is filled with the
pink `#ff4fa3` and its text goes near black. A contact with no link yet is a row at 55%
opacity.

The base: a green call key (`#2ecc71`), a round silver d-pad 88px across with up, OK and down,
a red end key (`#ff3b5c`), all three on one row (the handsets on the call and end keys are
drawn for this kit: a thick circular arc with a rounded block at each end for the ear piece and
the mouth piece, tilted on the green key and lying face down on the red one, `currentColor`), then the number keys in a 3 by 2 grid,
silver with blue digits and a tiny label (1 IG, 2 TT, 3 X, 4 IN, 5 GH, 6 @), and a dot for
the microphone. The outside of the lid is the same shell with a small black screen showing
a name in Rubik Bubbles and "tap to open", and a camera ring.

Behaviour: the phone starts shut (the lid turned back 178 degrees, drawn over the keys) and
flips open once when 40% of it is in view, over 0.9s with a small overshoot. Tapping a
contact follows its link. A number key picks the contact in the same position. The up and
down keys move the pick, wrapping round. The green key and OK follow the picked link; if it is
a "soon" row the note says "<name>: no number yet". The red key shuts the lid, and a tap on
the shut lid opens it. Left alone for 6 seconds it runs down the list every 2.2s, the matching
number key lit pink for a moment, and every 9 to 16 seconds it buzzes in place (0.8s) while
three pink rings go out behind it. A gleam of light slides over the shell every 7s.

## Workflow

1. Copy `assets/template/` into the project, for example to `components/y2k-flip-phone/`.
2. Read FIXED before changing anything.
3. Load `flip-phone.css` and `flip-phone.js`, and paste `flip-phone.html` where the phone goes.
   Put the phone in a place that has room for its rings and no `overflow: hidden`.
4. Replace the sample contacts: one `<li>` per contact, and one number key per contact in the
   same order. A contact with no link yet is a `<span class="y2k-flip-phone__entry is-soon">`.
5. Change only VARIABLE. Colours come from the kit's tokens if `tokens.css` is loaded, and
   from the same values if it is not.
6. Read `references/perf.md`.
7. Check the copied folder with the script in this skill's folder:
   `node <this skill's folder>/scripts/check.mjs components/y2k-flip-phone`. Fix every line it
   prints, and run it again until it prints `ok`.

The script mounts every `[data-y2k="flip-phone"]` on load. To mount one yourself:
`window.y2k.flipPhone.mount(el, { wake: 'open' })` returns `{ destroy(), open(), close(), select(i) }`
(`mount` always returns that object, even for an element with nothing to mount, and then every
method does nothing). Every option and method is listed under VARIABLE.

- Mounting an element that is already mounted replaces the first instance: one of everything
  is left, and an old handle does nothing: `destroy()`, `open()`, `close()` and `select()` on it
  leave the new phone alone.
- `destroy()` puts the phone back as it was without the script: open, links working, the
  note empty, no row picked, no key lit.
- The script loaded a second time does nothing (the first copy keeps its phones).

To make the phone smaller or larger, set `--size` on it (`style="--size: 0.5"`, or a rule
such as `.card .y2k-flip-phone { --size: 0.5 }`). Do not scale it from outside with
`scale` or `transform`: that leaves its layout box at 236 by 612px, blurs the text and
needs the page to guess the rings' room.

## FIXED

- The phone is open in the markup, and without the script it stays open with its links
  working. The script adds `is-wired`, and only then do the keys show: a key that cannot work
  stays hidden.
- The lid has `z-index: 1`, so a shut lid lies over the keys. Only the face turned to you takes
  taps and focus: the script sets `inert` on the lid's outside while open and on the screen and
  base while shut.
- Nothing that turns or moves wears a mask or a filter. The gleam is a band that slides by
  `translate` inside a clipped shell. The rings only scale and fade.
- The pick's colour changes at once, never eased.
- All state lives in one mount, so two phones on a page share nothing.
- The stylesheet sets `box-sizing: border-box` on the block and every part, so each number
  above holds on a page with no reset (measured on a bare page: 236 by 612, lid and base 300,
  screen 208 by 250).
- The glitter lies under the screen, the keys and the hinge, never over them.
- The phone holds its own box against a page's globals: a list's margin, padding and
  `list-style`, a link's colour and underline, a button's font, padding, border, background and
  radius, any `line-height`, `letter-spacing` or `text-transform` on text, and `max-width`,
  `height` and `display` on an `svg`. Its parts take their text from the block, not from the
  page. Keep that when you edit the stylesheet: a new part gets its own font, spacing and
  colour, and a new rule is no heavier than the one it sits next to.
- The handsets are two paths in `flip-phone.html`, one fill each, in a 24-unit box: keep them
  (they are this kit's own drawing) or replace them with art you have the right to use.
- A strict policy: the glitter is a data URI, so `img-src` must allow `data:` or the flakes are
  dropped and the shell stays plain (the phone still works). The script sets no inline style
  attribute and no `innerHTML`, so `style-src 'self'` and Trusted Types need nothing more.

## VARIABLE

| Name | Default | What it changes |
|-|-|-|
| `--shell-1`, `--shell-2`, `--shell-3` | `var(--y2k-shell-1/2/3)`: `#ffb3d9`, `#ff6fb6`, `#e93f92` | The shell's light, body and shade. |
| `--screen-1`, `--screen-2` | `var(--y2k-screen-1/2)`: `#0b1f3a`, `#17417a` | The screen's top and bottom. |
| `--pick` | `var(--y2k-pink, #ff4fa3)` | The picked row. |
| `--size` | `1` | The size, a plain number: `1` is 236 by 612px, `0.42` is 99 by 257px, `1.5` is 354 by 918px. The phone takes that much room in the layout; text stays a real (sharp) font size; the rings, the shadows and the 3D lid (its perspective too) keep their proportion. Set it on the element: a value on a parent does not reach it. |
| `--flakes` | a drawn SVG tile | The glitter. `none` gives a plain shell. |
| `mount(el, options)` | `window.y2k.flipPhone.mount` | Mounts one phone and returns the handle below. `options` is an object whose keys are the three `data-` options below (`wake`, `browse`, `buzz`) and win over the attributes. |
| `options.wake` | `view` | The same as `data-wake`. |
| `options.browse` | `2200` | The same as `data-browse`. |
| `options.buzz` | `9000` | The same as `data-buzz`. |
| the handle's `open()`, `close()` | | Opens or shuts the lid, as the keys do. |
| the handle's `select(i)` | | Picks the contact at position `i` (0 is the first); it wraps round. |
| the handle's `destroy()` | | Puts the phone back as it was without the script and removes every listener and observer. After a remount, an old handle's methods do nothing. |
| `data-wake` | `view` | `view`: shut until seen, then opens once. `open`: open from the start. |
| `data-browse` | `2200` | Milliseconds between steps of the run down the list. `0` turns it off. |
| `data-buzz` | `9000` | Least milliseconds between buzzes (up to 7000 more at random). `0` turns it off. |
| the contacts | six samples | Names, marks, handles and links: all sample data, change every one. |

A knob set in a stylesheet works when that rule comes after `flip-phone.css` or is more specific than `.y2k-flip-phone` (for example `.page .y2k-flip-phone`): the piece declares its defaults on its own class.

## Accessibility

The block is a group labelled "Contacts". Each contact is a real `<a href>` (a "soon" one is
plain text), so a screen reader hears the name and the handle, and a keyboard reaches every
link and every key in the order of the page. Every key is a `<button>` with a name that says
what it does ("1: Instagram", "Next contact"). A key that has the focus shows it: the picked
row turns pink and a key gets a white 2px ring. The note under the list is a live region, so
"Calling Instagram..." is read out. The status bar, the signal and the soft-key labels only
decorate and are `aria-hidden`. When the phone is shut, the hidden screen and keys leave the
tab order and focus moves to the lid, and back again when it opens.

Under `prefers-reduced-motion: reduce` the phone is open from the start and nothing moves by
itself: no gleam, no run down the list, no buzz, no rings, and the lid turns at once. A tap
still shuts and opens it and a key still picks. If the setting changes while the page is open,
the timers stop or start at once. In a hidden tab, and while the phone is off screen, no timer
is armed or re-armed.

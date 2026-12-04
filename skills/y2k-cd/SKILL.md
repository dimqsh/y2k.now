---
name: y2k-cd
description: Builds a small compact disc that turns, with a real hole, the clear ring of a hub and a rainbow going round it like light on a CD, in plain CSS with no script. Use when someone asks for a spinning CD or disc, a Y2K music mark, a holographic disc icon next to a title, or a tiny "now playing" sign.
---

# CD

A tiny disc that turns next to a word: the mark of a side, a track or anything that plays.
One element, one stylesheet, no script.

## What to build

A circle 18px across. From the middle out it is a hole 22% of the radius wide in the colour
of whatever lies behind it, then the clear plastic of the hub as a white ring at 75%
opacity out to half the radius, each with an edge one pixel wide, then the data side: a
conic rainbow of four pale
colours, pink `#ff9ad5`, yellow `#fff3a6`, cyan `#9ff0ff` and violet `#d4b3ff`, ending on
the pink it began with so that no seam shows. The stops are shares of the radius, so the
disc keeps its proportions at any size.

The whole disc turns once in 5 seconds, at a steady speed, for ever. The rainbow turns with
it, which is what light on a real disc seems to do as the disc moves.

It sits on the line of text beside it, a little below the middle of the letters, as an
inline block that never shrinks in a flex row.

## Workflow

1. Copy `assets/template/` into the project, for example to `components/y2k-cd/`: `cd.css`
   and `cd.html`.
2. Read FIXED before changing anything: it is what makes this a disc and keeps it cheap.
3. Load `cd.css`, and paste the element from `cd.html` where the disc goes: before a title,
   in a button, in a list row.
4. Change only the values under VARIABLE, as custom properties on the element itself (inline,
   or in a rule that targets it): the disc declares them, so a value on a parent does not
   reach it. A knob set in a stylesheet works when that rule comes after `cd.css` or is more
   specific than `.y2k-cd` (for example `.page .y2k-cd`): the piece declares its defaults on
   its own class.
5. If the page has the kit's tokens (`tokens.css` of the `y2k` skill), the disc takes its
   four colours and the hole's colour from them. Without the tokens it uses the same values.
6. Read `references/perf.md` before adding any other motion to it.
7. Check the copied folder with the script in this skill's folder:
   `node <this skill's folder>/scripts/check.mjs components/y2k-cd`. Fix every line it
   prints, and run it again until it prints `ok`.

## FIXED

- One element holds the finished disc as two gradients; the element turns as a whole with
  `rotate`. Do not animate the gradient's angle: that repaints on every frame.
- The rainbow ends on the colour it starts with.
- The hole and the hub are shares of the radius, never pixels.
- The loop stops under `prefers-reduced-motion`, and `is-paused` holds it where it is
  rather than removing the animation.
- No shadow and no filter on the disc: it moves.

## VARIABLE

| Name | Default | What it changes |
|-|-|-|
| `--size` | `18px` | The disc's diameter. |
| `--lap` | `5s` | The time of one turn. |
| `--hole` | `var(--y2k-paper, #0e0e0e)` | The colour seen through the hole: set it to what is behind the disc. |
| `--y2k-holo-1` to `--y2k-holo-4` | `#ff9ad5`, `#fff3a6`, `#9ff0ff`, `#d4b3ff` | The four colours of the rainbow (kit tokens). |
| class `is-paused` | off | Holds the disc still without losing its place. |

## Accessibility

The disc is decoration: it carries `aria-hidden="true"` and takes no focus. The words beside
it say what it marks. Under reduced motion it stands still.

# Design system: S.Code.S

An original identity. Nothing here is derived from measurements of the reference.

## Idea

A drum machine and its cartridge shelf. The skin in `src/app/retro.css` is what carries it: three stripes across the header, keys that press down, pads that light up, and panels with a hard edge.

- A **course** is a cartridge: a panel in one of the stripe colours.
- A **lesson** is a pad or step: it is passed or it is not.
- Keys you can push look like keys (a shadow underneath that goes away when pressed).

The metaphor is carried by colour and simple shapes. There are no mascots, scenes or characters, and labels use plain words: "Lesson 3", never "Pad 3".

Not built: the cable that links modules in an earlier version of this idea. Paths are a plain list.

## Colour

The tokens are in `src/app/globals.css`. Each one has a light and a dark value; the page follows the system setting unless the reader picks a theme.

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#EFE4CC` | `#1C1613` | Page |
| `panel` | `#FBF5E6` | `#2A211C` | Raised surfaces |
| `ink` | `#2A1F18` | `#F6E8CC` | Text |
| `ink-muted` | `#5E4C3D` | `#C4AE8D` | Secondary text |
| `line` | `#7D6750` | `#8F7A62` | Control borders |
| `accent` | `#9C3A10` | `#F5AD3D` | Actions, links, focus |
| `on-accent` | `#FFF6E5` | `#24170A` | Text on accent |
| `pass` | `#2C6A1E` | `#8FD07A` | Passed |
| `fail` | `#A8321F` | `#FF9C87` | Failed |

Stripe colours in `src/app/retro.css`, the same in both themes: red `#E0603F`, orange `#EE8F2F`, yellow `#F3C03F`, teal `#4AA49A`. They colour the header stripe, the pads and the course panels. Keys get a darker edge: `line` mixed 80% with black.

Colour never carries status on its own: passed and failed always come with an icon or words.

## Type

- **Bricolage Grotesque** for headings (condensed and heavy in the skin), **Atkinson Hyperlegible Next** for reading, **Commit Mono** for code. They are bundled from the `@fontsource` packages, so nothing is loaded from another site.
- Scale in rem: 0.875, 1, 1.125, 1.375, 1.75, 2.25, 3. Body line height 1.6; lesson text at most 68 characters wide.

## Shape and space

- Panels have a 10 px radius (`--radius-panel`), a 1 px `line` border, and no shadow. The skin adds a 3 px edge on the pad demo and a hard shadow under keys.
- Breakpoints at 640, 960 and 1280 px. The workspace is tabbed below 960 px. On a phone the header names its icons under them.

## Motion

- Control colours change in 100 ms, ease-out.
- With `prefers-reduced-motion`, transitions are switched off (`globals.css`).
- Not built: the panel animation and the lesson-pass cable described in earlier drafts.

## Accessibility

- Text contrast at least 4.5:1; borders and icons that carry meaning at least 3:1. Checked for each token in both themes in the row 5 review.
- Focus is a visible outline on every control, tested by walking the tab order.
- Status always has an icon and text as well as colour.
- Touch targets are at least 44 px for buttons and header icons. Exception: inline links inside course cards are about 22 px tall. They are inline text, and changing them would change the look, so they are left as they are for now.
- In the editor, Tab indents; Escape then Tab leaves. This is stated beside the editor.

## Voice

Plain, specific, calm. A failed check says what happened and what to look at. No "Oops", no guilt over broken streaks, no countdowns.

# Design system: Patchbay

An original identity. Nothing here is derived from measurements of the reference.

## Idea

A modular synthesiser: small units do one job each, and you make something by connecting them. That is also how programs work.

- A **course** is a module: a panel with a name plate.
- A **lesson** is a jack: an empty ring, filled when passed.
- A **path** is a cable linking modules.
- A **streak** is a row of step-sequencer pads, one per day.

The metaphor is carried by layout and simple line graphics. There are no mascots, scenes or characters, and labels use plain words: "Lesson 3", never "Jack 3".

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#E9ECEA` | `#171B1A` | Page |
| `panel` | `#F8FAF9` | `#212726` | Raised surfaces |
| `ink` | `#1B2321` | `#EDF1EF` | Text |
| `ink-muted` | `#51605B` | `#A3B1AC` | Secondary text |
| `line` | `#7C8984` | `#6F7F79` | Control borders |
| `accent` | `#0B6B57` | `#5FD0B1` | Actions, links, focus |
| `on-accent` | `#FFFFFF` | `#0E1F1A` | Text on accent |
| `pass` | `#2C6A1E` | `#8FD07A` | Passed |
| `fail` | `#A8321F` | `#FF9C87` | Failed |

Cable colours identify paths and are always paired with a text label: `#C2502E`, `#3B62B5`, `#8A4A9E`, `#94690A` in the light theme; `#E88A6A`, `#8FAEF0`, `#CF9BE0`, `#D9AE4E` in the dark theme.

## Type

- **Bricolage Grotesque** for headings, **Atkinson Hyperlegible Next** for reading, **Commit Mono** for code. All are open-licensed and will be self-hosted; confirm each licence file when adding it.
- Scale in rem: 0.875, 1, 1.125, 1.375, 1.75, 2.25, 3. Body line height 1.6; lesson text at most 68 characters wide.

## Shape and space

- 4 px base: 4, 8, 12, 16, 24, 32, 48, 72.
- Panels have 4 px corners, a 1 px `line` border and no shadow. Jacks are circles. Only overlays cast a shadow.
- Breakpoints at 640, 960 and 1280 px. The workspace is tabbed below 960 px.

## Motion

- 120 ms for controls, 220 ms for panels, ease-out.
- One signature moment: passing a lesson fills its jack and draws the cable to the next, 400 ms.
- With reduced motion, states change instantly.

## Accessibility

- Text contrast at least 4.5:1; borders and icons that carry meaning at least 3:1.
- Focus is a 2 px `accent` outline with a 2 px gap.
- Status always has an icon and text as well as colour.
- Touch targets are at least 44 px.
- In the editor, Tab indents; Escape then Tab leaves. This is stated beside the editor.

## Voice

Plain, specific, calm. A failed check says what happened and what to look at. No "Oops", no guilt over broken streaks, no countdowns.

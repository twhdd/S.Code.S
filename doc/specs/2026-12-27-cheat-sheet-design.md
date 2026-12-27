# Design: course cheat sheet

Date: 2026-12-27. Status: built under the owner's autonomous brief; choices below are not yet confirmed.

## What

One page per course that has a sheet: `/courses/<course>/cheatsheet/` (R13: searchable and printable).
It is linked from the course page and from every lesson and project.

## Choices

- The sheet is one Markdown file, `content/courses/<course>/cheatsheet.md`. Each `## ` heading is a section.
- Search shows the sections whose heading or text holds the words typed.
- Print uses the browser's print. Header, search box and buttons are left off the paper.
- A separate page, not the side panel in `UI_COMPONENT_INVENTORY.md`: it is far less to build, and the
  link opens in a new tab so the lesson stays open.
- It covers only what the lessons teach.

## Approaches

| Approach | Trade-off |
|---|---|
| **Separate page** (picked) | Small; the learner switches tabs. |
| Panel beside the editor | Always in view; needs open and closed states and a phone layout. |

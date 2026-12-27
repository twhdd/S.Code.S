# Design: the HTML and CSS course (M8)

Date: 2026-12-28. Status: built under the owner's autonomous brief; choices below are not yet confirmed.

## What

24 lessons in six chapters, two projects, eight challenges and a cheat sheet, in
`content/courses/html-and-css/`. Web lessons show a tab for each file and a page preview.

| # | Lesson | New idea | Checks prove | Likely mistakes |
|---|---|---|---|---|
| 1 | Start a page | elements, `html lang`, `title`, `h1`, `p` | language, title, heading, paragraph | no `lang`; title left empty; text outside `p` |
| 2 | Headings in order | `h2`, `h3` | levels and order of headings | skipped level; wrong level |
| 3 | Make lists | `ul`, `ol`, `li` | list kind and items | wrong list kind; items not in `li` |
| 4 | Link to places | `a`, `href`, `mailto:` | addresses and link words | missing `mailto:`; vague link words |
| 5 | Describe your images | `img`, `alt`, empty `alt` | both `alt` values | no `alt`; text on a decoration |
| 6 | Stress what matters | `strong`, `em`, `br` | the words marked | wrong element; wrong words |
| 7 | Name the regions | `header`, `nav`, `main`, `footer` | what sits in each region | content left outside; two `main` |
| 8 | Group with sections | `section`, `article` | groups, each with a heading | heading outside its group |
| 9 | Build a table | `table`, `caption`, `tr`, `th`, `td`, `scope` | caption, headers, rows | `td` for a header; no `scope` |
| 10 | Label your inputs | `form`, `label`, `input`, `for`, `id`, `name` | each label matches its input | unmatched `for`; no `name` |
| 11 | Ask for the right thing | `type`, `required` | types and required fields | `type="text"`; no `required` |
| 12 | Offer choices and send | `fieldset`, `legend`, radio, `textarea`, `button` | group, shared name, button | different names; no legend |
| 13 | Add a stylesheet | `link`, rules, comments | the link points at `style.css`; colour | wrong `href`; wrong selector |
| 14 | Colour with contrast | `color`, `background-color`, hex | both colours | only one set; swapped |
| 15 | Choose by class | `class`, `.name` | only the classed elements change | element selector; dot in the attribute |
| 16 | Choose by id and place | `id` selectors, `nav a`, selector lists | only those elements change | all links styled |
| 17 | Shape the text | `font-family`, `font-size`, `line-height`, `text-align` | computed values | missing unit; wrong element |
| 18 | Give boxes room | `padding`, `border`, `border-radius` | computed box | margin for padding; no border style |
| 19 | Set width and centre | `margin`, `max-width`, `box-sizing`, `auto` | width and centring | `width`; no `auto` |
| 20 | Change how boxes sit | `display`, `list-style-type` | computed display | hiding the wrong element |
| 21 | Show hover and focus | `:hover`, `:focus-visible`, `outline` | rules exist and resting look is unchanged | style without the state |
| 22 | Put boxes in a row | `display: flex`, `gap` | container layout | flex on the items |
| 23 | Line items up | `justify-content`, `align-items`, `flex-wrap`, `flex-direction`, `flex-grow` | computed values | properties on the wrong element |
| 24 | Fit narrow screens | `meta viewport`, `@media` | the flex layout exists only in the query | breakpoint too wide; layout outside the query |

Projects: **Recipe page** (checkpoint: structure, lists, a table, image text and a first stylesheet) and
**Accessible event page** (final: regions, skip link, table, form, layout, focus, media query). Challenges
and projects use only what the lessons teach.

## Choices

- **No JavaScript.** The course has `index.html` and, from lesson 13, `style.css`.
- **Exact values.** A task names the ids, classes, words and values its checks read. Other wording and
  extra styling are free unless the task says otherwise.
- **The stylesheet link** is proved by `source: link` plus no `link` left in the built page, because only a
  link to `style.css` is replaced. `rel` is not checked.
- **Media queries** are proved by forbidding the property at the top level and reading it in the fixed
  1024 px check frame.
- **Hover and focus** cannot be triggered by a check. A `source` check can name a property with its value
  (`outline-style: solid`), so the checks prove some rule sets it and that the resting page is unchanged.
  They do not prove the selector is `:hover` or `:focus-visible`, or that every element listed has a rule.
- **Centring** is read as a computed margin, which depends on the body's width. Those tasks say to leave the
  body's margin alone.
- **Skip link:** the preview scrolls to the target but does not move focus. Lessons say so.

## Accessibility taught

Page language and title, heading order, lists for lists, clear link words, `alt` text, regions, table
captions and `scope`, labels, legends, contrast, visible focus and a skip link.

## Left out

Audio and video, positioning, grid, animation, custom properties and web fonts (nothing loads from outside).

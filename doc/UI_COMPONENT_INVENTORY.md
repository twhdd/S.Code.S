# UI component inventory

The Basis column cites the need seen in the reference, not its appearance.

## Primitives (shadcn/ui, restyled with our tokens)

Simple ones such as Button are written directly. shadcn/ui components are added when a feature first needs one, such as Dialog or Tabs.

Button, Input, Textarea, Checkbox, Radio group, Dialog, Sheet, Tabs, Accordion, Tooltip, Toast, Progress, Badge, Skeleton, Dropdown menu.

## Shared

| Component | Purpose | States | Basis |
|---|---|---|---|
| SiteHeader | Navigation, search, settings | wide, small screen | E01, E27 |
| ModulePanel | Course summary | not started, in progress, completed | E02 |
| JackRow | Lesson-by-lesson progress | empty, current, passed | E04 |
| CableMap | Courses in a path; a plain list on small screens | not started, started, completed | E03 |
| EmptyState | Explains and offers one next step | n/a | E44 |
| ErrorState | What failed and how to retry | retryable, final | own |

## Lesson workspace

| Component | Purpose | States | Basis |
|---|---|---|---|
| WorkspaceLayout | Resizable panes, or tabs below 960 px | panes, tabs | E06, E43, E45 |
| LessonBody | Instructions from Markdown | n/a | E06 |
| CodeEditor | Monaco, loaded on demand | loading, ready, textarea fallback | E06 |
| FileTabs | Files in the exercise | active, modified | own |
| ProgramInput | Text passed to the program | empty, filled | own |
| OutputPanel | Program output and errors | idle, loading runtime, running, output, error, timed out, truncated | E07, E42 |
| ResultTable | Rows from a query | rows, empty | own |
| PagePreview | Sandboxed preview for web lessons | idle, loaded, script error | E15 |
| CheckList | Result and hint for each check | not run, passed, failed | E08, E09 |
| LessonFooter | Position, previous, next, submit | open, passed | E06 |
| LessonDrawer | All lessons in the course | n/a | E06 |
| CheatSheetPanel | Course reference beside the editor | closed, open | E34 |

## Projects

| Component | Purpose | Basis |
|---|---|---|
| BriefPanel | Requirements and check results | E04 |
| SelfReviewForm | Checklist after the checks pass | own |
| SolutionCompare | Learner's code beside a sample solution | own |

## Progress

| Component | Purpose | Basis |
|---|---|---|
| ResumeCard | Next lesson to open | own |
| WeekPads | Seven pads against the weekly target | E21 |
| LevelMeter | Level and XP to the next | E21 |
| AchievementList | Unlocked and locked, with criteria visible | E21 |
| StartQuiz | Three questions leading to a path | E36 |
| DataSettings | Export, import and per-course reset | E37 |

# UI component inventory

Patchbay's components. The Basis column cites the need seen in the reference, not its appearance.

## Primitives (shadcn/ui, restyled with our tokens)

Button, Input, Textarea, Select, Checkbox, Dialog, Sheet, Tabs, Accordion, Tooltip, Toast, Progress, Badge, Skeleton, Dropdown menu.

## Shared

| Component | Purpose | States | Basis |
|---|---|---|---|
| SiteHeader | Navigation, search, account menu | guest, user, small screen | E01, E27 |
| ModulePanel | Course summary | not started, in progress, completed | E02 |
| JackRow | Lesson-by-lesson progress | empty, current, passed | E04 |
| CableMap | Courses in a path; a plain list on small screens | not joined, joined, completed | E03 |
| EmptyState | Explains and offers one next step | n/a | own |
| ErrorState | What failed and how to retry | retryable, final | own |

## Lesson workspace

| Component | Purpose | States | Basis |
|---|---|---|---|
| WorkspaceLayout | Resizable panes, or tabs below 960 px | panes, tabs | E06, E29 |
| LessonBody | Instructions from Markdown | n/a | E06 |
| CodeEditor | Monaco, loaded on demand | loading, ready, textarea fallback | E06 |
| FileTabs | Files in the exercise | active, modified | E20 |
| OutputPanel | Program output and errors | idle, running, output, error, timed out, truncated | E07 |
| PagePreview | Sandboxed preview for web lessons | idle, loaded, script error | E15 |
| CheckList | Result and hint for each check | not run, passed, failed | E08, E09 |
| LessonFooter | Position, previous, next, submit | open, passed | E06 |
| LessonDrawer | All lessons in the course | n/a | E06 |
| GuestNotice | One inline line about saving; not a dialog | shown, dismissed | E09 |
| TutorPanel | Hints | hidden, idle, streaming, error | E25 |

## Progress and rewards

| Component | Purpose | Basis |
|---|---|---|
| ResumeCard | Next lesson to open | own |
| WeekPads | Seven pads against the weekly target | E21 |
| LevelMeter | Level and XP to the next | E21 |
| AchievementList | Unlocked and locked, with criteria visible | E21 |

## Projects, profile, certificates

| Component | Purpose | Basis |
|---|---|---|
| ProjectEditor | File tree, editor and preview | E20 |
| BriefPanel | Requirements and check results | E19 |
| SelfReviewForm | Checklist before submission | own |
| ProjectCard | Published project | E01, E21 |
| ProfileHeader | Name, bio, level | E21 |
| CertificateCard | Download and verification link | E26 |
| VerificationResult | Valid, revoked or not found | E26 |

## Forms

AuthForm (E24), PasswordField with visibility toggle (E24), OnboardingSteps (own), ProfileForm (own), DeleteAccountDialog (own). Errors appear beside the field and in a summary that receives focus.

# Product requirements: Patchbay

Patchbay is a free, self-hostable platform for learning to program by writing and running real code. "Patchbay" is a working name; check it for trademark conflicts before launch.

## Principles

1. **Free means free.** No plans, trials, usage tiers or upgrade prompts. The data model has no entitlement concept.
2. **Guests can learn.** An account saves and syncs work; it is never needed to read or run a lesson.
3. **The server decides.** Grading, XP, achievements and certificates are computed on the server.
4. **Original throughout.** Name, theme, artwork, course structure and lesson text are written for this project.
5. **Runs on one machine.** `docker compose up` starts everything.

## Users

- **Newcomer**: first contact with code; needs short steps and useful error messages.
- **Returner**: resumes after a gap; needs to see what to do next.
- **Self-hoster**: a teacher or club running a private copy.

## Functional requirements

| ID | Requirement | Basis |
|----|-------------|-------|
| R01 | Landing page explains the product and opens a lesson in one click | E01 |
| R02 | Catalogue with text search, topic and difficulty filters, and an empty state | E02, E03 |
| R03 | Course page with chapters, time estimate and the learner's progress | E04 |
| R04 | Workspace: instructions, editor, output or preview; tabbed on small screens | E06, E15, E29 |
| R05 | Run executes code without affecting progress | E07 |
| R06 | Submit grades on the server and returns per-check results with hints | E08, E09 |
| R07 | Every lesson is open to everyone; order is recommended only | departs from E05, E12 |
| R08 | Guest progress survives reloads and can be imported at sign-up after re-grading | departs from E11 |
| R09 | Email and password accounts, password reset; GitHub and Google optional | E24 |
| R10 | Onboarding asks goal, experience and weekly target; can be skipped | original design |
| R11 | Dashboard: resume point, weekly activity, streak, recent achievements | original design |
| R12 | XP, levels, streaks and achievements with published rules | E13, E21 |
| R13 | Learning paths group courses and show combined progress | E03 |
| R14 | Projects: brief, multi-file editor, automated checks, submission, optional publishing | E18 to E20 |
| R15 | Public profile, private by default | E21 |
| R16 | Certificate as PDF with verification page and QR code | E26 |
| R17 | Optional AI tutor that gives hints; the site works fully without it | E25 |
| R18 | Challenge sets that reuse the workspace | E16, E17 |

## Quality requirements

- Accessibility: WCAG 2.2 AA; the editor must have a documented keyboard exit.
- Security: learner code never runs in the web process. See [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md).
- Privacy: no third-party analytics; account export and deletion.
- Performance targets: lesson page interactive within 2.5 s on a mid-range laptop; a simple run returns within 3 s.

## Out of scope for version 1

Community feed, follows, comments, live events, classrooms, native apps, and languages other than Python, JavaScript, HTML/CSS and SQL.

## Success criteria

- A new visitor completes a first exercise without an account.
- Every exercise has a reference solution that passes and a wrong solution that fails, both checked in CI.
- All flows in Phase 6 of the brief pass in Playwright at desktop, tablet and mobile sizes.

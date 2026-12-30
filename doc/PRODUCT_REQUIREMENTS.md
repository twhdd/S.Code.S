# Product requirements: S.Code.S

S.Code.S is a free app for learning to program by writing and running real code. It works as a download from GitHub or as a static website, from the same build. Check the name for trademark conflicts before launch.

## Principles

1. **Free means free.** No plans, accounts, usage limits or upgrade prompts.
2. **Learning only.** A feature that does not help someone learn is left out.
3. **Yours, on your device.** Progress is stored locally and can be exported. Nothing is sent anywhere.
4. **Works offline** once downloaded.
5. **Original throughout.** Name, theme, artwork, course structure and lesson text are written for this project.

## Functional requirements

| ID | Requirement | Basis |
|----|-------------|-------|
| R01 | Home page: first visit opens a lesson in one click; later visits show the resume point | E01 |
| R02 | Catalogue with search, topic and difficulty filters, and an empty state | E02, E03, E44 |
| R03 | Course page with chapters, time estimate and progress | E04 |
| R04 | Workspace: instructions, editor, output or preview; tabbed on small screens | E06, E15, E43, E45 |
| R05 | Run executes code without affecting progress; errors are shown in full | E07, E42 |
| R06 | Submit runs checks and gives a hint for each failure | E08, E09 |
| R07 | Every chapter and lesson is open; order is recommended only | E05, E33 |
| R08 | Progress and code survive restarts; export, import, and reset per course | E11, E37 |
| R09 | Optional start quiz that suggests a path | E36 |
| R10 | XP, levels, streak and achievements with published rules | E13, E21 |
| R11 | Learning paths with combined progress | E03 |
| R12 | A challenge pack for each course | E16, E17, E34 |
| R13 | A cheat sheet for each course, searchable and printable | E34 |
| R14 | A checkpoint project and a final project for each course | E04, E34 |
| R15 | Project review: automated checks, a self-review checklist, and a sample solution to compare after passing | E34 |
| R16 | Courses in Python, JavaScript, HTML and CSS, SQL, C#, Java, C and C++, with all code running on the device | E16, E35; C and C++ are our own additions |

## Quality requirements

- WCAG 2.2 AA; the editor has a documented keyboard exit.
- Learner code cannot read or alter saved progress.
- No analytics and no third-party requests at run time.
- Runs in current Chrome, Edge, Firefox and Safari.

Every feature handles these states: first use, loading, empty, error, storage unavailable or full, and reduced motion.

Achievements are data-defined, triggered by lessons completed, course completed, streak length, project passed, and a lesson passed after several failed attempts. The last rewards persistence, which matters more to beginners than speed.

## Dropped by decision

Certificates, AI assistant, open-ended project editor, custom addresses, mentoring, live sessions, career help, classrooms and community features. Accounts, public profiles and portfolios went with them, since nothing remaining needs a server.

## Success criteria

- A new user passes a first exercise within minutes of downloading.
- Every exercise has a reference solution that passes and a wrong solution that fails, both checked in CI.
- Playwright covers every flow at desktop, tablet and mobile sizes.

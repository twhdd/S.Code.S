# Reverse engineering report

Reference: codedex.io. Evidence IDs refer to [EVIDENCE_LOG.md](EVIDENCE_LOG.md).

- **Verified**: seen directly in the browser, or stated on a public page.
- **Inferred**: a reasonable reading of the evidence that was not confirmed.
- **Unknown**: not observable as a guest. We design our own version.

## Boundaries

- The reference informs which problems a learning platform must solve. **Patchbay** (working name) has its own identity, theme, palette, artwork, course structure and lesson text.
- The reference's terms prohibit copying any part of the service and excessive automated requests (E31). Sampling was limited to a few pages of each type, with no crawl and no asset or lesson extraction. Anyone planning a public launch should get their own legal advice on those terms.
- The linked MIMIC skill defaults to mirroring a site. Only its observation and evidence-labelling discipline was used. Neither linked skill was installed or executed.

## Findings by feature

### 1. Landing page and navigation
- Verified: five primary destinations plus search and sign-up; the home page contains a working course filter and search box (E01, E02).
- Verified: navigation collapses behind a menu button on mobile (E27).
- Unknown: contents of the search results.

### 2. Catalogue and filters
- Verified: category filters and text search on one page; cards carry difficulty and certificate labels (E02, E03).
- Verified: a search with no match explains itself and suggests another; the search is not kept in the URL (E44).

### 3. Course pages
- Verified: on mobile the page gains Chapters, Progress and Resources tabs (E28).
- Verified: ordered, collapsible chapters containing exercises, with a checkpoint project, final project and certificate (E04).
- Verified: later exercises are masked, but each chapter's first is not (E05).
- Inferred: masking is a sequence and curiosity device separate from the account gate, because exercise 2 opened after exercise 1 passed (E05, E10).

### 4. Lesson workspace
- Verified: instructions, editor and output are visible together on desktop and become tabs on mobile (E06, E29, E45). At tablet width the panes remain and instructions become cramped (E43), which supports our 960 px switch to tabs.
- Verified: web lessons replace the terminal with a page preview (E15).
- Verified: Next is locked until a pass; a failed attempt offers Skip (E06, E08, E09).

### 5. Exercises and evaluation
- Verified: Run and Submit are separate. Run shows output; Submit returns pass or a targeted hint (E07, E08, E09).
- Inferred: checks can inspect source or output type, since the hint concerned quoting (E08).
- Inferred: this exercise is graded in the browser, since no further `/api/` request was logged. A socket or third-party call could have been missed (E08).
- Verified: runtime errors appear as standard tracebacks (E42).
- Unknown: grading for other languages, time limits.

### 6. Code execution
- Inferred: execution uses a remote service opened with a short-lived token (E07).
- Unknown: the provider, isolation method and limits.

### 7. Dashboard
- Unknown: requires an account.

### 8. XP, levels, streaks and achievements
- Verified: sampled exercises give 10 XP and the sampled challenge 5 XP (E06, E17).
- Verified: profiles show level, XP, rank, badges and day streak (E21). Some editor tools unlock by XP (E13).
- Verified: an opt-in 30-day challenge uses a virtual pet as its reward (E23), with a grace period of three missed days (E38). Patchbay has no equivalent in version 1.
- Unknown: level curve, rank thresholds, badge criteria, streak rules and time zone.

### 9. Learning journeys
- Verified: six journeys group courses by goal (E03).
- Unknown: enrolment and progress behaviour.

### 10. Projects and portfolio
- Verified: long-form tutorials with social actions (E18, E19); a public showcase and profile projects tab (E01, E21).
- Inferred: the online editor supports multiple files, remixing and sharing (E20).
- Verified: seven project types, public links, remixing, assets and subdomains, with free-plan limits (E39). Staff review checkpoint and final projects (E34).
- Unknown: submission form.

### 11. Profiles and community
- Verified: public profiles, follows and a tagged feed (E21, E22).
- Unknown: privacy controls and moderation.

### 12. Authentication and onboarding
- Verified: Google, GitHub and email sign-up, with password reset (E24).
- Verified: guests can start learning; a mid-course lesson required sign-up (E09, E12).
- Verified: guest progress was not kept across a full page load (E10, E11).
- Verified, from the Help Center: onboarding is a short quiz and video leading to a suggested course (E36); progress can be reset per course (E37).
- Unknown: validation messages, email confirmation.

### 13. Certificates
- Verified, from the FAQ: they need course completion and a reviewed final project, and include a verification URL and QR code (E26).
- Verified: offered for six courses (E35).
- Unknown: review criteria and turnaround.

### 14. AI tutoring
- Verified: an assistant exists, with limited free use (E25).
- Unknown: its behaviour, context and safeguards.

### 15. Technology
- Verified: Next.js using the pages router (E30).
- Unknown: database, authentication provider and hosting.

### 16. Schools
- Verified: group licences with a teacher dashboard (E40).

## What Patchbay does differently

| Reference behaviour | Patchbay decision |
|---|---|
| Later chapters, projects and most challenge packs are paid (E33, E34) | Everything is free and open. |
| Later exercises are masked (E05) | All titles are visible; order is a recommendation. |
| Guest progress lost on reload (E11) | Progress is saved on the device, with no account. |
| Editor tools unlocked by XP (E13) | All tools are available from the start. |
| Staff review projects (E34) | Automated checks, a self-review checklist and a sample solution. |
| Runs code through a remote service (E07, inferred) | Runs code in the browser, so it works offline. |
| Narrow instruction column on tablets (E43) | Tabs below 960 px. |

Certificates, the AI assistant, the open-ended editor, community and classroom features were left out by decision. See [PAID_FEATURES.md](PAID_FEATURES.md).

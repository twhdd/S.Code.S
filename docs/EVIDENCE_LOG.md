# Evidence log

All observations were made on 2026-12-26 as a signed-out guest in an ordinary browser session. No account was created and no access control was bypassed. Notes describe behaviour in our own words; no lesson text or source code was retained.

Viewports: "desktop" is the browser pane's own size (reported as 1024x768 by the page reader; screenshots were scaled, so no pixel measurements are taken from them). "Mobile" is an emulated 375x812.

| ID | Page | Viewport | Observation |
|----|------|----------|-------------|
| E01 | `/` | desktop | Top navigation: Learn, Practice, Build, Community, Pricing, search, sign up. Sections: hero, searchable course grid with category filters, usage statistics, feature highlights, project showcase carousel, plans, learner stories, footer. |
| E02 | `/` | desktop | Course filters: All, Popular, Web Development, Data Science, Computer Science, Game Development. Cards show type, title, summary, difficulty and, on some, a certificate label. |
| E03 | `/courses` | desktop | Journeys appear above the full catalogue. Three show at first; "See all" expands in place, without a URL change, to six: Web Development, Data Science, Artificial Intelligence, Computer Science, Game Dev, Web Design. The Web Development journey shows course count, certificate count and hours. |
| E04 | `/python` | desktop | Course page: difficulty, summary, start button, estimated hours, learner count, collapsible numbered chapters, progress card with guest placeholder. Includes a mid-course checkpoint project, a final project and a certificate entry. |
| E05 | `/python` | desktop | The first exercise of each chapter has a Start control; later ones are masked as "???". |
| E06 | `/python/01-setting-up` | desktop | Lesson workspace: instructions left, editor top right, terminal bottom right. Footer has lesson list, position in chapter, XP value, Back and Next. Next is disabled before completion. |
| E07 | same | desktop | Guest ran an original one-line arithmetic program; correct output appeared in the terminal. A request to `/api/fetchEditorToken` was logged. Its response was not opened. |
| E08 | same | desktop | Submitting that program failed with a hint specific to the likely mistake. Next changed to Skip. No additional `/api/` request appeared in the log. |
| E09 | same | desktop | Submitting a string-printing program passed. Success notices appeared, the lesson was marked done, and a dialog warned that the 10 XP was unsaved, offering sign-up or continuing as guest. |
| E10 | `/python/02-hello-world` | desktop | Continuing as guest opened exercise 2, with chapter progress at 20%. |
| E11 | `/python/01-setting-up` | desktop | On a later full page load, progress showed 0%. Local storage key names included `userCode` and `codeEditorTheme`. Values were not read. |
| E12 | `/python/22-grocery` | desktop | A mid-course exercise presented a sign-up dialog to guests. Not investigated further. |
| E13 | `/python/01-setting-up` | desktop | Editor menu: copy code, screenshot, and three hidden tools that unlock at 50, 80 and 150 XP. |
| E14 | same | desktop | Settings dialog offers a reset of the current exercise. |
| E15 | `/html/01-shooting-star` | desktop | HTML lessons use three columns: instructions, editor, browser-style preview. |
| E16 | `/challenges` | desktop | Challenge packs, filterable by Python, JavaScript, HTML, Java, C#. Pack URLs are grouped by topic. |
| E17 | `/challenges/variables/...` | desktop | A challenge reuses the lesson workspace, is worth 5 XP, sits in a pack of 5, and has a flip-for-help control. Next is enabled before completion. |
| E18 | `/projects` | desktop | Tutorial library with search and technology filters. |
| E19 | `/projects/...` | desktop | Tutorial page: tags, author, read time, likes, comments, bookmark, share, prerequisites, tool versions, long-form steps. |
| E20 | `/builds` | desktop | Marketing page for a multi-file online editor. The product image shows a file tree, assets, preview, settings, remix and share. The editor itself was not used. |
| E21 | public profile | desktop | Banner, avatar, bio, links, follow counts, tabs for overview, projects and posts; sidebar with level, total XP, rank, badge count, day streak and badges. Personal details deliberately omitted. |
| E22 | `/community` | desktop | Feed with top and newest tabs, topic tags, likes, comments, share, and a news sidebar. |
| E23 | `/30-nites-of-code` | desktop | Opt-in 30-day challenge with a virtual pet as the reward. |
| E24 | `/signup`, `/login` | desktop | Google, GitHub, or email and password. Password visibility toggle. Login links to password reset. |
| E25 | `/pricing` | desktop | Free plan covers early chapters and limited use of the AI assistant. The paid plan covers all content, project reviews, certificates and unlimited AI. |
| E26 | `/pricing` FAQ | desktop | Certificates require course completion and a reviewed final project; they are PDFs with a verification URL and QR code. |
| E27 | `/courses` | mobile | Navigation collapses to search and a menu button; content becomes one column. |
| E28 | `/python` | mobile | Course page gains Chapters, Progress and Resources tabs. |
| E29 | `/python/01-setting-up` | mobile | Workspace becomes Learn, Code and Output tabs with a sticky button leading to the editor. |
| E30 | network log | desktop | Asset and data paths follow Next.js pages-router conventions (`/_next/static/chunks/pages/`, `/_next/data/`). |
| E31 | `/terms` | desktop | Terms prohibit copying any part of the service, including by scraping, and excessive automated requests. |
| E32 | this machine | n/a | Node 24.19, npm 11.7, Git 2.55, Python 3.14, WSL 2.7, Docker 29.10 with a running Linux daemon. psql, pnpm and a native Ollama are not installed; an `ollama/ollama:0.40.16` Docker image is present. Whether any model is downloaded was not checked. |

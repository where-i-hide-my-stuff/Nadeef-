# Skills ledger

| Skill / tool | Status | Evidence | What it changed |
|---|---|---|---|
| react-pack:react | Used (rule list from SKILL.md only; reference files not opened) | src/App.tsx | Values like open/overdue/revenue computed during render, effects only for fetching and auth subscription (with cleanup), strict TS |
| ui-pack:ui-design | Used (rule list from SKILL.md only; reference files not opened) | src/styles.css, axe + Lighthouse runs | Skip link, visible focus, 44px targets, status shown by icon + word, label above fields, reduced-motion, mobile-first, lang/dir switching |
| zod (react-pack:zod area) | Used | src/App.tsx `schema` | Order form validation |
| react-pack:react (admin) | Used | src/App.tsx Admin/Reports | State kept in the component that owns it; derived report numbers computed during render; no memoization needed |
| axe-core, Lighthouse, headless Chromium | Used | Results in README "Tested" | Found the RTL date/price reversal, tight spacing, missing robots.txt |
| react-pack: nextjs, tanstack-query, react-hook-form, feature-arch, vercel-* | Skipped | n/a | Not needed for a small Vite SPA |
| ui-pack: tailwind, shadcn | Skipped | n/a | Plain CSS with tokens already passes axe and Lighthouse at 100; a rewrite adds risk without user-visible gain |
| React Router | Skipped | n/a | One query-string route (`?track=`) is enough |

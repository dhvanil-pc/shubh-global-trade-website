---
name: release-check
description: Run the full quality gate before handing over a change to the Shubh Global Trade site.
---

1. `npm run check` (lint, types, unit tests, production build).
2. `npm run test:e2e` (starts its own servers; never sends real email).
3. Phones first: `npx playwright test mobile` must pass, and a new page is added to its list. Then look at screenshots of each changed page at 320, 375, 390, 414, 768 and 1280px, once with motion and once with reduced motion.
4. Confirm one h1, unique title, canonical, no console errors, no broken links.
5. Record: passed, failed, blocked, not tested.

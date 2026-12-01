# NIARIM-web integration

## Source-of-truth order
1. The user's current request.
2. Root `AGENTS.md` and `CLAUDE.md`.
3. Relevant Web handoff documentation and the existing implementation.
4. The latest `sakurasemaika-creator/NIARIM` `dev_branch` implementation for app feature behavior and claims.
5. This skill's generic patterns and optional house-style reference.

## Project constraints
- Work on `dev_branch` unless the user explicitly says otherwise.
- Preserve the existing static-site / Cloudflare Workers Static Assets architecture, current scripts,
  localization model, and deployment process.
- Do not access or modify the full-audit Route/State or audit-only product-audit areas during ordinary
  website tasks. Follow the root `AGENTS.md` mode boundary.
- Do not claim a feature is unique to NIARIM. Keep user-facing copy accurate and grounded in the app
  implementation.
- Do not change unrelated navigation, legal text, translations, or generated assets.

## Applying this skill
- Scroll-driven patterns are optional techniques, not a mandate to redesign the site or add motion to
  static sections.
- Reuse NIARIM-web's own visual language and components. Existing project rules outrank the
  house-style reference.
- `package.json` already includes Playwright as a development dependency. Reuse the installed
  version for checkpoint screenshots; do not add a second browser-testing stack.
- For app-feature descriptions or screenshots, verify the actual app implementation before changing
  the website. Do not use invented stand-in content as a real app capture.

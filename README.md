# @_SYNC // Underground Leak Wire

An encrypted CRT-styled cyberpunk campaign news portal and mission briefing terminal operated by **@_Sync** (`[@_@]`), built to run statically on GitHub Pages with Markdown-driven stories, contracts, and pre-generated Assets/Fixers.

## Adding New Missions & Stories on GitHub

You do not need a database or external CMS. Every dispatch and playable character is loaded directly from Markdown files inside `src/content/`:

- **Stories & Missions**: `src/content/stories/*.md`
- **Assets & Fixers**: `src/content/assets/*.md`

To publish a new mission or leak on GitHub:
1. Open `src/content/stories/` in your GitHub repository.
2. Click **Add file -> Create new file** (e.g., `06-biotech-vault-heist.md`).
3. Paste the frontmatter template below (or generate one inside the app's **GitHub CMS** view) and commit.

```markdown
---
id: mission-06-vault
slug: biotech-vault-heist
order: 6
tier: feature
category: Active Contract
headline: "Your Sensationalist Headline Here"
deck: "One-sentence subhead summarizing the corporate cover-up."
publishedAt: "2089.12.06 · 01:00 UTC"
byline: "@_SYNC"
readTime: "3 min briefing"
sector: "Sector 2 · Midtown"
assignmentCode: "ASSIGNMENT 06"
payout: "25,000 CR"
threatLevel: "Armed Drones"
corporateCover: "What the megacorp press release claims."
syncNote: "What @_Sync noticed in the leaked telemetry."
clues:
  - "First clue players can check off during investigation."
  - "Second clue or contact location."
---

Write your full dispatch article body in standard Markdown.

<!-- HIDDEN: @_SYNC_UNREDACTED // SECRET TRUTH:
Write the real hidden GM truth here. It is stripped from the visible page
and injected directly into the live HTML DOM as a real <!-- ... --> comment
for players who inspect the page source or browser DevTools! -->
```

## Local Development

```bash
npm install
npm run dev
```

## GitHub Pages Deployment

This repository includes `.github/workflows/deploy-pages.yml`, which automatically runs `npm run build` and publishes the compiled `dist/` bundle whenever you push or commit new `.md` files to `main`.

In your GitHub repository:
1. Go to **Settings -> Pages**.
2. Under **Build and deployment -> Source**, select **GitHub Actions** (do not use Jekyll).
3. Push or commit to `main`—every new Markdown dispatch added to `src/content/stories/` will build and go live automatically.

```bash
npm run build
```

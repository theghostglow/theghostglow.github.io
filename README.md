# ghostglow

Source for https://theghostglow.github.io/, built with [Astro](https://astro.build).

## Write a post

Add a Markdown file to `src/content/blog/`; the filename becomes the URL.

```yaml
---
title: My post
description: One sentence for listings and RSS.
pubDate: 2026-12-01
category: quant # quant, startups or essays
draft: true # visible in dev only; remove to publish
---
```

Maths works with `$inline$` and `$$display$$`. Write a literal dollar sign as `\$`.

## Commands

- `npm run dev`: local preview, drafts included
- `npm run check`: type checks
- `npm run build`: production build

Pushing to `main` deploys through GitHub Actions. Drafts are not on the site, but their source is public in this repository.

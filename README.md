# MoneyHabit.blog — static site

GitHub-hosted static site. Posting does not need Lovable.

- Articles live as JSON in `content/<slug>.json`.
- `node build.mjs` regenerates the pre-built HTML in `site/` (and the repo root copy served by GitHub Pages).
- Images stay on external storage URLs; only HTML/CSS/JSON live in this repo.
- Custom domain: moneyhabit.blog (see CNAME).

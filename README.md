# CopyPasteCure Hub (`copypastecure.github.io`)

Zero-dependency static site for **CopyPasteCure** — the central hub linking all free, 100% browser-local CSV and bookkeeping mini-tools, 30 high-intent troubleshooting & competitor-outage guides, and the reproducible AI CSV silent failure benchmark.

- **Contact:** `copypastecure@gmail.com`
- **All sample snippets & CSV downloads:** Explicitly synthetic **MOCK SAMPLE DATA**

## What Gets Built (`dist/`)

Running `npm run build` (`node build.mjs`) generates **33 static HTML pages** plus assets in under a second with zero npm runtime dependencies:

1. **Hub Homepage & Privacy Policy (2 pages)**
   - `dist/index.html` — Links `Payout Splitter`, `Bank CSV to QBO`, `CSV Rescue Kit`, the free downloadable Excel 4-Point Audit Checklist (`.csv`), the AI CSV Benchmark, and a live searchable/filterable directory of all 30 fix guides.
   - `dist/privacy.html` — Verifiable zero-upload privacy statement.
2. **30 Programmatic SEO & Outage Workaround Pages (`dist/fixes/<slug>/index.html`)**
   - 10 Payout & Bookkeeping guides → CTA to `payout-splitter/?src=seo_<slug>`
   - 10 Bank Statement CSV Import guides → CTA to `bank-csv-to-qbo/?src=seo_<slug>`
   - 10 CSV Rescue & E-Commerce guides → CTA to `csv-rescue-kit/?src=seo_<slug>`
   - Each page includes unique troubleshooting steps, a `MOCK SAMPLE DATA` before/after comparison, a 1-minute 4-point manual verification table, and an explicit "What This Tool Does NOT Solve" section.
3. **Original AI CSV Benchmark (`dist/benchmark/ai-csv-silent-failures/index.html`)**
   - *Why Generic Chat AI Silently Breaks Back-Office CSVs (5 Reproducible Failure Modes on Mock Data)*
   - Includes 5 downloadable `MOCK SAMPLE DATA` CSV files (`dist/assets/samples/01-*.csv` – `05-*.csv`), inline copyable samples, side-by-side comparisons vs. integer-cent local scripts + Human Review Queue, and `?src=bench_csv` tool links.
4. **Shareable Infographics (`share-assets/` → copied to `dist/assets/`)**
   - `benchmark-card-1200x1200.png` (Threads / Instagram / LinkedIn)
   - `benchmark-pin-1000x1500.png` (Pinterest / vertical reference poster)
5. **SEO Infrastructure**
   - `dist/sitemap.xml` (33 canonical URLs)
   - `dist/robots.txt`
   - `dist/.nojekyll`

## Quick Start

```bash
# Build static site into dist/
npm run build

# Local preview on http://localhost:4173
npm run preview

# (Optional) Regenerate share-assets/*.png infographics (requires Python 3 + Pillow)
npm run infographics
```

## Optional Environment Variables

Copy `.env.example` or configure these as GitHub Actions Repository Variables / Secrets:

| Variable | Description |
| --- | --- |
| `VITE_GOATCOUNTER_URL` or `GOATCOUNTER_URL` | Optional GoatCounter `/count` endpoint (e.g., `https://copypastecure.goatcounter.com/count`). Fires **once** on initial page load as a cookieless `1x1` pixel recording path and `?src=`. |
| `VITE_WEB3FORMS_KEY` or `WEB3FORMS_KEY` | Optional Web3Forms access key for the footer stuck-CSV report form. When omitted, gracefully falls back to a `mailto:copypastecure@gmail.com` draft + one-click Copy button. |
| `SITE_URL` | Canonical base URL override (defaults to `https://copypastecure.github.io`). |

## Deploying to GitHub Pages

1. Push this directory as the `copypastecure.github.io` repository on GitHub (default branch `main`).
2. In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Optionally configure `VITE_GOATCOUNTER_URL` and `VITE_WEB3FORMS_KEY` under **Settings → Secrets and variables → Actions**.
4. Every push to `main` runs `.github/workflows/deploy.yml`, builds `dist/`, verifies all 33+ HTML files and `sitemap.xml`, and publishes to `https://copypastecure.github.io/`.

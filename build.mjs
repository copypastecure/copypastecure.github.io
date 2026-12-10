#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { EXCEL_TEMPLATE, SITE } from './src/data/site.mjs';
import { PAYOUT_FIXES } from './src/data/fixes-payout.mjs';
import { BANK_FIXES } from './src/data/fixes-bank.mjs';
import { CSV_FIXES } from './src/data/fixes-csv.mjs';
import { BENCHMARK } from './src/data/benchmark.mjs';
import { SAMPLE_HAM_CSV } from './src/lib/ham-utc-engine.mjs';
import { renderHomePage } from './src/templates/home.mjs';
import { renderPrivacyPage } from './src/templates/privacy.mjs';
import { renderFixPage } from './src/templates/fix-page.mjs';
import { renderBenchmarkPage } from './src/templates/benchmark-page.mjs';
import { renderHamUtcPage } from './src/templates/ham-utc-page.mjs';
import { getBuildConfig } from './src/templates/layout.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const SHARE_ASSETS_DIR = path.join(__dirname, 'share-assets');
const PUBLIC_DIR = path.join(__dirname, 'public');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeFile(relPath, content) {
  const fullPath = path.join(DIST_DIR, relPath);
  ensureDir(path.dirname(fullPath));
  fs.writeFileSync(fullPath, content, 'utf8');
}

function xmlEscape(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSitemap(entries) {
  const rows = entries
    .map(
      ({ loc, changefreq, priority }) => `  <url>
    <loc>${xmlEscape(loc)}</loc>
    <lastmod>${SITE.buildDate}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</urlset>
`;
}

function main() {
  const startMs = Date.now();

  // Combine & validate 30 fix guides
  const allFixes = [...PAYOUT_FIXES, ...BANK_FIXES, ...CSV_FIXES];
  const slugSet = new Set();
  for (const fix of allFixes) {
    if (slugSet.has(fix.slug)) {
      throw new Error(`Duplicate fix slug detected: ${fix.slug}`);
    }
    slugSet.add(fix.slug);
  }
  if (allFixes.length !== 30) {
    throw new Error(`Expected 30 fix guides, found ${allFixes.length}`);
  }

  // Clean dist/
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  ensureDir(path.join(DIST_DIR, 'assets', 'samples'));

  // 1. Copy stylesheet, share-assets PNGs, and static root public/ files (e.g. Search Console verification)
  fs.copyFileSync(
    path.join(__dirname, 'src', 'styles.css'),
    path.join(DIST_DIR, 'assets', 'styles.css')
  );

  const copiedImages = [];
  if (fs.existsSync(SHARE_ASSETS_DIR)) {
    for (const file of fs.readdirSync(SHARE_ASSETS_DIR)) {
      if (file.endsWith('.png') || file.endsWith('.jpg') || file.endsWith('.webp')) {
        fs.copyFileSync(
          path.join(SHARE_ASSETS_DIR, file),
          path.join(DIST_DIR, 'assets', file)
        );
        copiedImages.push(file);
      }
    }
  }

  const copiedPublic = [];
  if (fs.existsSync(PUBLIC_DIR)) {
    for (const file of fs.readdirSync(PUBLIC_DIR)) {
      const srcPath = path.join(PUBLIC_DIR, file);
      if (fs.statSync(srcPath).isFile() && !file.startsWith('.')) {
        fs.copyFileSync(srcPath, path.join(DIST_DIR, file));
        copiedPublic.push(file);
      }
    }
  }

  // 2. Write downloadable MOCK SAMPLE DATA CSVs & Excel 4-Point Audit Checklist
  writeFile(`assets/samples/${EXCEL_TEMPLATE.filename}`, EXCEL_TEMPLATE.csvContent);
  writeFile('assets/samples/ham-paper-log-1994-sample.csv', `${SAMPLE_HAM_CSV}\n`);
  for (const mode of BENCHMARK.modes) {
    writeFile(`assets/samples/${mode.sampleFile}`, mode.sampleCsv);
  }

  // 3. Render core HTML pages
  const sitemapUrls = [];

  writeFile('index.html', renderHomePage(allFixes));
  sitemapUrls.push({ loc: `${SITE.baseUrl}/`, changefreq: 'weekly', priority: '1.0' });

  writeFile('privacy.html', renderPrivacyPage());
  sitemapUrls.push({ loc: `${SITE.baseUrl}/privacy.html`, changefreq: 'monthly', priority: '0.5' });

  writeFile('benchmark/ai-csv-silent-failures/index.html', renderBenchmarkPage());
  sitemapUrls.push({
    loc: `${SITE.baseUrl}${BENCHMARK.path}`,
    changefreq: 'monthly',
    priority: '0.9',
  });

  writeFile('ham-log-utc-check/index.html', renderHamUtcPage());
  sitemapUrls.push({
    loc: `${SITE.baseUrl}/ham-log-utc-check/`,
    changefreq: 'monthly',
    priority: '0.85',
  });

  // 4. Render 30 programmatic SEO + competitor outage intercept pages
  for (const fix of allFixes) {
    writeFile(`fixes/${fix.slug}/index.html`, renderFixPage(fix, allFixes));
    sitemapUrls.push({
      loc: `${SITE.baseUrl}/fixes/${fix.slug}/`,
      changefreq: 'monthly',
      priority: '0.8',
    });
  }

  // 5. Write sitemap.xml, robots.txt, and .nojekyll
  writeFile('sitemap.xml', buildSitemap(sitemapUrls));
  writeFile(
    'robots.txt',
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE.baseUrl}/sitemap.xml\n`
  );
  writeFile('.nojekyll', '');

  const elapsed = Date.now() - startMs;
  const cfg = getBuildConfig();

  console.log(`[CopyPasteCure Hub Build] Completed in ${elapsed}ms`);
  console.log(`  HTML pages generated : ${4 + allFixes.length} (index + privacy + benchmark + ham-log-utc-check + ${allFixes.length} fix guides)`);
  console.log(`  Mock sample CSVs     : ${2 + BENCHMARK.modes.length} (Excel 4-point template + ham 1994 sample + 5 benchmark samples)`);
  console.log(`  Copied share images  : ${copiedImages.length} (${copiedImages.join(', ') || 'none'})`);
  console.log(`  Copied public files  : ${copiedPublic.length} (${copiedPublic.join(', ') || 'none'})`);
  console.log(`  Sitemap URLs         : ${sitemapUrls.length}`);
  console.log(`  GoatCounter pixel    : ${cfg.goatcounterUrl ? 'enabled' : 'disabled (set GOATCOUNTER_URL or VITE_GOATCOUNTER_URL)'}`);
  console.log(`  Web3Forms feedback   : ${cfg.web3formsKey ? 'enabled' : 'mailto/copy fallback (set WEB3FORMS_KEY or VITE_WEB3FORMS_KEY)'}`);
}

main();

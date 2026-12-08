import { CATEGORIES, EXCEL_TEMPLATE, SITE, TOOLS } from '../data/site.mjs';
import { BENCHMARK } from '../data/benchmark.mjs';
import { escapeHtml, renderLayout } from './layout.mjs';

export function renderFixPage(fix, allFixes) {
  const tool = TOOLS[fix.toolId];
  const category = CATEGORIES[fix.category];
  const toolCtaUrl = `${tool.url}?src=seo_${fix.slug}`;

  const sameCat = allFixes.filter((f) => f.category === fix.category && f.slug !== fix.slug);
  const idx = allFixes.findIndex((f) => f.slug === fix.slug);
  const related = [];
  for (let i = 0; i < Math.min(4, sameCat.length); i++) {
    related.push(sameCat[(idx + i) % sameCat.length]);
  }

  const stepsHtml = fix.steps.map((s) => `<li><div>${escapeHtml(s)}</div></li>`).join('');

  const auditRowsHtml = fix.auditChecks
    .map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.check)}</strong></td>
        <td>${escapeHtml(row.howToVerify)}</td>
        <td><span class="badge badge-pass">Pass</span> ${escapeHtml(row.expected)}</td>
        <td><span class="badge badge-danger">Stop</span> ${escapeHtml(row.redFlag)}</td>
      </tr>`
    )
    .join('');

  const cannotSolveHtml = fix.cannotSolve.map((item) => `<li>${escapeHtml(item)}</li>`).join('');

  const relatedHtml = related
    .map(
      (rel) => `
      <a class="fix-link-card" href="/fixes/${escapeHtml(rel.slug)}/">
        <span class="fix-link-meta">${escapeHtml(rel.badge)}</span>
        <span class="fix-link-title">${escapeHtml(rel.shortTitle)}</span>
      </a>`
    )
    .join('');

  const bodyHtml = `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a> <span>/</span>
      <a href="/#fixes">Fix Guides</a> <span>/</span>
      <span>${escapeHtml(category.label)}</span>
    </nav>

    <div class="eyebrow">${escapeHtml(fix.badge)} · Zero-Upload Local Workflow</div>
    <h1>${escapeHtml(fix.title)}</h1>
    <p class="lead">${escapeHtml(fix.metaDescription)}</p>

    <div class="callout callout-cta">
      <div style="max-width: 56ch;">
        <div class="small" style="font-weight:700; color:var(--accent); text-transform:uppercase; letter-spacing:0.05em;">Free Browser-Local Tool</div>
        <h2 class="mt-0 mb-0" style="font-size:1.25rem; margin-top:0.2rem;">${escapeHtml(tool.name)}</h2>
        <p class="small muted mb-0" style="margin-top:0.35rem;">${escapeHtml(fix.ctaContext)} Runs 100% locally in your browser — 0 bytes uploaded.</p>
      </div>
      <div class="btn-row">
        <a class="btn btn-primary" href="${escapeHtml(toolCtaUrl)}">${escapeHtml(tool.ctaLabel)} &rarr;</a>
      </div>
    </div>

    <div class="grid-2">
      <section class="card card-danger">
        <h2 class="mt-0" style="font-size:1.1rem;">The Symptom</h2>
        <p class="small mb-0">${escapeHtml(fix.symptom)}</p>
      </section>
      <section class="card">
        <h2 class="mt-0" style="font-size:1.1rem;">Why This Happens (Root Cause)</h2>
        <p class="small muted mb-0">${escapeHtml(fix.rootCause)}</p>
      </section>
    </div>

    <h2>Step-by-Step Practical Fix</h2>
    <ol class="steps-list">
      ${stepsHtml}
    </ol>

    <h2>Before &amp; After Example <span class="badge badge-warn" style="vertical-align:middle; margin-left:0.4rem;">MOCK SAMPLE DATA</span></h2>
    <p class="small muted mt-0">${escapeHtml(fix.mockExample.caption)}</p>
    <div class="compare-grid">
      <div class="compare-box is-bad">
        <div class="compare-label">
          <span>Raw / Problematic Input</span>
          <span class="badge badge-warn">MOCK SAMPLE DATA</span>
        </div>
        <pre><code>${escapeHtml(fix.mockExample.before)}</code></pre>
      </div>
      <div class="compare-box is-good">
        <div class="compare-label">
          <span>Cleaned / Balanced Output</span>
          <span class="badge badge-pass">Deterministic Result</span>
        </div>
        <pre><code>${escapeHtml(fix.mockExample.after)}</code></pre>
      </div>
    </div>

    <h2>1-Minute Manual Verification (4-Point Check)</h2>
    <p class="small muted mt-0">
      Never blindly import a cleaned CSV into your accounting ledger or store admin. Run these 4 checks in under 60 seconds — or grab our <a href="${escapeHtml(EXCEL_TEMPLATE.downloadPath)}" download="${escapeHtml(EXCEL_TEMPLATE.filename)}">free Excel 4-Point Audit Checklist (.csv)</a>.
    </p>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Check Item</th>
            <th>How to Inspect (15 sec)</th>
            <th>Expected Pass State</th>
            <th>Red Flag (Stop &amp; Review)</th>
          </tr>
        </thead>
        <tbody>
          ${auditRowsHtml}
        </tbody>
      </table>
    </div>

    <section class="callout callout-danger" aria-labelledby="cannot-solve-heading">
      <h2 id="cannot-solve-heading" class="mt-0" style="font-size:1.18rem;">What This Tool Does NOT Solve (Honest Limits)</h2>
      <p class="small muted mt-0">Before spending time on this workflow, make sure your edge case isn’t outside what a local CSV tool can do:</p>
      <ul class="card-list">
        ${cannotSolveHtml}
      </ul>
    </section>

    <div class="callout callout-cta">
      <div style="max-width: 56ch;">
        <h2 class="mt-0 mb-0" style="font-size:1.22rem;">Ready to fix your file locally?</h2>
        <p class="small muted mb-0" style="margin-top:0.3rem;">
          Open <strong>${escapeHtml(tool.name)}</strong> — integer-cent math, explicit Human Review Queue, and verifiable 0-byte network uploads.
        </p>
      </div>
      <div class="btn-row">
        <a class="btn btn-primary" href="${escapeHtml(toolCtaUrl)}">${escapeHtml(tool.ctaLabel)} &rarr;</a>
        <a class="btn btn-secondary" href="${escapeHtml(BENCHMARK.path)}">Why Not Chat AI? (5-Case Benchmark)</a>
      </div>
    </div>

    <h2>Related ${escapeHtml(category.label)} Guides</h2>
    <div class="fix-index-grid">
      ${relatedHtml}
    </div>
  `;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: fix.title,
    description: fix.metaDescription,
    step: fix.steps.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      text,
    })),
    publisher: {
      '@type': 'Organization',
      name: SITE.brand,
      url: SITE.baseUrl,
    },
  };

  return renderLayout({
    title: fix.title,
    description: fix.metaDescription,
    canonicalPath: `/fixes/${fix.slug}/`,
    activeNav: 'fixes',
    bodyHtml,
    jsonLd,
  });
}

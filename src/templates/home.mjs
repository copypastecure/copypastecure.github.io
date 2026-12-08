import { CATEGORIES, EXCEL_TEMPLATE, SITE, TOOLS } from '../data/site.mjs';
import { BENCHMARK } from '../data/benchmark.mjs';
import { escapeHtml, renderLayout } from './layout.mjs';

export function renderHomePage(allFixes) {
  const toolCardsHtml = Object.values(TOOLS)
    .map(
      (tool) => `
      <article class="card">
        <div>
          <span class="badge">${escapeHtml(tool.badge)}</span>
        </div>
        <h3 style="font-size:1.25rem; margin-top:0.15rem;">${escapeHtml(tool.name)}</h3>
        <p class="small" style="margin:0; font-weight:500;">${escapeHtml(tool.headline)}</p>
        <p class="muted small" style="margin:0;">${escapeHtml(tool.summary)}</p>
        <ul class="card-list">
          ${tool.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
        <div class="card-footer">
          <a class="btn btn-primary" href="${escapeHtml(tool.url)}?src=hub_home">${escapeHtml(tool.ctaLabel)} &rarr;</a>
        </div>
      </article>`
    )
    .join('');

  const fixCardsHtml = allFixes
    .map((fix) => {
      const cat = CATEGORIES[fix.category];
      const tool = TOOLS[fix.toolId];
      return `
      <a class="fix-link-card" href="/fixes/${escapeHtml(fix.slug)}/" data-cat="${escapeHtml(fix.category)}" data-search="${escapeHtml(`${fix.title} ${fix.shortTitle} ${fix.badge} ${fix.slug} ${tool.name}`.toLowerCase())}">
        <span class="fix-link-meta">${escapeHtml(cat.shortLabel)} · ${escapeHtml(fix.badge)}</span>
        <span class="fix-link-title">${escapeHtml(fix.shortTitle)}</span>
        <span class="fix-link-meta">Tool: ${escapeHtml(tool.shortName)} &rarr;</span>
      </a>`;
    })
    .join('');

  const bodyHtml = `
    <section class="hero">
      <div class="eyebrow">100% Browser-Local · Zero File Uploads · Free Forever</div>
      <h1>Deterministic CSV &amp; Bookkeeping Tools That Never Guess Silently</h1>
      <p class="lead">
        Fix broken Stripe/PayPal payout splits, rejected QuickBooks/Xero bank CSVs, garbled Shift-JIS Japanese exports, and dropped leading zeros directly in your browser. Built with integer-cent arithmetic and an explicit Human Review Queue — never silent AI approximations.
      </p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#tools">Explore Free Local Tools</a>
        <a class="btn btn-secondary" href="${escapeHtml(BENCHMARK.path)}">Read the AI CSV Failure Benchmark</a>
        <a class="btn btn-secondary" href="#fixes">Browse 30 Fix Guides</a>
      </div>
      <div class="trust-strip">
        <span>&#10003; Zero server uploads (works offline after load)</span>
        <span>&#10003; Integer-cent math — zero penny drift</span>
        <span>&#10003; Red-flag Human Review Queue for edge cases</span>
        <span>&#10003; No sign-up, no OAuth, no monthly connector fee</span>
      </div>
    </section>

    <section id="tools" aria-labelledby="tools-heading">
      <h2 id="tools-heading" class="mt-0">Free Browser-Local Mini-Tools</h2>
      <p class="muted" style="margin-top:-0.35rem; margin-bottom:1.25rem;">
        Every CopyPasteCure utility runs entirely inside your local browser memory. Verify with DevTools Network tab or Airplane Mode.
      </p>
      <div class="grid-3">
        ${toolCardsHtml}
      </div>
    </section>

    <section aria-labelledby="resources-heading">
      <h2 id="resources-heading">Benchmarks &amp; Free Audit Templates</h2>
      <div class="grid-2">
        <article class="card card-accent">
          <div>
            <span class="badge badge-danger">Original Reproducible Benchmark</span>
          </div>
          <h3 style="font-size:1.2rem;">${escapeHtml(BENCHMARK.title)}</h3>
          <p class="muted small" style="margin:0;">
            Side-by-side proof on 5 downloadable <strong>MOCK SAMPLE DATA</strong> CSVs: mixed-memo row drops, swallowed FX spreads, stripped leading zeros, pending rows mixed into totals, and hallucinated dates/IDs — vs. integer-cent local scripts.
          </p>
          <div class="card-footer btn-row">
            <a class="btn btn-primary btn-sm" href="${escapeHtml(BENCHMARK.path)}">Read Full Benchmark &amp; Download 5 Mock CSVs &rarr;</a>
          </div>
        </article>

        <article class="card">
          <div>
            <span class="badge badge-pass">Free Excel / Sheets Template</span>
            <span class="badge badge-warn">MOCK SAMPLE DATA</span>
          </div>
          <h3 style="font-size:1.2rem;">${escapeHtml(EXCEL_TEMPLATE.title)}</h3>
          <p class="muted small" style="margin:0;">
            ${escapeHtml(EXCEL_TEMPLATE.subtitle)} Run a 60-second 4-point control check (Row Count, Net Cash Tie-Out, Sign Direction, Leading-Zero Integrity) before importing any CSV into QuickBooks, Xero, or Shopify.
          </p>
          <div class="card-footer btn-row">
            <a class="btn btn-secondary btn-sm" href="${escapeHtml(EXCEL_TEMPLATE.downloadPath)}" download="${escapeHtml(EXCEL_TEMPLATE.filename)}">Download Free Excel Audit CSV (.csv)</a>
            <a class="btn btn-secondary btn-sm" href="/fixes/stripe-payout-to-quickbooks-csv/">See 4-Point Check in Action</a>
          </div>
        </article>
      </div>
    </section>

    <section id="fixes" aria-labelledby="fixes-heading">
      <h2 id="fixes-heading">30 Step-by-Step CSV &amp; Reconciliation Fix Guides</h2>
      <p class="muted" style="margin-top:-0.35rem;">
        Every guide includes root-cause diagnostics, a <strong>MOCK SAMPLE DATA</strong> before/after diff, a 1-minute 4-point manual verification checklist, and honest boundaries on what the tool cannot solve.
      </p>

      <div class="filter-bar" role="region" aria-label="Filter fix guides">
        <input type="search" id="cpc-fix-search" class="search-input" placeholder="Search 30 guides (e.g. Stripe, Chase, Amex, Shift-JIS, leading zeros, A2X)..." aria-label="Search fix guides" />
        <button type="button" class="filter-pill is-active" data-filter="all">All (${allFixes.length})</button>
        <button type="button" class="filter-pill" data-filter="payout">Payouts &amp; Bookkeeping (10)</button>
        <button type="button" class="filter-pill" data-filter="bank">Bank CSV Imports (10)</button>
        <button type="button" class="filter-pill" data-filter="csv">CSV Rescue &amp; E-Com (10)</button>
      </div>

      <p class="small muted" id="cpc-fix-count" style="margin:0 0 0.85rem;">Showing ${allFixes.length} of ${allFixes.length} guides</p>

      <div class="fix-index-grid" id="cpc-fix-grid">
        ${fixCardsHtml}
      </div>
    </section>
  `;

  const extraScript = `<script>
(function(){
  var search = document.getElementById('cpc-fix-search');
  var pills = Array.prototype.slice.call(document.querySelectorAll('.filter-pill'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cpc-fix-grid .fix-link-card'));
  var countEl = document.getElementById('cpc-fix-count');
  var activeCat = 'all';

  function applyFilter() {
    var q = (search ? search.value : '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var matchCat = activeCat === 'all' || card.getAttribute('data-cat') === activeCat;
      var hay = card.getAttribute('data-search') || '';
      var matchQ = !q || hay.indexOf(q) !== -1;
      var ok = matchCat && matchQ;
      card.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    if (countEl) {
      countEl.textContent = 'Showing ' + shown + ' of ' + cards.length + ' guides';
    }
  }

  pills.forEach(function(pill){
    pill.addEventListener('click', function(){
      activeCat = pill.getAttribute('data-filter') || 'all';
      pills.forEach(function(p){ p.classList.toggle('is-active', p === pill); });
      applyFilter();
    });
  });

  if (search) {
    search.addEventListener('input', applyFilter);
  }
})();
</script>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.brand,
    url: `${SITE.baseUrl}/`,
    description: SITE.tagline,
  };

  return renderLayout({
    title: `${SITE.brand} — Free Local CSV, Payout & Bank Import Tools`,
    description: SITE.tagline,
    canonicalPath: '/',
    activeNav: 'home',
    bodyHtml,
    jsonLd,
    extraScript,
  });
}

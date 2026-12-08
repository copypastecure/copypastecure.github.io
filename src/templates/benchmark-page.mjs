import { BENCHMARK } from '../data/benchmark.mjs';
import { SITE, TOOLS } from '../data/site.mjs';
import { escapeHtml, renderLayout } from './layout.mjs';

export function renderBenchmarkPage() {
  const summaryRowsHtml = BENCHMARK.modes
    .map((m) => {
      const tool = TOOLS[m.toolId];
      return `
      <tr>
        <td><a href="#${escapeHtml(m.id.toLowerCase())}"><strong>${escapeHtml(m.id)}: ${escapeHtml(m.shortName)}</strong></a></td>
        <td><span class="badge badge-danger">${escapeHtml(m.severity)}</span></td>
        <td>${escapeHtml(m.whatBreaks)}</td>
        <td><span class="badge badge-pass">Guardrail</span> ${escapeHtml(m.deterministicFix)}</td>
        <td><a href="/assets/samples/${escapeHtml(m.sampleFile)}" download="${escapeHtml(m.sampleFile)}">Download CSV</a> · <a href="${escapeHtml(tool.url)}?src=bench_csv">${escapeHtml(tool.shortName)}</a></td>
      </tr>`;
    })
    .join('');

  const detailBlocksHtml = BENCHMARK.modes
    .map((m) => {
      const tool = TOOLS[m.toolId];
      const sampleUrl = `/assets/samples/${m.sampleFile}`;
      return `
      <article class="card" id="${escapeHtml(m.id.toLowerCase())}" style="margin-top:1.75rem;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem;">
          <div class="btn-row">
            <span class="badge badge-danger">${escapeHtml(m.id)} · ${escapeHtml(m.severity)}</span>
            <span class="badge badge-warn">MOCK SAMPLE DATA</span>
          </div>
          <div class="btn-row">
            <a class="btn btn-secondary btn-sm" href="${escapeHtml(sampleUrl)}" download="${escapeHtml(m.sampleFile)}">Download ${escapeHtml(m.sampleFile)}</a>
            <button type="button" class="btn btn-secondary btn-sm cpc-copy-csv" data-csv-target="csv-${escapeHtml(m.id)}">Copy Raw CSV</button>
          </div>
        </div>

        <h3 style="font-size:1.3rem; margin:0.25rem 0 0;">${escapeHtml(m.name)}</h3>
        <p class="small muted mt-0 mb-0"><strong>Reproduce prompt for any generic Chat AI:</strong> <em>${escapeHtml(m.promptToReproduce)}</em></p>

        <div class="grid-2" style="margin-top:0.35rem;">
          <div>
            <p class="small mb-0"><strong>What silently breaks:</strong> ${escapeHtml(m.whatBreaks)}</p>
          </div>
          <div>
            <p class="small muted mb-0"><strong>Why humans miss it:</strong> ${escapeHtml(m.whySilent)}</p>
          </div>
        </div>

        <div class="compare-box" style="margin-top:0.5rem;">
          <div class="compare-label">
            <span>Input CSV (${escapeHtml(m.sampleFile)})</span>
            <span class="badge badge-warn">MOCK SAMPLE DATA</span>
          </div>
          <pre><code id="csv-${escapeHtml(m.id)}">${escapeHtml(m.beforeSnippet)}</code></pre>
        </div>

        <div class="compare-grid" style="margin-top:0.5rem; margin-bottom:0.25rem;">
          <div class="compare-box is-bad">
            <div class="compare-label">
              <span>Generic Chat AI — Silent Failure</span>
              <span class="badge badge-danger">No Halt / No Conservation</span>
            </div>
            <pre><code>${escapeHtml(m.aiFailureOutput)}</code></pre>
          </div>
          <div class="compare-box is-good">
            <div class="compare-label">
              <span>Deterministic Local Script — Guardrail</span>
              <span class="badge badge-pass">Integer Cents + Red Flag</span>
            </div>
            <pre><code>${escapeHtml(m.deterministicOutput)}</code></pre>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.75rem; padding-top:0.5rem; border-top:1px solid var(--border);">
          <span class="small muted"><strong>Guardrail principle:</strong> ${escapeHtml(m.deterministicFix)}</span>
          <a class="btn btn-primary btn-sm" href="${escapeHtml(tool.url)}?src=bench_csv">Test Locally in ${escapeHtml(tool.shortName)} &rarr;</a>
        </div>
      </article>`;
    })
    .join('');

  const bodyHtml = `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a> <span>/</span> <span>AI CSV Silent Failures Benchmark</span>
    </nav>

    <div class="eyebrow">Reproducible Benchmark · 5 Failure Modes · Downloadable Mock CSVs</div>
    <h1>${escapeHtml(BENCHMARK.title)}</h1>
    <p class="lead">${escapeHtml(BENCHMARK.subtitle)}</p>

    <div class="callout callout-mock">
      <strong>DATA DISCLOSURE — MOCK SAMPLE DATA:</strong> ${escapeHtml(BENCHMARK.dataNotice)}
    </div>

    <section class="grid-2" aria-label="Core architectural comparison">
      <div class="card card-danger">
        <h2 class="mt-0" style="font-size:1.12rem;">Why Generic Chat AI Fails Quietly</h2>
        <ul class="card-list">
          <li><strong>Probabilistic token generation:</strong> Has no hard mathematical invariant forcing <code>sum(debits) === sum(credits)</code> or <code>rows_in === rows_out</code>.</li>
          <li><strong>Helpful guessing bias:</strong> When a date, payout ID, or FX rate is missing, chat models fill in plausible values instead of stopping.</li>
          <li><strong>Default type coercion:</strong> Code-interpreter <code>pandas.read_csv()</code> silently strips leading zeros from ZIPs, SKUs, and UPCs.</li>
          <li><strong>Privacy exposure:</strong> Pasting raw bank statements or customer PII sends sensitive records to external cloud APIs.</li>
        </ul>
      </div>
      <div class="card card-pass">
        <h2 class="mt-0" style="font-size:1.12rem;">How Deterministic Local Scripts Hold the Line</h2>
        <ul class="card-list">
          <li><strong>Integer-cent arithmetic:</strong> Converts every dollar amount into integer minor units (cents) — zero IEEE-754 floating-point penny drift.</li>
          <li><strong>Red-Flag Human Review Queue:</strong> Refuses to guess on mixed memos, FX rows, Pending holds, or blank mandatory fields; halts export until a human confirms.</li>
          <li><strong>String-first CSV parser:</strong> Preserves identifier bytes verbatim (<code>"02138"</code>, <code>"004192"</code>, <code>"090-1234-5678"</code>).</li>
          <li><strong>100% Browser-Local:</strong> Runs offline in browser RAM with 0 bytes uploaded to any server.</li>
        </ul>
      </div>
    </section>

    <h2>Executive Summary: 5 Reproducible Failure Modes</h2>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Failure Mode</th>
            <th>Risk Level</th>
            <th>How Generic Chat AI Fails Silently</th>
            <th>Deterministic Script Guardrail</th>
            <th>Mock Sample &amp; Tool</th>
          </tr>
        </thead>
        <tbody>
          ${summaryRowsHtml}
        </tbody>
      </table>
    </div>

    <h2>Reproduce All 5 Cases Yourself (Before vs. Chat AI vs. Deterministic Script)</h2>
    <p class="muted small mt-0">
      Download any of the 5 <strong>MOCK SAMPLE DATA</strong> CSVs below (or click Copy Raw CSV) to test your favorite LLM prompt side-by-side against our zero-upload local tools.
    </p>

    ${detailBlocksHtml}

    <section aria-labelledby="share-assets-heading">
      <h2 id="share-assets-heading">Shareable Summary Infographics (Free to Repost)</h2>
      <p class="small muted mt-0">
        Designed for bookkeeping teams, ops Slack channels, Threads/IG, and Pinterest. Clearly labeled <strong>MOCK SAMPLE DATA</strong>.
      </p>
      <div class="asset-preview-grid">
        <div class="card asset-card">
          <h3 class="mt-0">Square Card (1200&times;1200 — Threads / IG / LinkedIn)</h3>
          <img src="/assets/benchmark-card-1200x1200.png" alt="5 Silent CSV Failures in Generic Chat AI vs Deterministic Local Scripts (1200x1200 infographic, MOCK SAMPLE DATA)" loading="lazy" />
          <div class="card-footer">
            <a class="btn btn-secondary btn-sm" href="/assets/benchmark-card-1200x1200.png" download="benchmark-card-1200x1200.png">Download 1200&times;1200 PNG</a>
          </div>
        </div>
        <div class="card asset-card">
          <h3 class="mt-0">Vertical Pin (1000&times;1500 — Pinterest / Reference Poster)</h3>
          <img src="/assets/benchmark-pin-1000x1500.png" alt="5 Ways Generic Chat AI Silently Breaks Accounting CSVs (1000x1500 vertical infographic, MOCK SAMPLE DATA)" loading="lazy" />
          <div class="card-footer">
            <a class="btn btn-secondary btn-sm" href="/assets/benchmark-pin-1000x1500.png" download="benchmark-pin-1000x1500.png">Download 1000&times;1500 PNG</a>
          </div>
        </div>
      </div>
    </section>

    <section class="callout callout-cta" aria-label="Try deterministic local tools">
      <div style="max-width: 58ch;">
        <div class="small" style="font-weight:700; color:var(--accent); text-transform:uppercase; letter-spacing:0.05em;">Zero Uploads · Integer Cents · Human Review Queue</div>
        <h2 class="mt-0 mb-0" style="font-size:1.3rem; margin-top:0.2rem;">Run Your Next CSV Through a Deterministic Local Tool Instead</h2>
        <p class="small muted mb-0" style="margin-top:0.35rem;">
          Free forever, no login, works offline in Airplane Mode. Pick the tool matching your file:
        </p>
      </div>
      <div class="btn-row">
        <a class="btn btn-primary" href="${escapeHtml(TOOLS['payout-splitter'].url)}?src=bench_csv">Payout Splitter &rarr;</a>
        <a class="btn btn-primary" href="${escapeHtml(TOOLS['bank-csv-to-qbo'].url)}?src=bench_csv">Bank CSV to QBO &rarr;</a>
        <a class="btn btn-primary" href="${escapeHtml(TOOLS['csv-rescue-kit'].url)}?src=bench_csv">CSV Rescue Kit &rarr;</a>
      </div>
    </section>
  `;

  const extraScript = `<script>
(function(){
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.cpc-copy-csv'));
  buttons.forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-csv-target');
      var el = id ? document.getElementById(id) : null;
      if (!el) return;
      var text = el.textContent || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function(){
          var orig = btn.textContent;
          btn.textContent = 'Copied!';
          setTimeout(function(){ btn.textContent = orig; }, 1600);
        });
      }
    });
  });
})();
</script>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: BENCHMARK.title,
    description: BENCHMARK.metaDescription,
    datePublished: SITE.buildDate,
    dateModified: SITE.buildDate,
    author: {
      '@type': 'Organization',
      name: SITE.brand,
      url: SITE.baseUrl,
    },
  };

  return renderLayout({
    title: BENCHMARK.title,
    description: BENCHMARK.metaDescription,
    canonicalPath: BENCHMARK.path,
    activeNav: 'benchmark',
    bodyHtml,
    jsonLd,
    extraScript,
  });
}

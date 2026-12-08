import { SITE, TOOLS } from '../data/site.mjs';

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getBuildConfig() {
  const goatcounterUrl = (
    process.env.VITE_GOATCOUNTER_URL ||
    process.env.GOATCOUNTER_URL ||
    ''
  ).trim();

  const web3formsKey = (
    process.env.VITE_WEB3FORMS_KEY ||
    process.env.WEB3FORMS_KEY ||
    ''
  ).trim();

  return {
    goatcounterUrl,
    web3formsKey,
  };
}

export function renderLayout({
  title,
  description,
  canonicalPath = '/',
  activeNav = '',
  bodyHtml,
  jsonLd = null,
  extraScript = '',
}) {
  const { goatcounterUrl, web3formsKey } = getBuildConfig();
  const fullTitle = title.includes(SITE.brand) ? title : `${title} — ${SITE.brand}`;
  const canonicalUrl = `${SITE.baseUrl}${canonicalPath}`;

  const goatScript = goatcounterUrl
    ? `<script>
(function(){
  try {
    var endpoint = ${JSON.stringify(goatcounterUrl)};
    if (!endpoint) return;
    var params = new URLSearchParams(window.location.search);
    var src = (params.get('src') || '').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 64);
    var p = window.location.pathname + (src ? '?src=' + encodeURIComponent(src) : '');
    var url = endpoint + (endpoint.indexOf('?') === -1 ? '?' : '&')
      + 'p=' + encodeURIComponent(p)
      + '&t=' + encodeURIComponent(document.title.slice(0, 120))
      + '&r=' + encodeURIComponent(document.referrer.slice(0, 200))
      + '&rnd=' + Math.random().toString(36).slice(2, 10);
    var img = new Image(1, 1);
    img.src = url;
  } catch (e) {}
})();
</script>`
    : '';

  const ldScript = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${escapeHtml(SITE.brand)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <link rel="stylesheet" href="/assets/styles.css" />
  <script>
    (function(){
      try {
        var saved = localStorage.getItem('cpc_theme');
        if (saved === 'dark' || saved === 'light') {
          document.documentElement.setAttribute('data-theme', saved);
        }
      } catch (e) {}
    })();
  </script>
  ${ldScript}
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-link" href="/">
        <span class="brand-mark" aria-hidden="true">CP</span>
        <span>${escapeHtml(SITE.brand)}</span>
      </a>
      <nav class="nav-links" aria-label="Primary navigation">
        <a href="/#tools"${activeNav === 'home' ? ' aria-current="page"' : ''}>Free Tools</a>
        <a href="/#fixes"${activeNav === 'fixes' ? ' aria-current="page"' : ''}>30 Fix Guides</a>
        <a href="/benchmark/ai-csv-silent-failures/"${activeNav === 'benchmark' ? ' aria-current="page"' : ''}>AI CSV Benchmark</a>
        <a href="/privacy.html"${activeNav === 'privacy' ? ' aria-current="page"' : ''}>Privacy</a>
        <button type="button" class="theme-toggle" id="cpc-theme-toggle" aria-label="Toggle color theme">Theme</button>
      </nav>
    </div>
  </header>

  <main>
    <div class="container">
      ${bodyHtml}
    </div>
  </main>

  <footer class="site-footer" id="feedback">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="brand-link" href="/">
            <span class="brand-mark" aria-hidden="true">CP</span>
            <span>${escapeHtml(SITE.brand)}</span>
          </a>
          <p class="muted small" style="margin-top:0.75rem; max-width: 44ch;">
            Deterministic, zero-upload browser tools and troubleshooting checklists for bookkeeping, bank CSVs, and messy spreadsheets. Built to run 100% locally on your device.
          </p>
          <p class="small" style="margin-top:0.85rem;">
            <strong>Tools:</strong>
            <a href="${escapeHtml(TOOLS['payout-splitter'].url)}?src=hub_footer">Payout Splitter</a> ·
            <a href="${escapeHtml(TOOLS['bank-csv-to-qbo'].url)}?src=hub_footer">Bank CSV to QBO</a> ·
            <a href="${escapeHtml(TOOLS['csv-rescue-kit'].url)}?src=hub_footer">CSV Rescue Kit</a>
          </p>
          <p class="small">
            <strong>Direct contact:</strong> <a href="mailto:${escapeHtml(SITE.email)}">${escapeHtml(SITE.email)}</a> ·
            <a href="/privacy.html">Zero-Upload Privacy Policy</a> ·
            <a href="/sitemap.xml">Sitemap</a>
          </p>
        </div>

        <form class="feedback-form" id="cpc-feedback-form" data-web3forms="${escapeHtml(web3formsKey ? 'enabled' : 'fallback')}">
          <h3 class="mt-0 mb-0">Got a stubborn CSV format or broken export?</h3>
          <p class="small muted mt-0 mb-0">
            Describe the header columns or error message (please do <strong>not</strong> paste real customer PII or account numbers — use mock values).
          </p>
          <div>
            <label for="cpc-fb-email">Your email (optional, for a reply)</label>
            <input id="cpc-fb-email" name="email" type="email" placeholder="you@company.com" autocomplete="email" />
          </div>
          <div>
            <label for="cpc-fb-note">What format or import error are you hitting?</label>
            <textarea id="cpc-fb-note" name="message" required placeholder="e.g., Bank export has parentheses negatives ($42.50) and QBO 3-column rejects row 18..."></textarea>
          </div>
          <div class="btn-row">
            <button type="submit" class="btn btn-primary btn-sm" id="cpc-fb-submit">
              ${web3formsKey ? 'Send Report' : 'Open Email Draft'}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="cpc-fb-copy">Copy Draft</button>
          </div>
          <div class="form-status" id="cpc-fb-status" aria-live="polite"></div>
        </form>
      </div>

      <div class="footer-bottom">
        <span>&copy; 2026 ${escapeHtml(SITE.brand)}. Free local browser tools. All sample snippets &amp; CSVs are MOCK SAMPLE DATA.</span>
        <span>Zero tracking cookies · Zero CSV server uploads</span>
      </div>
    </div>
  </footer>

  <script>
    (function(){
      var btn = document.getElementById('cpc-theme-toggle');
      function currentTheme() {
        var explicit = document.documentElement.getAttribute('data-theme');
        if (explicit === 'dark' || explicit === 'light') return explicit;
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      function updateLabel() {
        if (!btn) return;
        btn.textContent = currentTheme() === 'dark' ? 'Light mode' : 'Dark mode';
      }
      updateLabel();
      if (btn) {
        btn.addEventListener('click', function(){
          var next = currentTheme() === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', next);
          try { localStorage.setItem('cpc_theme', next); } catch (e) {}
          updateLabel();
        });
      }

      var form = document.getElementById('cpc-feedback-form');
      var copyBtn = document.getElementById('cpc-fb-copy');
      var statusEl = document.getElementById('cpc-fb-status');
      var web3Key = ${JSON.stringify(web3formsKey)};
      var contactEmail = ${JSON.stringify(SITE.email)};

      function buildDraftText() {
        var email = (document.getElementById('cpc-fb-email').value || '').trim();
        var note = (document.getElementById('cpc-fb-note').value || '').trim();
        var src = new URLSearchParams(window.location.search).get('src') || 'direct';
        return 'Page: ' + window.location.pathname + ' (src=' + src + ')\\n'
          + (email ? 'Reply-To: ' + email + '\\n' : '')
          + 'Issue / Stuck Format:\\n' + note;
      }

      if (copyBtn) {
        copyBtn.addEventListener('click', function(){
          var text = buildDraftText();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function(){
              statusEl.textContent = 'Copied report draft to clipboard — email it to ' + contactEmail + '.';
            }, function(){
              statusEl.textContent = 'Please email your note directly to ' + contactEmail + '.';
            });
          } else {
            statusEl.textContent = 'Please email your note directly to ' + contactEmail + '.';
          }
        });
      }

      if (form) {
        form.addEventListener('submit', function(ev){
          ev.preventDefault();
          var email = (document.getElementById('cpc-fb-email').value || '').trim();
          var note = (document.getElementById('cpc-fb-note').value || '').trim();
          if (!note) {
            statusEl.textContent = 'Please add a short description of the CSV issue first.';
            return;
          }
          if (!web3Key) {
            var subject = encodeURIComponent('[CopyPasteCure] Stuck CSV Report: ' + window.location.pathname);
            var body = encodeURIComponent(buildDraftText());
            window.location.href = 'mailto:' + contactEmail + '?subject=' + subject + '&body=' + body;
            statusEl.textContent = 'Opening your email app (or click Copy Draft and send to ' + contactEmail + ').';
            return;
          }
          var submitBtn = document.getElementById('cpc-fb-submit');
          submitBtn.disabled = true;
          statusEl.textContent = 'Sending...';
          var src = new URLSearchParams(window.location.search).get('src') || 'direct';
          fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
              access_key: web3Key,
              subject: '[CopyPasteCure Hub] CSV Feedback — ' + window.location.pathname,
              from_name: 'CopyPasteCure Hub Visitor',
              email: email || contactEmail,
              page: window.location.pathname,
              src: src,
              message: note
            })
          }).then(function(res){ return res.json(); })
            .then(function(data){
              if (data && data.success) {
                statusEl.textContent = 'Received! Thanks for sending the edge case.';
                form.reset();
              } else {
                statusEl.textContent = 'Submission failed — use Copy Draft and email ' + contactEmail + '.';
              }
            }).catch(function(){
              statusEl.textContent = 'Network unavailable — use Copy Draft and email ' + contactEmail + '.';
            }).finally(function(){
              submitBtn.disabled = false;
            });
        });
      }
    })();
  </script>
  ${extraScript}
  ${goatScript}
</body>
</html>`;
}

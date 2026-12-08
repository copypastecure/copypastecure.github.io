import { SITE } from '../data/site.mjs';
import { escapeHtml, renderLayout } from './layout.mjs';

export function renderPrivacyPage() {
  const bodyHtml = `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a> <span>/</span> <span>Privacy Policy</span>
    </nav>

    <div class="eyebrow">Verifiable Zero-Upload Architecture</div>
    <h1>Privacy Policy — ${escapeHtml(SITE.brand)}</h1>
    <p class="lead">
      Last updated: ${escapeHtml(SITE.buildDate)}. CopyPasteCure web tools, browser extensions, and static guides are built so your accounting, banking, payroll, and customer CSV files never leave your computer.
    </p>

    <section class="callout callout-pass">
      <h2 class="mt-0" style="font-size:1.15rem;">The Short Version</h2>
      <ul class="card-list" style="margin-top:0.4rem;">
        <li><strong>0 bytes of CSV data uploaded:</strong> All CopyPasteCure mini-tools (<code>Payout Splitter</code>, <code>Bank CSV to QBO</code>, <code>CSV Rescue Kit</code>) and the Chrome/Edge browser extension parse, validate, and export files strictly inside your browser’s local memory.</li>
        <li><strong>Verifiable offline:</strong> Open your browser DevTools Network tab (or switch to Airplane Mode after the tool loads) — you will see zero network requests during file loading, editing, or export.</li>
        <li><strong>No user accounts, no tracking cookies, no ad pixels:</strong> We do not set advertising cookies, run retargeting pixels, or sell visitor data.</li>
      </ul>
    </section>

    <h2>1. CSV &amp; Spreadsheet Processing (100% Browser-Local)</h2>
    <p>
      When you drop a Stripe export, PayPal activity file, bank statement CSV, or e-commerce catalog into any CopyPasteCure web tool hosted on <code>copypastecure.github.io</code> or inside our browser extension, the file is read via the browser’s local <code>FileReader</code> / <code>Blob</code> APIs. CopyPasteCure has no backend database storing your files, transactions, or financial totals.
    </p>

    <h2 id="chrome-extension">2. Browser Extension (Chrome Web Store &amp; Edge Add-ons)</h2>
    <p>
      <strong>CopyPasteCure — Offline CSV Rescue &amp; Sanity Checker</strong> operates 100% offline inside the local browser extension sandbox.
    </p>
    <ul class="card-list">
      <li><strong>Zero data collection:</strong> The extension collects, stores externally, transmits, or shares <strong>zero</strong> user data, zero personally identifiable information, zero browsing history, zero website content, and zero CSV file contents.</li>
      <li><strong>Zero analytics &amp; zero remote code:</strong> All analytics pixels and remote endpoints are completely disabled inside the extension build. All JavaScript, CSS, and HTML are bundled statically inside the extension package (strict MV3 CSP <code>script-src 'self'</code>).</li>
      <li><strong>Zero extra permissions:</strong> The extension requests <code>"permissions": []</code> and no host permissions. It never reads your open tabs or web pages.</li>
      <li>We do not sell or transfer user data to third parties.</li>
    </ul>

    <h2>3. Minimal Cookieless Page-Load Analytics (Web Tools Only, Optional)</h2>
    <p>
      On the hosted web pages at <code>copypastecure.github.io</code> (never inside the browser extension), pages may optionally fire a single cookieless <code>1&times;1</code> page-load pixel to a privacy-focused GoatCounter endpoint upon initial page load, recording only the page path, an optional campaign referral tag (<code>?src=</code>), document title, and referrer.
    </p>
    <ul class="card-list">
      <li>Zero third-party JavaScript trackers loaded.</li>
      <li>Zero cookies set.</li>
      <li>Never fires during CSV processing, editing, or download.</li>
      <li>Local theme preference (Light/Dark) is stored strictly in your browser’s <code>localStorage</code> under <code>cpc_theme</code> and is never transmitted over the network.</li>
    </ul>

    <h2>4. Voluntary Feedback / Stuck-CSV Form</h2>
    <p>
      If you voluntarily submit the footer feedback form (or email us at <a href="mailto:${escapeHtml(SITE.email)}">${escapeHtml(SITE.email)}</a>), only the text and optional email address you explicitly type into the form are sent (either via Web3Forms when configured, or via your own email client via <code>mailto:</code>).
    </p>
    <p>
      <strong>Please never paste real customer PII, account numbers, SSNs, or confidential bank balances</strong> into the feedback box. Describe the header column names or replace sensitive numbers with synthetic <strong>MOCK SAMPLE DATA</strong>.
    </p>

    <h2>5. Hosting &amp; Static Infrastructure</h2>
    <p>
      This static hub site and its companion web mini-tools are served as static files via GitHub Pages (<code>copypastecure.github.io</code>). GitHub Pages may collect standard web-server access logs (such as IP address and requested URL) to maintain service reliability and security under GitHub’s Privacy Statement.
    </p>

    <h2>6. Contact</h2>
    <p>
      Questions, privacy audits, or deletion requests for any email/feedback note you previously sent? Contact us directly at <a href="mailto:${escapeHtml(SITE.email)}">${escapeHtml(SITE.email)}</a>.
    </p>
  `;

  return renderLayout({
    title: 'Privacy Policy (Zero-Upload Local Tools & Extension)',
    description:
      'CopyPasteCure privacy policy: 100% browser-local & offline CSV processing for web tools and Chrome/Edge extension with zero file uploads and zero extension data collection.',
    canonicalPath: '/privacy.html',
    activeNav: 'privacy',
    bodyHtml,
  });
}

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { escapeHtml, renderLayout } from './layout.mjs';
import { SITE } from '../data/site.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_PATH = path.join(__dirname, '..', 'lib', 'ham-utc-engine.mjs');

function getBrowserEngineSource() {
  const src = fs.readFileSync(ENGINE_PATH, 'utf8');
  return src.replace(/^export\s+/gm, '');
}

export function renderHamUtcPage() {
  const canonicalPath = '/ham-log-utc-check/';
  const title = 'Pre-ADIF UTC Boundary Checker for Old Paper Logs';
  const description =
    'Free, zero-upload browser tool and spreadsheet guide for amateur radio operators converting transcribed paper logs to ADIF: verify local-to-UTC clock switches, midnight date rollovers, and unclear callsigns locally.';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: title,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (Browser-local)',
    url: `${SITE.baseUrl}${canonicalPath}`,
    description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    license: 'https://creativecommons.org/licenses/by-sa/4.0/',
  };

  const formulaUtcSerial = '=IF(ROW()<=151, (A2+B2)-($H$1/24), A2+B2)';
  const formulaQsoDate = '=TEXT(C2, "yyyymmdd")';
  const formulaTimeOn = '=TEXT(C2, "hhmm")';

  const bodyHtml = `
    <style>
      .ham-diagram-frame {
        border: 1px solid var(--border);
        border-radius: 10px;
        overflow: hidden;
        background: #f7f5ed;
        margin: 1.25rem 0 0.5rem;
      }
      .ham-diagram-frame img {
        display: block;
        width: 100%;
        height: auto;
      }
      .ham-controls {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
        gap: 0.9rem;
        margin-top: 1rem;
      }
      .ham-field label {
        display: block;
        font-size: 0.85rem;
        font-weight: 600;
        margin-bottom: 0.3rem;
      }
      .ham-field input,
      .ham-field select {
        width: 100%;
        padding: 0.5rem 0.65rem;
        border: 1px solid var(--border);
        border-radius: 6px;
        background: var(--bg);
        color: var(--text);
        font: inherit;
        font-size: 0.92rem;
      }
      .ham-textarea {
        width: 100%;
        min-height: 145px;
        padding: 0.7rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--bg);
        color: var(--text);
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.83rem;
        line-height: 1.45;
        resize: vertical;
      }
      .ham-presets {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin-top: 0.35rem;
      }
      .ham-chip {
        padding: 0.2rem 0.5rem;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--bg-soft, transparent);
        color: var(--text);
        font-size: 0.76rem;
        cursor: pointer;
      }
      .ham-chip:hover {
        border-color: var(--accent, #1d6965);
      }
      .ham-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
        gap: 0.75rem;
        margin: 1.15rem 0;
      }
      .ham-stat {
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 0.75rem 0.9rem;
        background: var(--bg);
      }
      .ham-stat-val {
        font-size: 1.45rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        line-height: 1.1;
      }
      .ham-stat-lbl {
        font-size: 0.78rem;
        color: var(--muted);
        margin-top: 0.25rem;
      }
      .ham-boundary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 0.9rem;
        margin-top: 0.75rem;
      }
      .ham-boundary-box {
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 0.9rem 1rem;
        background: var(--bg);
      }
      .ham-boundary-box.is-local {
        border-left: 4px solid #c08232;
      }
      .ham-boundary-box.is-utc {
        border-left: 4px solid #1d6965;
      }
      .ham-mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.88rem;
      }
      .ham-table-wrap {
        overflow-x: auto;
        margin-top: 0.85rem;
        border: 1px solid var(--border);
        border-radius: 8px;
      }
      .ham-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.86rem;
        font-variant-numeric: tabular-nums;
      }
      .ham-table th,
      .ham-table td {
        padding: 0.55rem 0.7rem;
        border-bottom: 1px solid var(--border);
        text-align: left;
        white-space: nowrap;
      }
      .ham-table th {
        font-size: 0.78rem;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        color: var(--muted);
      }
      .ham-table tr.is-boundary td {
        background: rgba(29, 105, 101, 0.08);
      }
      .ham-table tr.is-hold td {
        background: rgba(192, 57, 43, 0.09);
      }
      .ham-table tr.is-rst td {
        background: rgba(192, 130, 50, 0.09);
      }
      .ham-formula-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.6rem;
        padding: 0.65rem 0.85rem;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--bg);
        margin-top: 0.6rem;
      }
      .ham-hidden {
        display: none !important;
      }
    </style>

    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a> <span>/</span> <span>Pre-ADIF UTC Boundary Checker</span>
    </nav>

    <div class="eyebrow">Amateur Radio · 100% Browser-Local · No Sign-Up · CC BY-SA 4.0</div>
    <h1>${escapeHtml(title)}</h1>
    <p class="lead">
      A quick pre-ADIF check for old paper logbooks that have already been typed into Excel or CSV.
      Verify where local desk-clock pages switched to UTC, catch midnight date rollovers, and pull unclear callsigns or blank signal reports before converting to ADIF.
    </p>

    <div class="callout callout-mock">
      <strong>PRIVACY &amp; SCOPE:</strong> Everything on this page runs locally in your browser. No CSV or logbook data is uploaded anywhere. Example data pre-loaded below is 100% fictional.
    </div>

    <section class="card" aria-label="Two-row UTC check diagram" style="margin-top:1.25rem;">
      <h2 class="mt-0">The Two-Row Boundary Check</h2>
      <p class="small muted mt-0">
        When early pages of a paper logbook were kept on local time and later pages switched to UTC, applying one fixed offset to the whole spreadsheet shifts one half of the log. Inspecting the last row before the switch and the first row after it catches that mistake before ADIF export.
      </p>
      <div class="ham-diagram-frame">
        <img
          src="/assets/ham-log-clock-check.png"
          alt="Fictional example comparing Row 150 (3 Jan 1994 23:58 PST UTC-8 converting to 4 Jan 1994 07:58 UTC, QSO_DATE 19940104 TIME_ON 0758) and Row 151 (4 Jan 1994 23:57 already UTC staying 4 Jan 1994 23:57 UTC, QSO_DATE 19940104 TIME_ON 2357)."
          loading="eager"
        />
      </div>
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem; margin-top:0.5rem;">
        <span class="small muted">Diagram &amp; text licensed under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</span>
        <div class="btn-row">
          <a class="btn btn-secondary btn-sm" href="/assets/ham-log-clock-check.png" download="ham-log-clock-check.png">Download Diagram PNG</a>
          <a class="btn btn-secondary btn-sm" href="/assets/samples/ham-paper-log-1994-sample.csv" download="ham-paper-log-1994-sample.csv">Download Fictional 1994 CSV</a>
        </div>
      </div>
    </section>

    <section class="card" id="checker" aria-label="Interactive pre-ADIF CSV checker" style="margin-top:1.5rem;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.75rem;">
        <div>
          <h2 class="mt-0 mb-0">Interactive Pre-ADIF CSV Checker (Local)</h2>
          <p class="small muted mt-0 mb-0">Pre-loaded with 6 fictional 1994 rows. Upload your own CSV or paste rows below to test locally.</p>
        </div>
        <div class="btn-row">
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            Upload CSV File
            <input type="file" id="ham-file-input" accept=".csv,.txt" style="display:none;" />
          </label>
          <button type="button" class="btn btn-secondary btn-sm" id="ham-load-sample">Load 1994 Fictional Sample</button>
        </div>
      </div>

      <div style="margin-top:0.85rem;">
        <label for="ham-csv-input" class="small" style="display:block; font-weight:600; margin-bottom:0.35rem;">CSV Input (first row = column headers)</label>
        <textarea id="ham-csv-input" class="ham-textarea" spellcheck="false"></textarea>
      </div>

      <div class="ham-controls">
        <div class="ham-field">
          <label for="ham-offset">Local offset before switch (hours vs UTC)</label>
          <input id="ham-offset" type="number" step="0.5" min="-12" max="14" value="-8" />
          <div class="ham-presets">
            <button type="button" class="ham-chip" data-offset="-8">PST -8</button>
            <button type="button" class="ham-chip" data-offset="-5">EST -5</button>
            <button type="button" class="ham-chip" data-offset="1">CET +1</button>
            <button type="button" class="ham-chip" data-offset="9">JST +9</button>
          </div>
        </div>

        <div class="ham-field">
          <label for="ham-switch-row">First data row already in UTC (0 = all local)</label>
          <input id="ham-switch-row" type="number" step="1" min="0" value="4" />
          <div class="small muted" style="margin-top:0.3rem;">Data row 1 is the first QSO below the header.</div>
        </div>

        <div class="ham-field">
          <label for="ham-col-date">Date column</label>
          <select id="ham-col-date"></select>
        </div>

        <div class="ham-field">
          <label for="ham-col-time">Time column</label>
          <select id="ham-col-time"></select>
        </div>

        <div class="ham-field">
          <label for="ham-col-call">Callsign column</label>
          <select id="ham-col-call"></select>
        </div>

        <div class="ham-field">
          <label for="ham-col-rst-sent">RST Sent column (optional)</label>
          <select id="ham-col-rst-sent"></select>
        </div>

        <div class="ham-field">
          <label for="ham-col-rst-rcvd">RST Rcvd column (optional)</label>
          <select id="ham-col-rst-rcvd"></select>
        </div>
      </div>

      <div id="ham-dst-warning" class="callout callout-mock ham-hidden" style="margin-top:1rem;">
        <strong>DST CHECK REMINDER:</strong> <span id="ham-dst-text"></span>
      </div>

      <div class="ham-stats" id="ham-stats"></div>

      <div id="ham-boundary-panel" class="ham-hidden" style="margin-top:1rem;">
        <h3 class="mt-0 mb-0" style="font-size:1.05rem;">Two-Row Boundary Spotlight</h3>
        <p class="small muted mt-0 mb-0">Confirm that the row right before your switch shifted by the local offset and the row right after stayed unchanged.</p>
        <div class="ham-boundary-grid" id="ham-boundary-grid"></div>
      </div>

      <div id="ham-flags-panel" class="ham-hidden" style="margin-top:1.25rem;">
        <h3 class="mt-0 mb-0" style="font-size:1.05rem;">Rows Flagged for Paper-Log Review</h3>
        <p class="small muted mt-0 mb-0">Unclear callsigns and unparsable dates/times are held for manual review instead of guessed. Blank RST fields are advisory only (LoTW does not require RST for QSO matching).</p>
        <div class="ham-table-wrap">
          <table class="ham-table" id="ham-flags-table"></table>
        </div>
      </div>

      <div style="margin-top:1.25rem;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.6rem;">
          <h3 class="mt-0 mb-0" style="font-size:1.05rem;">Checked Output Preview</h3>
          <div class="btn-row">
            <button type="button" class="btn btn-primary btn-sm" id="ham-dl-checked">Download Checked CSV</button>
            <button type="button" class="btn btn-secondary btn-sm" id="ham-dl-flags">Download Flags CSV</button>
          </div>
        </div>
        <div class="ham-table-wrap">
          <table class="ham-table" id="ham-preview-table"></table>
        </div>
      </div>
    </section>

    <section class="card" id="formulas" aria-label="Excel and Google Sheets formulas" style="margin-top:1.5rem;">
      <h2 class="mt-0">Prefer Excel, LibreOffice Calc, or Google Sheets?</h2>
      <p class="small muted mt-0">
        You can run the exact same split-range conversion right inside your spreadsheet. Assume Column <code>A</code> holds the date, Column <code>B</code> holds the time, cell <code>$H$1</code> holds your signed UTC offset (<code>-8</code> for PST, <code>+9</code> for JST), and row <code>152</code> is the first row already logged in UTC (rows 2–151 are local):
      </p>

      <div class="ham-formula-row">
        <div>
          <div class="small" style="font-weight:600;">1. Combined UTC timestamp (put in C2 and fill down)</div>
          <code class="ham-mono" id="f-serial">${escapeHtml(formulaUtcSerial)}</code>
        </div>
        <button type="button" class="btn btn-secondary btn-sm ham-copy-btn" data-copy-target="f-serial">Copy Formula</button>
      </div>

      <div class="ham-formula-row">
        <div>
          <div class="small" style="font-weight:600;">2. ADIF QSO_DATE (YYYYMMDD, put in D2)</div>
          <code class="ham-mono" id="f-date">${escapeHtml(formulaQsoDate)}</code>
        </div>
        <button type="button" class="btn btn-secondary btn-sm ham-copy-btn" data-copy-target="f-date">Copy Formula</button>
      </div>

      <div class="ham-formula-row">
        <div>
          <div class="small" style="font-weight:600;">3. ADIF TIME_ON (HHMM, put in E2)</div>
          <code class="ham-mono" id="f-time">${escapeHtml(formulaTimeOn)}</code>
        </div>
        <button type="button" class="btn btn-secondary btn-sm ham-copy-btn" data-copy-target="f-time">Copy Formula</button>
      </div>

      <p class="small muted" style="margin-top:0.85rem; margin-bottom:0;">
        Notice the minus sign before <code>($H$1/24)</code>: subtracting <code>-8/24</code> adds 8 hours to PST (rolling 23:58 forward to next-day 07:58 UTC), while subtracting <code>+9/24</code> subtracts 9 hours from JST (rolling 02:30 back to previous-day 17:30 UTC).
      </p>
    </section>

    <section class="card" id="limits" aria-label="Scope, limitations, and license" style="margin-top:1.5rem;">
      <h2 class="mt-0">Scope &amp; What Still Needs the Paper Page</h2>
      <ul class="card-list">
        <li><strong>Already transcribed logs only:</strong> This page does not scan or OCR handwritten paper logbooks. It checks spreadsheets once QSOs are typed into rows.</li>
        <li><strong>Fixed offset per range, not automatic historical DST:</strong> If a multi-year local-time log spans spring and fall Daylight Saving Time transitions, split those seasonal ranges before converting or verify each transition row manually.</li>
        <li><strong>No silent callsign or date guessing:</strong> Ambiguous numeric dates like <code>03/04/1994</code> (MM/DD vs DD/MM) and callsigns with <code>?</code> or smudges are flagged so you can check the original page.</li>
        <li><strong>No ADIF signing or LoTW upload:</strong> Export the verified <code>QSO_DATE</code> and <code>TIME_ON</code> columns into your preferred CSV-to-ADIF converter or logging software, then sign and upload through TQSL as usual.</li>
      </ul>
      <p class="small muted" style="margin-top:0.85rem; margin-bottom:0;">
        Built by a software developer (not a licensed amateur radio operator) as a free, zero-upload browser utility. If your old paper log uses a column layout or date quirk this checker misses, drop a fictional 3-row example in the feedback form below. Text and diagram are available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.
      </p>
    </section>
  `;

  const engineSource = getBrowserEngineSource();

  const extraScript = `<script>
(function() {
${engineSource}

  var state = {
    parsed: { headers: [], records: [] },
    mapping: { date: -1, time: -1, call: -1, rstSent: -1, rstRcvd: -1 },
    lastOutput: null,
  };

  function el(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fillSelect(selectEl, headers, selectedIdx, optionalLabel) {
    var html = '';
    if (optionalLabel) {
      html += '<option value="-1">' + esc(optionalLabel) + '</option>';
    }
    for (var i = 0; i < headers.length; i += 1) {
      var sel = i === selectedIdx ? ' selected' : '';
      html += '<option value="' + i + '"' + sel + '>' + esc(headers[i]) + '</option>';
    }
    selectEl.innerHTML = html;
  }

  function syncMappingFromSelects() {
    state.mapping = {
      date: Number(el('ham-col-date').value),
      time: Number(el('ham-col-time').value),
      call: Number(el('ham-col-call').value),
      rstSent: Number(el('ham-col-rst-sent').value),
      rstRcvd: Number(el('ham-col-rst-rcvd').value),
    };
  }

  function renderResults() {
    var offsetVal = el('ham-offset').value;
    var switchVal = el('ham-switch-row').value;
    var out = runHamUtcCheck({
      headers: state.parsed.headers,
      records: state.parsed.records,
      mapping: state.mapping,
      localOffsetHours: offsetVal === '' ? 0 : Number(offsetVal),
      firstUtcRowIndex: switchVal === '' ? 0 : Number(switchVal),
    });
    state.lastOutput = out;

    var s = out.summary;
    el('ham-stats').innerHTML =
      '<div class="ham-stat"><div class="ham-stat-val">' + s.totalRows + '</div><div class="ham-stat-lbl">Total QSO rows</div></div>' +
      '<div class="ham-stat"><div class="ham-stat-val">' + s.localCount + ' / ' + s.utcCount + '</div><div class="ham-stat-lbl">Local shifted / Already UTC</div></div>' +
      '<div class="ham-stat"><div class="ham-stat-val">' + s.rolloverCount + '</div><div class="ham-stat-lbl">Midnight date rollovers</div></div>' +
      '<div class="ham-stat"><div class="ham-stat-val">' + s.holdCount + '</div><div class="ham-stat-lbl">Hold flags (call / date-time)</div></div>' +
      '<div class="ham-stat"><div class="ham-stat-val">' + s.advisoryCount + '</div><div class="ham-stat-lbl">Advisory flags (blank RST)</div></div>';

    var dstBox = el('ham-dst-warning');
    if (s.dstMonthLocalCount > 0) {
      el('ham-dst-text').textContent =
        s.dstMonthLocalCount +
        ' local-clock row(s) fall between March and November. A single fixed offset does not adjust for Daylight Saving Time (for example, PDT UTC-7 vs PST UTC-8); double-check seasonal boundaries.';
      dstBox.classList.remove('ham-hidden');
    } else {
      dstBox.classList.add('ham-hidden');
    }

    var bPanel = el('ham-boundary-panel');
    if (out.boundaryBefore && out.boundaryAfter) {
      var b1 = out.boundaryBefore;
      var b2 = out.boundaryAfter;
      var delta1 = b1.dayDelta > 0 ? ' (+1 day)' : b1.dayDelta < 0 ? ' (-1 day)' : ' (same day)';
      var delta2 = b2.dayDelta > 0 ? ' (+1 day)' : b2.dayDelta < 0 ? ' (-1 day)' : ' (same day)';
      el('ham-boundary-grid').innerHTML =
        '<div class="ham-boundary-box is-local">' +
          '<div class="small muted">Last row BEFORE switch · Data row #' + b1.dataRowNo + ' (Sheet row ' + b1.spreadsheetRowNo + ')</div>' +
          '<div style="font-weight:700; margin-top:0.25rem;">' + esc(b1.rawCall || '(no call)') + ' · ' + esc(b1.rawDate) + ' ' + esc(b1.rawTime) + ' · ' + esc(b1.clockMode) + '</div>' +
          '<div class="ham-mono" style="margin-top:0.35rem;">&rarr; QSO_DATE <strong>' + esc(b1.qsoDate || 'HOLD') + '</strong> · TIME_ON <strong>' + esc(b1.timeOn || 'HOLD') + '</strong>' + esc(delta1) + '</div>' +
        '</div>' +
        '<div class="ham-boundary-box is-utc">' +
          '<div class="small muted">First row AFTER switch · Data row #' + b2.dataRowNo + ' (Sheet row ' + b2.spreadsheetRowNo + ')</div>' +
          '<div style="font-weight:700; margin-top:0.25rem;">' + esc(b2.rawCall || '(no call)') + ' · ' + esc(b2.rawDate) + ' ' + esc(b2.rawTime) + ' · ' + esc(b2.clockMode) + '</div>' +
          '<div class="ham-mono" style="margin-top:0.35rem;">&rarr; QSO_DATE <strong>' + esc(b2.qsoDate || 'HOLD') + '</strong> · TIME_ON <strong>' + esc(b2.timeOn || 'HOLD') + '</strong>' + esc(delta2) + '</div>' +
        '</div>';
      bPanel.classList.remove('ham-hidden');
    } else {
      bPanel.classList.add('ham-hidden');
    }

    var flagged = out.results.filter(function(r) { return r.flags.length > 0; });
    var fPanel = el('ham-flags-panel');
    if (flagged.length > 0) {
      var fRows = '<thead><tr><th>Data Row</th><th>Callsign</th><th>Input Date / Time</th><th>Status</th><th>Reason</th></tr></thead><tbody>';
      for (var i = 0; i < flagged.length; i += 1) {
        var fr = flagged[i];
        var cls = fr.status === 'HOLD' ? 'is-hold' : 'is-rst';
        var badge = fr.status === 'HOLD' ? '<span class="badge badge-danger">HOLD</span>' : '<span class="badge badge-warn">REVIEW RST</span>';
        var reasons = fr.flags.map(function(fl) { return fl.reason; }).join('; ');
        fRows += '<tr class="' + cls + '"><td>#' + fr.dataRowNo + '</td><td class="ham-mono">' + esc(fr.rawCall) + '</td><td class="ham-mono">' + esc(fr.rawDate + ' ' + fr.rawTime) + '</td><td>' + badge + '</td><td style="white-space:normal;">' + esc(reasons) + '</td></tr>';
      }
      fRows += '</tbody>';
      el('ham-flags-table').innerHTML = fRows;
      fPanel.classList.remove('ham-hidden');
    } else {
      fPanel.classList.add('ham-hidden');
    }

    var maxPreview = Math.min(out.results.length, 100);
    var pRows = '<thead><tr><th>#</th><th>Callsign</th><th>Input Date / Time</th><th>Clock Rule</th><th>QSO_DATE</th><th>TIME_ON</th><th>Shift</th><th>Status</th></tr></thead><tbody>';
    for (var j = 0; j < maxPreview; j += 1) {
      var r = out.results[j];
      var isBoundaryRow = (out.boundaryBefore && r.dataRowNo === out.boundaryBefore.dataRowNo) || (out.boundaryAfter && r.dataRowNo === out.boundaryAfter.dataRowNo);
      var rCls = r.status === 'HOLD' ? 'is-hold' : r.status === 'REVIEW_RST' ? 'is-rst' : isBoundaryRow ? 'is-boundary' : '';
      var shiftText = r.qsoDate ? (r.dayDelta > 0 ? '+1 day' : r.dayDelta < 0 ? '-1 day' : 'Same day') : '—';
      var stBadge = r.status === 'HOLD'
        ? '<span class="badge badge-danger">HOLD</span>'
        : r.status === 'REVIEW_RST'
          ? '<span class="badge badge-warn">REVIEW RST</span>'
          : '<span class="badge badge-pass">OK</span>';
      pRows += '<tr class="' + rCls + '">' +
        '<td>' + r.dataRowNo + '</td>' +
        '<td class="ham-mono">' + esc(r.normalizedCall || r.rawCall) + '</td>' +
        '<td class="ham-mono">' + esc(r.rawDate + ' ' + r.rawTime) + '</td>' +
        '<td>' + esc(r.clockMode) + '</td>' +
        '<td class="ham-mono"><strong>' + esc(r.qsoDate || '—') + '</strong></td>' +
        '<td class="ham-mono"><strong>' + esc(r.timeOn || '—') + '</strong></td>' +
        '<td>' + esc(shiftText) + '</td>' +
        '<td>' + stBadge + '</td>' +
      '</tr>';
    }
    if (out.results.length > maxPreview) {
      pRows += '<tr><td colspan="8" class="small muted">Showing first 100 of ' + out.results.length + ' rows. Download Checked CSV for the complete file.</td></tr>';
    }
    pRows += '</tbody>';
    el('ham-preview-table').innerHTML = pRows;
  }

  function loadCsvText(text, isSample) {
    el('ham-csv-input').value = text;
    state.parsed = parseCsv(text);
    state.mapping = detectColumns(state.parsed.headers);
    fillSelect(el('ham-col-date'), state.parsed.headers, state.mapping.date, '(Select date column)');
    fillSelect(el('ham-col-time'), state.parsed.headers, state.mapping.time, '(Select time column)');
    fillSelect(el('ham-col-call'), state.parsed.headers, state.mapping.call, '(None)');
    fillSelect(el('ham-col-rst-sent'), state.parsed.headers, state.mapping.rstSent, '(None)');
    fillSelect(el('ham-col-rst-rcvd'), state.parsed.headers, state.mapping.rstRcvd, '(None)');
    if (isSample) {
      el('ham-offset').value = '-8';
      el('ham-switch-row').value = '4';
    }
    renderResults();
  }

  function downloadCsv(filename, content) {
    var blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
  }

  el('ham-load-sample').addEventListener('click', function() {
    loadCsvText(SAMPLE_HAM_CSV, true);
  });

  el('ham-file-input').addEventListener('change', function(evt) {
    var file = evt.target.files && evt.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function() {
      loadCsvText(String(reader.result || ''), false);
    };
    reader.readAsText(file);
  });

  el('ham-csv-input').addEventListener('input', function() {
    loadCsvText(el('ham-csv-input').value, false);
  });

  ['ham-offset', 'ham-switch-row'].forEach(function(id) {
    el(id).addEventListener('input', renderResults);
  });

  ['ham-col-date', 'ham-col-time', 'ham-col-call', 'ham-col-rst-sent', 'ham-col-rst-rcvd'].forEach(function(id) {
    el(id).addEventListener('change', function() {
      syncMappingFromSelects();
      renderResults();
    });
  });

  document.querySelectorAll('.ham-chip').forEach(function(btn) {
    btn.addEventListener('click', function() {
      el('ham-offset').value = btn.getAttribute('data-offset');
      renderResults();
    });
  });

  el('ham-dl-checked').addEventListener('click', function() {
    if (!state.lastOutput) return;
    downloadCsv('ham-log-utc-checked.csv', buildCheckedCsv(state.lastOutput));
  });

  el('ham-dl-flags').addEventListener('click', function() {
    if (!state.lastOutput) return;
    downloadCsv('ham-log-review-flags.csv', buildFlagsCsv(state.lastOutput));
  });

  document.querySelectorAll('.ham-copy-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var target = el(btn.getAttribute('data-copy-target'));
      if (!target || !navigator.clipboard) return;
      navigator.clipboard.writeText(target.textContent || '').then(function() {
        var orig = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(function() { btn.textContent = orig; }, 1200);
      });
    });
  });

  // Auto-load fictional 1994 sample on initial view so visitors see live behavior immediately.
  loadCsvText(SAMPLE_HAM_CSV, true);
})();
</script>`;

  return renderLayout({
    title,
    description,
    canonicalPath,
    activeNav: '',
    bodyHtml,
    jsonLd,
    extraScript,
  });
}

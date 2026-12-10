// Deterministic Pre-ADIF UTC boundary & sanity-check engine for transcribed paper ham logs.
// Pure ES module with zero external dependencies (runs identically in Node tests and browser).

export const SAMPLE_HAM_CSV = `row_no,date,time,callsign,band,mode,rst_sent,rst_rcvd,note
148,1994-01-03,20:15,W7XAA,40m,CW,599,579,Winter evening QSO (fictional)
149,1994-01-03,22:40,K7?AB,80m,SSB,59,59,Ink smudge on third character
150,1994-01-03,23:58,JA2XAB,20m,SSB,59,59,Last row on desk clock (PST UTC-8)
151,1994-01-04,23:57,JA3XAC,20m,CW,599,,First row after switching clock to UTC
152,1994-01-05,00:12,G3XAD,40m,CW,579,559,Logged directly in UTC
153,1994-01-05,01:05,VE7XAE,40m,SSB,59,59,Logged directly in UTC`;

export function parseCsv(text) {
  const cleaned = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (cleaned[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const nonEmpty = rows.filter((r) => r.some((cell) => String(cell).trim() !== ''));
  if (nonEmpty.length === 0) return { headers: [], records: [] };

  const headers = nonEmpty[0].map((h, idx) => String(h).trim() || `col_${idx + 1}`);
  const records = nonEmpty.slice(1).map((r) => {
    const out = [];
    for (let i = 0; i < headers.length; i += 1) {
      out.push(r[i] !== undefined ? String(r[i]).trim() : '');
    }
    return out;
  });

  return { headers, records };
}

export function detectColumns(headers) {
  const lower = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim());
  const pick = (patterns) => {
    for (const pat of patterns) {
      const idx = lower.findIndex((h) => pat.test(h));
      if (idx !== -1) return idx;
    }
    return -1;
  };

  return {
    date: pick([/^qso date$/, /^date$/, /date/, /^on my page$/]),
    time: pick([/^time on$/, /^time$/, /time/, /^clock$/]),
    call: pick([/^callsign$/, /^call$/, /call/, /^heard from$/, /^station$/]),
    rstSent: pick([/^rst sent$/, /^sent$/, /rst.*sent/]),
    rstRcvd: pick([/^rst rcvd$/, /^rst received$/, /^rcvd$/, /^heard$/, /rst.*(rcvd|rec)/]),
  };
}

const MONTHS = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

function isValidCalendarDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

export function parseStrictDate(raw) {
  const s = String(raw || '').trim();
  if (!s) return { ok: false, reason: 'Missing date' };

  // ISO: YYYY-MM-DD or YYYY/MM/DD
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (isValidCalendarDate(y, mo, d)) return { ok: true, year: y, month: mo, day: d };
    return { ok: false, reason: `Invalid calendar date "${s}"` };
  }

  // ADIF compact: YYYYMMDD
  m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (isValidCalendarDate(y, mo, d)) return { ok: true, year: y, month: mo, day: d };
    return { ok: false, reason: `Invalid YYYYMMDD date "${s}"` };
  }

  // Named month: "3 Jan 1994" or "03-Jan-1994"
  m = s.match(/^(\d{1,2})[\s-]+([A-Za-z]{3,9})[\s,-]+(\d{4})$/);
  if (m) {
    const d = Number(m[1]);
    const mo = MONTHS[m[2].toLowerCase()];
    const y = Number(m[3]);
    if (mo && isValidCalendarDate(y, mo, d)) return { ok: true, year: y, month: mo, day: d };
    return { ok: false, reason: `Invalid date "${s}"` };
  }

  // Named month first: "Jan 3, 1994" or "January 3 1994"
  m = s.match(/^([A-Za-z]{3,9})[\s-]+(\d{1,2})[\s,]+(\d{4})$/);
  if (m) {
    const mo = MONTHS[m[1].toLowerCase()];
    const d = Number(m[2]);
    const y = Number(m[3]);
    if (mo && isValidCalendarDate(y, mo, d)) return { ok: true, year: y, month: mo, day: d };
    return { ok: false, reason: `Invalid date "${s}"` };
  }

  // Explicitly refuse ambiguous slash/dash numeric dates like 03/04/1994
  if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(s)) {
    return {
      ok: false,
      reason: `Ambiguous numeric date "${s}" (MM/DD vs DD/MM); use YYYY-MM-DD`,
    };
  }

  return { ok: false, reason: `Unrecognized date "${s}"` };
}

export function parseStrictTime(raw) {
  const s = String(raw || '').trim().replace(/\s*UTC$/i, '').replace(/Z$/i, '');
  if (!s) return { ok: false, reason: 'Missing time' };

  // HH:MM or HH:MM:SS
  let m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (m) {
    const hh = Number(m[1]);
    const mm = Number(m[2]);
    const ss = m[3] !== undefined ? Number(m[3]) : 0;
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59 && ss >= 0 && ss <= 59) {
      return { ok: true, hour: hh, minute: mm, second: ss };
    }
    return { ok: false, reason: `Out-of-range time "${s}"` };
  }

  // Compact 4-digit HHMM (e.g. 0758, 2357) or 3-digit HMM (e.g. 758)
  m = s.match(/^(\d{3,4})$/);
  if (m) {
    const padded = m[1].padStart(4, '0');
    const hh = Number(padded.slice(0, 2));
    const mm = Number(padded.slice(2, 4));
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
      return { ok: true, hour: hh, minute: mm, second: 0 };
    }
    return { ok: false, reason: `Out-of-range time "${s}"` };
  }

  return { ok: false, reason: `Unrecognized time "${s}"` };
}

export function validateCallsign(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (!s) return { ok: false, code: 'AMBIGUOUS_CALL', reason: 'Blank callsign' };
  if (/[?*\s]/.test(s)) {
    return { ok: false, code: 'AMBIGUOUS_CALL', reason: `Unclear callsign "${raw}"` };
  }
  if (!/^[A-Z0-9/-]{3,16}$/.test(s) || !/[A-Z]/.test(s) || !/[0-9]/.test(s)) {
    return { ok: false, code: 'AMBIGUOUS_CALL', reason: `Unusual callsign "${raw}"` };
  }
  return { ok: true, normalized: s };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function pad4(n) {
  return String(n).padStart(4, '0');
}

export function convertToUtc(dateObj, timeObj, offsetHours) {
  // offsetHours is local minus UTC (e.g., PST = -8, JST = +9, IST = +5.5).
  // Therefore UTC = local - offsetHours.
  const localMs = Date.UTC(
    dateObj.year,
    dateObj.month - 1,
    dateObj.day,
    timeObj.hour,
    timeObj.minute,
    timeObj.second || 0
  );
  const offsetMs = Math.round(offsetHours * 60) * 60 * 1000;
  const utcMs = localMs - offsetMs;
  const utc = new Date(utcMs);

  const localDayMs = Date.UTC(dateObj.year, dateObj.month - 1, dateObj.day);
  const utcDayMs = Date.UTC(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
  const dayDelta = Math.round((utcDayMs - localDayMs) / 86400000);

  const qsoDate = `${pad4(utc.getUTCFullYear())}${pad2(utc.getUTCMonth() + 1)}${pad2(utc.getUTCDate())}`;
  const timeOn = `${pad2(utc.getUTCHours())}${pad2(utc.getUTCMinutes())}`;
  const readableUtc = `${pad4(utc.getUTCFullYear())}-${pad2(utc.getUTCMonth() + 1)}-${pad2(utc.getUTCDate())} ${pad2(utc.getUTCHours())}:${pad2(utc.getUTCMinutes())} UTC`;

  return { qsoDate, timeOn, readableUtc, dayDelta };
}

export function runHamUtcCheck({ headers, records, mapping, localOffsetHours, firstUtcRowIndex }) {
  // firstUtcRowIndex is 1-based data row index (1 = first contact row after header).
  // If firstUtcRowIndex <= 1: all rows are already UTC.
  // If firstUtcRowIndex > records.length (or null/0 for "none"): all rows use localOffsetHours.
  const offset = Number(localOffsetHours);
  const validOffset = Number.isFinite(offset) && offset >= -12 && offset <= 14;
  const switchRow =
    firstUtcRowIndex === null || firstUtcRowIndex === '' || Number(firstUtcRowIndex) <= 0
      ? records.length + 1
      : Math.floor(Number(firstUtcRowIndex));

  const results = [];
  let localCount = 0;
  let utcCount = 0;
  let rolloverCount = 0;
  let holdCount = 0;
  let advisoryCount = 0;
  let dstMonthLocalCount = 0;

  for (let i = 0; i < records.length; i += 1) {
    const dataRowNo = i + 1;
    const rec = records[i];
    const rawDate = mapping.date >= 0 ? rec[mapping.date] || '' : '';
    const rawTime = mapping.time >= 0 ? rec[mapping.time] || '' : '';
    const rawCall = mapping.call >= 0 ? rec[mapping.call] || '' : '';
    const rawRstSent = mapping.rstSent >= 0 ? rec[mapping.rstSent] || '' : null;
    const rawRstRcvd = mapping.rstRcvd >= 0 ? rec[mapping.rstRcvd] || '' : null;

    const isLocalRow = dataRowNo < switchRow;
    const appliedOffset = isLocalRow ? offset : 0;
    if (isLocalRow) localCount += 1;
    else utcCount += 1;

    const flags = [];
    const dRes = parseStrictDate(rawDate);
    const tRes = parseStrictTime(rawTime);

    let qsoDate = '';
    let timeOn = '';
    let readableUtc = '';
    let dayDelta = 0;

    if (!validOffset && isLocalRow) {
      flags.push({ severity: 'hold', code: 'INVALID_OFFSET', reason: 'UTC offset must be between -12 and +14 hours' });
    } else if (!dRes.ok || !tRes.ok) {
      if (!dRes.ok) flags.push({ severity: 'hold', code: 'INVALID_DATETIME', reason: dRes.reason });
      if (!tRes.ok) flags.push({ severity: 'hold', code: 'INVALID_DATETIME', reason: tRes.reason });
    } else {
      if (isLocalRow && dRes.month >= 3 && dRes.month <= 11 && offset !== 0) {
        dstMonthLocalCount += 1;
      }
      const conv = convertToUtc(dRes, tRes, appliedOffset);
      qsoDate = conv.qsoDate;
      timeOn = conv.timeOn;
      readableUtc = conv.readableUtc;
      dayDelta = conv.dayDelta;
      if (dayDelta !== 0) rolloverCount += 1;
    }

    let normalizedCall = rawCall.toUpperCase();
    if (mapping.call >= 0) {
      const cRes = validateCallsign(rawCall);
      if (!cRes.ok) {
        flags.push({ severity: 'hold', code: cRes.code, reason: cRes.reason });
      } else {
        normalizedCall = cRes.normalized;
      }
    }

    if (mapping.rstSent >= 0 && rawRstSent === '') {
      flags.push({
        severity: 'advisory',
        code: 'MISSING_RST',
        reason: 'Blank RST_SENT (optional for LoTW, verify paper log if desired)',
      });
    }
    if (mapping.rstRcvd >= 0 && rawRstRcvd === '') {
      flags.push({
        severity: 'advisory',
        code: 'MISSING_RST',
        reason: 'Blank RST_RCVD (optional for LoTW, verify paper log if desired)',
      });
    }

    const hasHold = flags.some((f) => f.severity === 'hold');
    const hasAdvisory = !hasHold && flags.some((f) => f.severity === 'advisory');
    if (hasHold) holdCount += 1;
    if (hasAdvisory) advisoryCount += 1;

    results.push({
      dataRowNo,
      spreadsheetRowNo: dataRowNo + 1,
      rawRecord: rec,
      rawDate,
      rawTime,
      rawCall,
      normalizedCall,
      clockMode: isLocalRow ? `Local (UTC${offset >= 0 ? '+' : ''}${offset})` : 'Already UTC',
      isLocalRow,
      qsoDate,
      timeOn,
      readableUtc,
      dayDelta,
      flags,
      status: hasHold ? 'HOLD' : hasAdvisory ? 'REVIEW_RST' : 'OK',
    });
  }

  const hasBoundary = switchRow > 1 && switchRow <= records.length;
  const boundaryBefore = hasBoundary ? results[switchRow - 2] : null;
  const boundaryAfter = hasBoundary ? results[switchRow - 1] : null;

  return {
    headers,
    results,
    summary: {
      totalRows: records.length,
      localCount,
      utcCount,
      rolloverCount,
      holdCount,
      advisoryCount,
      okCount: records.length - holdCount - advisoryCount,
      dstMonthLocalCount,
      hasBoundary,
      switchRow,
    },
    boundaryBefore,
    boundaryAfter,
  };
}

function csvEscape(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function buildCheckedCsv(checkOutput) {
  const outHeaders = [
    ...checkOutput.headers,
    'CLOCK_RULE',
    'QSO_DATE',
    'TIME_ON',
    'CHECK_STATUS',
    'CHECK_NOTES',
  ];
  const lines = [outHeaders.map(csvEscape).join(',')];
  for (const r of checkOutput.results) {
    const notes = r.flags.map((f) => `${f.code}: ${f.reason}`).join(' | ');
    const cols = [
      ...r.rawRecord,
      r.clockMode,
      r.qsoDate,
      r.timeOn,
      r.status,
      notes,
    ];
    lines.push(cols.map(csvEscape).join(','));
  }
  return `${lines.join('\n')}\n`;
}

export function buildFlagsCsv(checkOutput) {
  const outHeaders = ['DATA_ROW', 'SHEET_ROW', 'CALLSIGN', 'RAW_DATE', 'RAW_TIME', 'STATUS', 'FLAGS'];
  const lines = [outHeaders.map(csvEscape).join(',')];
  for (const r of checkOutput.results) {
    if (r.flags.length === 0) continue;
    const notes = r.flags.map((f) => `${f.code}: ${f.reason}`).join(' | ');
    lines.push(
      [r.dataRowNo, r.spreadsheetRowNo, r.rawCall, r.rawDate, r.rawTime, r.status, notes]
        .map(csvEscape)
        .join(',')
    );
  }
  return `${lines.join('\n')}\n`;
}

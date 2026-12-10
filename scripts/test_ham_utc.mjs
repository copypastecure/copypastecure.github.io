#!/usr/bin/env node
import assert from 'node:assert/strict';
import {
  SAMPLE_HAM_CSV,
  parseCsv,
  detectColumns,
  parseStrictDate,
  parseStrictTime,
  convertToUtc,
  validateCallsign,
  runHamUtcCheck,
  buildCheckedCsv,
  buildFlagsCsv,
} from '../src/lib/ham-utc-engine.mjs';

// 1. Sample CSV + PST (-8) -> UTC boundary switch at data row 4 (row_no 151)
{
  const parsed = parseCsv(SAMPLE_HAM_CSV);
  assert.equal(parsed.records.length, 6);
  const map = detectColumns(parsed.headers);
  assert.equal(map.date, 1);
  assert.equal(map.time, 2);
  assert.equal(map.call, 3);
  assert.equal(map.rstSent, 6);
  assert.equal(map.rstRcvd, 7);

  const out = runHamUtcCheck({
    headers: parsed.headers,
    records: parsed.records,
    mapping: map,
    localOffsetHours: -8,
    firstUtcRowIndex: 4,
  });

  assert.equal(out.summary.totalRows, 6);
  assert.equal(out.summary.localCount, 3);
  assert.equal(out.summary.utcCount, 3);
  assert.equal(out.summary.holdCount, 1); // K7?AB
  assert.equal(out.summary.advisoryCount, 1); // JA3XAC missing rst_rcvd
  assert.equal(out.summary.rolloverCount, 3); // 20:15, 22:40, 23:58 PST all roll over to 1994-01-04 UTC
  assert.equal(out.summary.dstMonthLocalCount, 0); // January = winter

  // Exact boundary check: Row 150 (dataRowNo 3) vs Row 151 (dataRowNo 4)
  assert.equal(out.boundaryBefore.qsoDate, '19940104');
  assert.equal(out.boundaryBefore.timeOn, '0758');
  assert.equal(out.boundaryBefore.dayDelta, 1);
  assert.equal(out.boundaryAfter.qsoDate, '19940104');
  assert.equal(out.boundaryAfter.timeOn, '2357');
  assert.equal(out.boundaryAfter.dayDelta, 0);

  const checkedCsv = buildCheckedCsv(out);
  assert.ok(checkedCsv.includes('QSO_DATE,TIME_ON,CHECK_STATUS,CHECK_NOTES'));
  assert.ok(checkedCsv.includes('19940104,0758,OK'));
  assert.ok(checkedCsv.includes('AMBIGUOUS_CALL'));

  const flagsCsv = buildFlagsCsv(out);
  const flagLines = flagsCsv.trim().split('\n');
  assert.equal(flagLines.length, 3); // header + K7?AB + JA3XAC
}

// 2. Positive offset backward rollover (JST UTC+9: 1994-01-01 02:30 -> 1993-12-31 17:30 UTC)
{
  const d = parseStrictDate('1 Jan 1994');
  const t = parseStrictTime('02:30');
  assert.equal(d.ok, true);
  assert.equal(t.ok, true);
  const u = convertToUtc(d, t, 9);
  assert.equal(u.qsoDate, '19931231');
  assert.equal(u.timeOn, '1730');
  assert.equal(u.dayDelta, -1);
}

// 3. Half-hour offset (IST UTC+5.5: 1996-03-01 02:15 -> 1996-02-29 20:45 UTC leap year!)
{
  const d = parseStrictDate('1996-03-01');
  const t = parseStrictTime('0215');
  const u = convertToUtc(d, t, 5.5);
  assert.equal(u.qsoDate, '19960229');
  assert.equal(u.timeOn, '2045');
  assert.equal(u.dayDelta, -1);
}

// 4. Refuse ambiguous numeric slash dates & invalid times
{
  assert.equal(parseStrictDate('03/04/1994').ok, false);
  assert.equal(parseStrictDate('1994-02-29').ok, false); // 1994 not leap year
  assert.equal(parseStrictTime('25:10').ok, false);
  assert.equal(parseStrictTime('14:60').ok, false);
}

// 5. Callsign validation & DST reminder trigger
{
  assert.equal(validateCallsign('W1AW/7').ok, true);
  assert.equal(validateCallsign('K7?AB').ok, false);
  assert.equal(validateCallsign('   ').ok, false);

  const summerCsv = `date,time,callsign\n1994-06-15,21:00,W7XAA`;
  const parsed = parseCsv(summerCsv);
  const out = runHamUtcCheck({
    headers: parsed.headers,
    records: parsed.records,
    mapping: detectColumns(parsed.headers),
    localOffsetHours: -8,
    firstUtcRowIndex: 0,
  });
  assert.equal(out.summary.dstMonthLocalCount, 1);
}

console.log('ALL HAM UTC ENGINE TESTS PASSED (5/5 suites)');

export const SITE = {
  brand: 'CopyPasteCure',
  tagline: 'Zero-upload browser tools & deterministic CSV playbooks for bookkeeping and back-office ops.',
  email: 'copypastecure@gmail.com',
  baseUrl: (process.env.SITE_URL || 'https://copypastecure.github.io').replace(/\/+$/, ''),
  repoUrl: 'https://github.com/copypastecure',
  buildDate: '2026-12-08',
};

export const TOOLS = {
  'payout-splitter': {
    id: 'payout-splitter',
    name: 'Payout Splitter',
    shortName: 'Payout Splitter',
    url: 'https://copypastecure.github.io/payout-splitter/',
    badge: 'Bookkeeping & Gateways',
    headline: 'Split Stripe & PayPal payout batches into balanced QuickBooks/Xero journal CSVs',
    summary:
      'Runs 100% in your browser with integer-cent arithmetic. Separates gross sales, fees, refunds, disputes, and FX differences, and halts ambiguous rows in a Human Review Queue instead of silently guessing.',
    highlights: [
      'Integer minor-unit math — zero floating-point penny drift',
      'Explicit Human Review Queue for mixed memos, FX gaps, and partial refunds',
      'Exports balanced QuickBooks Online & Xero journal CSVs locally',
    ],
    ctaLabel: 'Open Payout Splitter (Free & Local)',
  },
  'bank-csv-to-qbo': {
    id: 'bank-csv-to-qbo',
    name: 'Bank CSV to QBO',
    shortName: 'Bank CSV to QBO',
    url: 'https://copypastecure.github.io/bank-csv-to-qbo/',
    badge: 'Bank Feeds & Imports',
    headline: 'Normalize messy bank & credit card CSVs for QuickBooks and Xero import',
    summary:
      'Fixes reversed credit card signs, accounting parentheses negatives like ($42.50), pending/memo rows, 3-column vs 4-column mismatches, and duplicate rows before QuickBooks rejects or corrupts your feed.',
    highlights: [
      'Converts 3-column and 4-column QuickBooks CSV layouts cleanly',
      'Normalizes ($123.45) parentheses, currency symbols, and flipped card signs',
      'Quarantines Pending rows and potential duplicates before export',
    ],
    ctaLabel: 'Open Bank CSV to QBO (Free & Local)',
  },
  'csv-rescue-kit': {
    id: 'csv-rescue-kit',
    name: 'CSV Rescue Kit',
    shortName: 'CSV Rescue Kit',
    url: 'https://copypastecure.github.io/csv-rescue-kit/',
    badge: 'Encoding & Spreadsheets',
    headline: 'Repair garbled Shift-JIS, dropped leading zeros, multiline breaks & invisible spaces',
    summary:
      'Rescues broken Shopify, eBay, Rakuten, Yamato B2, and Excel CSV exports entirely on-device. Preserves ZIP/SKU leading zeros, transcodes Shift-JIS/UTF-8 BOM, strips NBSP characters, and deduplicates locally.',
    highlights: [
      'Preserves leading zeros on ZIP codes, SKUs, and UPCs with safe text quoting',
      'Fixes Shift-JIS / UTF-8 BOM mojibake and broken multiline note rows',
      'Strips invisible NBSP / trailing spaces that make Excel SUM() return 0',
    ],
    ctaLabel: 'Open CSV Rescue Kit (Free & Local)',
  },
};

export const CATEGORIES = {
  payout: {
    id: 'payout',
    label: 'Payouts & Bookkeeping',
    shortLabel: 'Payout & Journal',
    toolId: 'payout-splitter',
    description:
      'Workarounds and checklists for Stripe, PayPal, Square sync failures, clearing-account drift, FX spreads, and free local alternatives to paid connectors.',
  },
  bank: {
    id: 'bank',
    label: 'Bank & Card CSV Imports',
    shortLabel: 'Bank CSV',
    toolId: 'bank-csv-to-qbo',
    description:
      'Step-by-step repairs for QuickBooks 3-column/4-column CSV rejections, Chase & Amex formatting quirks, reversed signs, parentheses negatives, and pending rows.',
  },
  csv: {
    id: 'csv',
    label: 'CSV Rescue & E-Commerce',
    shortLabel: 'CSV Rescue',
    toolId: 'csv-rescue-kit',
    description:
      'Deterministic fixes for Excel stripping leading zeros, Shift-JIS garbled Japanese exports, multiline broken columns, invisible NBSP spaces, and local deduplication.',
  },
};

export const EXCEL_TEMPLATE = {
  filename: '4-point-payout-audit-checklist-template-mock.csv',
  downloadPath: '/assets/samples/4-point-payout-audit-checklist-template-mock.csv',
  title: 'Free 1-Minute 4-Point CSV & Payout Audit Checklist (Excel / Sheets Template)',
  subtitle: 'Open directly in Excel, LibreOffice Calc, or Google Sheets. Pre-filled with MOCK SAMPLE DATA and live audit formulas.',
  csvContent: `Check_ID,Category,Audit_Check_Item,Source_File_Value_MOCK,Exported_CSV_Value_MOCK,Variance_Check,Status,What_A_Failure_Means
CHK-01,Row Integrity,Posted transaction row count (excluding Pending/Void),48,48,=E2-D2,"=IF(F2=0,""PASS"",""STOP: REVIEW"")","Missing or duplicated rows will silently distort revenue or expense ledgers."
CHK-02,Math Balance,Net cash deposited vs sum of split lines (USD),14820.55,14820.55,=ROUND(E3-D3,2),"=IF(F3=0,""PASS"",""STOP: REVIEW"")","Any non-zero penny variance means fees, FX spread, or refunds were dropped or rounded."
CHK-03,Sign & Format,Negative outflow sign convention check (count of negative rows),12,12,=E4-D4,"=IF(F4=0,""PASS"",""STOP: REVIEW"")","Reversed credit card signs or parentheses like ($45.00) flip expenses into income."
CHK-04,Identifier Safety,Leading-zero SKU/ZIP preservation (sample 02138 / 004192),02138,02138,"=IF(EXACT(TEXT(D5,""00000""),TEXT(E5,""00000"")),0,1)","=IF(F5=0,""PASS"",""STOP: REVIEW"")","Excel converted text identifiers to integers and broke shipping or SKU matching."
NOTE,MOCK SAMPLE DATA,"Replace columns D and E with totals from your raw bank/gateway export and cleaned output before importing into QuickBooks, Xero, or Shopify.",,,,,
`,
};

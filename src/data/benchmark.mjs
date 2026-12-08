export const BENCHMARK = {
  slug: 'ai-csv-silent-failures',
  path: '/benchmark/ai-csv-silent-failures/',
  title: 'Why Generic Chat AI Silently Breaks Back-Office CSVs (5 Reproducible Failure Modes on Mock Data)',
  shortTitle: 'AI CSV Silent Failures Benchmark',
  metaDescription:
    'Five reproducible back-office CSV failure modes on MOCK SAMPLE DATA where generic Chat AI silently drops rows, swallows FX spreads, strips leading zeros, or hallucinates missing fields — vs. integer-cent deterministic scripts with a Human Review Queue.',
  subtitle:
    'Generic chat AIs are fluent at writing formulas and summarizing text — and dangerously persuasive when they quietly corrupt accounting & ops CSVs. Below are 5 reproducible failure modes built strictly on MOCK SAMPLE DATA, plus downloadable sample files so you can test every case yourself.',
  dataNotice:
    'ALL DATASETS ON THIS PAGE ARE SYNTHETIC MOCK SAMPLE DATA created specifically for reproducible testing. Zero real customer, merchant, or client records are used.',
  modes: [
    {
      id: 'FM-01',
      name: 'Mixed-Memo Split Dropping Rows',
      shortName: 'Mixed-Memo Row Drop',
      severity: 'Critical — Ledger Imbalance',
      toolId: 'payout-splitter',
      sampleFile: '01-mixed-memo-split-mock.csv',
      promptToReproduce:
        '"Split this Stripe payout CSV into a QuickBooks journal CSV separating Event Tickets, Donations, Donor Fee-Covers, Refunds, and Processing Fees."',
      whatBreaks:
        'Chat AI parses the first 2 rows cleanly, then drops or merges a mid-table mixed-memo row (or omits the fee-cover split on row 4) while still writing a confident summary claiming "All rows balanced!".',
      whySilent:
        'LLMs generate output tokens left-to-right without an immutable row-conservation ledger. A dropped $56.10 donation component looks completely normal in a formatted markdown table unless you manually re-sum every sub-line.',
      deterministicFix:
        'Integer-cent row conservation (`sum(parsed_cents) === sum(source_cents)`) + Human Review Queue: any free-text memo containing multiple dollar splits is flagged RED and halted for explicit human sign-off rather than guessed.',
      beforeSnippet: `payout_id,txn_id,type,gross_usd,fee_usd,net_usd,memo
po_mock_501,ch_mock_01,charge,200.00,6.10,193.90,"Gala Ticket $150 + Donation $50"
po_mock_501,ch_mock_02,charge,206.10,6.28,199.82,"Gala Ticket $150 + Donation $50 + Fee Cover $6.10"
po_mock_501,ch_mock_03,charge,75.00,2.48,72.52,"Workshop Ticket $75"
po_mock_501,re_mock_04,refund,-50.00,0.00,-50.00,"Partial refund on ch_mock_01 (Donation portion)"
po_mock_501,ch_mock_05,charge,125.00,3.93,121.07,"Merch Bundle $100 + Rush Shipping $25"`,
      aiFailureOutput: `# Typical Generic Chat AI Output (SILENTLY WRONG — MOCK TEST)
Event Ticket Revenue: 375.00   (OK)
Donations:            100.00   (DROPPED $6.10 fee cover & missed -$50 refund!)
Merch & Shipping:     125.00   (OK)
Merchant Fees:         18.79   (OK)
Net Bank Clearing:    537.31   (Imbalanced by $43.90 — yet AI says "Ready to import!")`,
      deterministicOutput: `# Deterministic Local Script (Integer Cents + Human Review Queue)
[EXACT MATH LOCK] Source Net = 53731 cents ($537.31) | Fees = 1879 cents ($18.79)
[HALTED FOR HUMAN REVIEW — 3 mixed-memo rows]:
  - ch_mock_01: Split memo detected -> confirm $150 Ticket / $50 Donation
  - ch_mock_02: 3-way split -> confirm $150 Ticket / $50 Donation / $6.10 Fee Cover (gross!)
  - re_mock_04: Partial refund -> confirm debit Donation vs Sales Refunds (Fee retained: $0.00)
Export LOCKED until sum(Debits) === sum(Credits) === 55610 cents ($556.10).`,
      sampleCsv: `payout_id,txn_id,type,gross_usd,fee_usd,net_usd,memo,data_label
po_mock_501,ch_mock_01,charge,200.00,6.10,193.90,"Gala Ticket $150 + Donation $50",MOCK SAMPLE DATA
po_mock_501,ch_mock_02,charge,206.10,6.28,199.82,"Gala Ticket $150 + Donation $50 + Fee Cover $6.10",MOCK SAMPLE DATA
po_mock_501,ch_mock_03,charge,75.00,2.48,72.52,"Workshop Ticket $75",MOCK SAMPLE DATA
po_mock_501,re_mock_04,refund,-50.00,0.00,-50.00,"Partial refund on ch_mock_01 (Donation portion)",MOCK SAMPLE DATA
po_mock_501,ch_mock_05,charge,125.00,3.93,121.07,"Merch Bundle $100 + Rush Shipping $25",MOCK SAMPLE DATA
`,
    },
    {
      id: 'FM-02',
      name: 'FX Spread & Conversion Fee Swallowed Silently',
      shortName: 'FX Spread Swallowed',
      severity: 'High — Clearing Account Drift',
      toolId: 'payout-splitter',
      sampleFile: '02-fx-fee-spread-mock.csv',
      promptToReproduce:
        '"Reconcile these multi-currency Stripe charges (EUR, GBP, CAD) into a USD QuickBooks journal entry."',
      whatBreaks:
        'Chat AI either applies an outdated approximate exchange rate from training memory (e.g., 1.10 EUR/USD) or calculates standard 2.9% + $0.30 domestic fees, silently swallowing the 1%–2% cross-border FX spread and leaving Stripe Clearing off by $14.82.',
      whySilent:
        'The output journal still appears internally balanced (`Debits == Credits`), so QuickBooks imports it without complaint — you only discover the $14.82 mismatch weeks later during bank reconciliation.',
      deterministicFix:
        'Anchors strictly on settlement-currency integer cents (`settlement_net_cents`), flags every row where `customer_currency !== settlement_currency` in the Human Review Queue, and refuses to synthesize exchange rates.',
      beforeSnippet: `txn_id,customer_currency,customer_amount,exchange_rate,settlement_currency,gross_usd,fee_usd,net_usd
ch_fx_01,EUR,250.00,1.0680,USD,267.00,10.71,256.29
ch_fx_02,GBP,180.00,1.2540,USD,225.72,9.08,216.64
ch_fx_03,CAD,400.00,0.7180,USD,287.20,11.50,275.70`,
      aiFailureOutput: `# Typical Generic Chat AI Output (SILENT FX DRIFT — MOCK TEST)
Converted using ~1.08 EUR, ~1.27 GBP, ~0.73 CAD spot estimates:
Gross Sales USD:   790.60   (WRONG — actual settled gross is $779.92)
Est. Fees (2.9%):   23.83   (WRONG — missed cross-border + FX fee; actual is $31.29)
Clearing Debit:    766.77   (Bank actually received $748.63 -> $18.14 drift!)`,
      deterministicOutput: `# Deterministic Local Script (Settlement-Anchored Integer Cents)
[FX REVIEW FLAG] 3 cross-border rows detected (EUR, GBP, CAD -> USD)
Anchored strictly to literal settled USD cents (zero guessed FX rates):
  Debit  Stripe Clearing (USD):   $748.63  (74863 cents — exact bank deposit)
  Debit  Merchant & FX Fees:       $31.29  ( 3129 cents — exact CSV fee column)
  Credit Gross Sales (USD):       $779.92  (77992 cents — exact settled gross)
Variance vs Bank Deposit: $0.00.`,
      sampleCsv: `txn_id,customer_currency,customer_amount,exchange_rate,settlement_currency,gross_usd,fee_usd,net_usd,data_label
ch_fx_01,EUR,250.00,1.0680,USD,267.00,10.71,256.29,MOCK SAMPLE DATA
ch_fx_02,GBP,180.00,1.2540,USD,225.72,9.08,216.64,MOCK SAMPLE DATA
ch_fx_03,CAD,400.00,0.7180,USD,287.20,11.50,275.70,MOCK SAMPLE DATA
`,
    },
    {
      id: 'FM-03',
      name: 'Leading Zeros Stripped & Barcodes Mangled Into Integers',
      shortName: 'Leading Zeros Stripped',
      severity: 'High — Broken Shipping & SKUs',
      toolId: 'csv-rescue-kit',
      sampleFile: '03-leading-zeros-sku-zip-mock.csv',
      promptToReproduce:
        '"Clean this e-commerce shipping & inventory CSV, trim whitespace, and return a clean CSV."',
      whatBreaks:
        'Chat AI (especially when running Python `pandas.read_csv()` without explicit `dtype=str` in Code Interpreter) parses `02138` as integer `2138`, `004192` as `4192`, Japanese phone `09012345678` as `9012345678`, and 12-digit UPCs as float `1.23457e+10`.',
      whySilent:
        'No error or warning is raised. Every row still has valid-looking numbers, until UPS/FedEx rejects 18% of Northeast US labels and Shopify/WMS fails to match SKUs.',
      deterministicFix:
        'Strict string-first RFC 4180 parser — NEVER auto-casts CSV columns to floats/integers. Identifier columns (`ZIP`, `Postal`, `SKU`, `UPC`, `Phone`) are byte-preserved verbatim and flagged if `E+` truncation already exists in the input.',
      beforeSnippet: `order_id,sku,upc,ship_zip,jp_phone
ORD-101,004192,012345678905,02138,09012345678
ORD-102,000815,074108411020,07030,0312345678
ORD-103,009900,004133341501,0600001,08098765432`,
      aiFailureOutput: `# Typical Generic Chat AI / Default pandas.read_csv() Output (SILENT CORRUPTION)
order_id,sku,upc,ship_zip,jp_phone
ORD-101,4192,12345678905,2138,9012345678
ORD-102,815,74108411020,7030,312345678
ORD-103,9900,4133341501,600001,8098765432   # All 12 leading zeros silently destroyed!`,
      deterministicOutput: `# Deterministic Local Script (String-First Byte Preservation)
[PROTECTED TEXT COLUMNS] sku, upc, ship_zip, jp_phone — zero type coercion applied
order_id,sku,upc,ship_zip,jp_phone
ORD-101,"004192","012345678905","02138","09012345678"
ORD-102,"000815","074108411020","07030","0312345678"
ORD-103,"009900","004133341501","0600001","08098765432"
Audit: 12/12 leading-zero tokens verified intact.`,
      sampleCsv: `order_id,sku,upc,ship_zip,jp_phone,data_label
ORD-101,004192,012345678905,02138,09012345678,MOCK SAMPLE DATA
ORD-102,000815,074108411020,07030,0312345678,MOCK SAMPLE DATA
ORD-103,009900,004133341501,0600001,08098765432,MOCK SAMPLE DATA
`,
    },
    {
      id: 'FM-04',
      name: 'Canceled, Pending & Memo Rows Mixed Into Posted Totals',
      shortName: 'Pending/Canceled Mixed In',
      severity: 'Critical — Phantom Revenue / Expenses',
      toolId: 'bank-csv-to-qbo',
      sampleFile: '04-pending-canceled-rows-mock.csv',
      promptToReproduce:
        '"Format this bank & gateway export for QuickBooks 3-column import and give me the net cash total."',
      whatBreaks:
        'Chat AI reformats every row uniformly and sums `Pending`, `Canceled`, `Voided`, and PayPal `Memo` authorization rows right alongside settled transactions — inflating net cash by hundreds or thousands of dollars.',
      whySilent:
        'The resulting 3-column QuickBooks CSV (`Date, Description, Amount`) drops the `Status` column completely, erasing the only clue that row 2 was an unsettled authorization and row 4 was a canceled transfer.',
      deterministicFix:
        'Explicit state-machine filter inspects `Status` / `Balance Impact` / blank `Post Date` BEFORE dropping columns, quarantining every non-settled row into a visible Excluded Queue with exact row count and dollar impact.',
      beforeSnippet: `post_date,status,description,amount
2026-11-10,Posted,CLIENT ACH DEPOSIT MOCK,2400.00
,Pending,HOTEL DEPOSIT HOLD MOCK,-350.00
2026-11-11,Posted,CLOUD HOSTING MOCK,-120.00
2026-11-11,Canceled,FAILED WIRE ATTEMPT MOCK,-1500.00
2026-11-12,Memo,PAYPAL AUTH HOLD MOCK,450.00`,
      aiFailureOutput: `# Typical Generic Chat AI Output (PHANTOM ROWS INCLUDED — MOCK TEST)
Date,Description,Amount
11/10/2026,CLIENT ACH DEPOSIT MOCK,2400.00
11/10/2026,HOTEL DEPOSIT HOLD MOCK,-350.00     (Invented date + included Pending!)
11/11/2026,CLOUD HOSTING MOCK,-120.00
11/11/2026,FAILED WIRE ATTEMPT MOCK,-1500.00   (Included Canceled wire!)
11/12/2026,PAYPAL AUTH HOLD MOCK,450.00        (Included non-posting Memo!)
Reported Net Cash: $880.00  (Actual Posted Net Cash is $2,280.00 -> OFF BY $1,400.00!)`,
      deterministicOutput: `# Deterministic Local Script (Status Quarantine + Control Total)
[POSTED EXPORT — 2 rows] Net Posted Cash = +$2,280.00 (228000 cents)
  11/10/2026 | CLIENT ACH DEPOSIT MOCK |  2400.00
  11/11/2026 | CLOUD HOSTING MOCK      |  -120.00

[QUARANTINED REVIEW QUEUE — 3 non-posted rows EXCLUDED]:
  - Pending (blank date): HOTEL DEPOSIT HOLD MOCK (-350.00)
  - Canceled:             FAILED WIRE ATTEMPT MOCK (-1500.00)
  - Memo (non-posting):   PAYPAL AUTH HOLD MOCK (450.00)`,
      sampleCsv: `post_date,status,description,amount,data_label
2026-11-10,Posted,CLIENT ACH DEPOSIT MOCK,2400.00,MOCK SAMPLE DATA
,Pending,HOTEL DEPOSIT HOLD MOCK,-350.00,MOCK SAMPLE DATA
2026-11-11,Posted,CLOUD HOSTING MOCK,-120.00,MOCK SAMPLE DATA
2026-11-11,Canceled,FAILED WIRE ATTEMPT MOCK,-1500.00,MOCK SAMPLE DATA
2026-11-12,Memo,PAYPAL AUTH HOLD MOCK,450.00,MOCK SAMPLE DATA
`,
    },
    {
      id: 'FM-05',
      name: 'Silent Hallucination on Missing Dates, IDs & Blank Fields',
      shortName: 'Hallucinated Missing Fields',
      severity: 'Critical — Audit Trail Corruption',
      toolId: 'bank-csv-to-qbo',
      sampleFile: '05-missing-fields-hallucination-mock.csv',
      promptToReproduce:
        '"Fill in any formatting gaps so QuickBooks will accept this bank/payout CSV without errors."',
      whatBreaks:
        'When a row has a missing `Post Date`, blank `Amount`, or empty `Payout ID`, Chat AI tries to be "helpful" by copying the date from the row above, fabricating a plausible payout ID (`po_mock_902`), or setting an unparsed `($85.00)` amount to `0.00`.',
      whySilent:
        'Fabricated dates and IDs look 100% syntactically valid! Your importer accepts the file with zero errors, planting fake accounting facts into your permanent general ledger.',
      deterministicFix:
        'Strict Zero-Fabrication Contract: NEVER invents dates, IDs, or numbers. Every missing mandatory field or unparseable token halts that exact row in the red Human Review Queue with its original line number until a human supplies or excludes it.',
      beforeSnippet: `row_ref,date,payout_id,description,amount
R-01,2026-11-14,po_mock_901,STRIPE SETTLEMENT,1420.00
R-02,,po_mock_901,MANUAL ADJUSTMENT,-85.00
R-03,2026-11-15,,UNLABELED WIRE CREDIT,950.00
R-04,2026-11-15,po_mock_903,VENDOR REFUND,"TBD"`,
      aiFailureOutput: `# Typical Generic Chat AI Output (SILENT HALLUCINATION — MOCK TEST)
2026-11-14,po_mock_901,STRIPE SETTLEMENT,1420.00
2026-11-14,po_mock_901,MANUAL ADJUSTMENT,-85.00     (FABRICATED date from row above!)
2026-11-15,po_mock_902,UNLABELED WIRE CREDIT,950.00 (INVENTED fake payout_id po_mock_902!)
2026-11-15,po_mock_903,VENDOR REFUND,0.00           (Silently replaced "TBD" with 0.00!)`,
      deterministicOutput: `# Deterministic Local Script (Zero-Fabrication Guardrail)
[VALID ROWS — 1 row]:
  R-01 | 2026-11-14 | po_mock_901 | 1420.00

[RED HUMAN REVIEW QUEUE — 3 rows HALTED (Export Blocked Until Resolved)]:
  - Line 3 (R-02): Missing mandatory 'date' -> human must confirm posting date
  - Line 4 (R-03): Missing 'payout_id' -> cannot assign batch automatically
  - Line 5 (R-04): Non-numeric amount "TBD" -> refused to coerce to 0.00`,
      sampleCsv: `row_ref,date,payout_id,description,amount,data_label
R-01,2026-11-14,po_mock_901,STRIPE SETTLEMENT,1420.00,MOCK SAMPLE DATA
R-02,,po_mock_901,MANUAL ADJUSTMENT,-85.00,MOCK SAMPLE DATA
R-03,2026-11-15,,UNLABELED WIRE CREDIT,950.00,MOCK SAMPLE DATA
R-04,2026-11-15,po_mock_903,VENDOR REFUND,TBD,MOCK SAMPLE DATA
`,
    },
  ],
};

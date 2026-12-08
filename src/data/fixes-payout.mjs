export const PAYOUT_FIXES = [
  {
    slug: 'stripe-payout-to-quickbooks-csv',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'Stripe Payout to QuickBooks CSV: Split Net Deposits Without Sync Connectors',
    shortTitle: 'Stripe Payout → QuickBooks CSV',
    metaDescription:
      'Convert Stripe Payout Reconciliation CSVs into balanced QuickBooks Online journal CSVs locally. Separate gross sales, Stripe fees, refunds, and net bank deposit.',
    badge: 'Stripe · QuickBooks Online',
    symptom:
      'Your bank feed shows a single net deposit from Stripe (for example $4,812.40), while your actual sales were $5,000.00 minus $152.60 in processing fees and $35.00 in refunds. Recording only the net deposit understates both revenue and merchant fees.',
    rootCause:
      'Stripe batches multiple charges, refunds, disputes, and fees into a single bank payout. QuickBooks Bank Feeds only sees the final net transfer, and QuickBooks native Stripe connectors frequently duplicate invoices or misclassify fee adjustments.',
    steps: [
      'In Stripe Dashboard, go to Reports → Payout reconciliation (or Balances → Payouts → Export) and download the itemized CSV for the exact payout ID matching your bank deposit.',
      'Confirm the file includes Gross, Fee, Net, Reporting Category (charge, refund, adjustment, payout), and Automatic Payout ID columns.',
      'Drop the CSV into Payout Splitter (runs offline in your browser — nothing leaves your machine) and select the QuickBooks Online Journal Entry export preset.',
      'Inspect any highlighted rows in the Human Review Queue (such as reserve holds, disputes, or manual adjustments) and assign the right clearing or expense account.',
      'Import the balanced journal CSV into QuickBooks (or enter the summarized 4-line journal) so your Stripe Clearing Account nets to $0.00 once matched against the bank deposit.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Stripe payout po_mock_1042 split into a balanced QBO journal',
      before:
        'payout_id,reporting_category,gross,fee,net\npo_mock_1042,charge,5000.00,152.60,4847.40\npo_mock_1042,refund,-35.00,0.00,-35.00',
      after:
        'JournalNo,JournalDate,AccountName,Debits,Credits,Description\nSTR-1042,2026-11-15,Stripe Clearing,4812.40,,Net payout matching bank deposit (MOCK)\nSTR-1042,2026-11-15,Merchant Processing Fees,152.60,,Stripe fees (MOCK)\nSTR-1042,2026-11-15,Sales Refunds,35.00,,Customer refund (MOCK)\nSTR-1042,2026-11-15,Gross Sales,,5000.00,Gross Stripe charges (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Net Deposit Equality',
        howToVerify: 'Compare the Clearing Account Debit line against the actual bank feed deposit.',
        expected: 'Exact match to the penny (e.g., $4,812.40 = $4,812.40).',
        redFlag: 'Any $0.01+ variance means a dispute fee, tax line, or reserve transfer was omitted.',
      },
      {
        check: '2. Debits = Credits',
        howToVerify: 'Sum the Debit column and Credit column of the exported journal CSV.',
        expected: 'Difference equals exactly 0.00.',
        redFlag: 'QuickBooks rejects unbalanced journals or posts an unexpected Opening Balance Equity line.',
      },
      {
        check: '3. Payout Cutoff Date',
        howToVerify: 'Check whether charges at month-end landed in next month’s bank deposit.',
        expected: 'Journal date aligns with your chosen accrual vs. payout-date policy.',
        redFlag: 'Cross-month payouts booked on the wrong side inflate or deflate monthly P&L.',
      },
      {
        check: '4. Fee Sign Direction',
        howToVerify: 'Confirm Stripe fees appear as a Debit to Merchant Processing Fees.',
        expected: 'Positive Debit reducing net income; fee refunds reduce fee expense.',
        redFlag: 'A Credit to fees makes expenses negative and breaks P&L ratios.',
      },
    ],
    cannotSolve: [
      'Does not connect via OAuth to push journals into QuickBooks Online automatically — you import the CSV or paste the summary lines.',
      'Does not calculate state-by-state sales tax nexus filings (it only maps tax columns already present in your Stripe export).',
      'Does not retroactively undo duplicate invoices already synced by a misconfigured third-party connector.',
    ],
    ctaContext: 'Split your Stripe payout CSV into a balanced QuickBooks journal in seconds without granting third-party OAuth access.',
  },
  {
    slug: 'paypal-activity-to-quickbooks-journal',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'PayPal Activity CSV to QuickBooks Journal: Fix Missing Fees & Currency Holds',
    shortTitle: 'PayPal Activity → QuickBooks Journal',
    metaDescription:
      'Clean PayPal Balance Affecting Activity CSVs into QuickBooks journal entries locally. Strip memo/authorization noise and balance fees, refunds, and withdrawals.',
    badge: 'PayPal · QuickBooks',
    symptom:
      'PayPal’s raw activity download mixes Express Checkout authorizations, currency conversions, eCheck holds, and actual settled sales in one chaotic sheet, making QuickBooks imports double-count cash.',
    rootCause:
      'PayPal exports both Balance Impact = "Memo" (non-posting authorizations) and "Credit/Debit" rows side by side. Standard CSV importers either pull in Memo rows or drop the separate Fee column.',
    steps: [
      'In PayPal, open Activity → All Reports → Activity Download, select "Balance affecting" (not "All transactions"), and export as CSV.',
      'Verify that the CSV contains Date, Type, Status, Currency, Gross, Fee, Net, and Balance Impact columns.',
      'Load the CSV into Payout Splitter in your browser; the deterministic filter automatically separates non-posting Memo/Pending rows into a quarantined review tab.',
      'Review any multi-currency rows (e.g., Currency Conversion pairs) flagged in the Human Review Queue so transfers between PayPal USD and EUR balances are not booked as sales.',
      'Export the balanced QuickBooks journal CSV summarizing Gross Sales, PayPal Fees, Refunds, and Net PayPal Balance movement.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Filtering PayPal Memo/Pending noise before journaling',
      before:
        'Date,Type,Status,Gross,Fee,Net,Balance Impact\n2026-11-10,Website Payment,Completed,250.00,-7.75,242.25,Credit\n2026-11-10,General Authorization,Pending,250.00,0.00,250.00,Memo',
      after:
        'JournalNo,AccountName,Debits,Credits,Memo\nPP-1110,PayPal Clearing,242.25,,Net settled cash (MOCK)\nPP-1110,PayPal Merchant Fees,7.75,,Processing fee (MOCK)\nPP-1110,Online Sales,,250.00,Completed payment only — Memo row excluded (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Memo Rows Excluded',
        howToVerify: 'Filter source CSV by Balance Impact = "Memo" and verify zero of those rows are in your totals.',
        expected: '0 Memo or Pending rows included in Gross Sales.',
        redFlag: 'Including Authorizations doubles revenue on the same customer order.',
      },
      {
        check: '2. Ending PayPal Balance Check',
        howToVerify: 'Opening PayPal Balance + Net Journal Change − Bank Withdrawals.',
        expected: 'Matches the Ending Balance printed on your PayPal Monthly Statement.',
        redFlag: 'Drift usually indicates an unrecorded PayPal dispute hold or currency conversion leg.',
      },
      {
        check: '3. Transfer vs. Revenue Separation',
        howToVerify: 'Ensure "General Withdrawal" to your checking account is coded as a Transfer, not an Expense.',
        expected: 'PayPal Clearing decreases; Checking Account increases.',
        redFlag: 'Booking withdrawals as expenses destroys both your P&L and balance sheet.',
      },
      {
        check: '4. Refund Fee Handling',
        howToVerify: 'Check whether PayPal retained the original fixed/percentage fee on refunds.',
        expected: 'Refund reduces Gross Sales; non-refunded fee stays in Merchant Fees.',
        redFlag: 'Assuming fee = $0 on a refund when PayPal kept $7.75 causes an off-by-fee variance.',
      },
    ],
    cannotSolve: [
      'Does not pull live PayPal API feeds or reconcile rolling reserves held across multiple years automatically.',
      'Does not match individual PayPal payouts back to open customer A/R invoices inside QuickBooks.',
      'Does not fix PayPal’s legacy "Connect to PayPal" app inside QuickBooks once duplicate feed transactions are already accepted into the register.',
    ],
    ctaContext: 'Turn messy PayPal Activity CSVs into clean, balanced QuickBooks journals right in your browser.',
  },
  {
    slug: 'stripe-payout-to-xero-csv',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'Stripe Payout to Xero CSV: Clean Manual Journals When Direct Feeds Drift',
    shortTitle: 'Stripe Payout → Xero CSV',
    metaDescription:
      'Generate balanced Xero Manual Journal CSVs from Stripe payout exports locally. Ideal when Xero’s built-in Stripe feed creates duplicate clearing entries.',
    badge: 'Stripe · Xero',
    symptom:
      'Your Xero Stripe Clearing account keeps accumulating a mystery balance every month because Xero’s built-in feed misses partial refunds, Stripe Billing adjustments, or instant payout fees.',
    rootCause:
      'Xero’s default Stripe integration works cleanly for simple single-invoice payments, but breaks down on batched SaaS subscriptions, multi-currency payouts, or non-Xero checkout carts where no Xero invoice exists.',
    steps: [
      'Export Stripe’s Itemized Balance Change from Activity or Payout Reconciliation CSV for your statement period.',
      'Open Payout Splitter locally and pick the Xero Manual Journal CSV format (with *Narration, *Date, *Description, *AccountCode, *TaxType, *Amount columns).',
      'Map your Xero Chart of Accounts codes (e.g., 200 Sales, 404 Bank/Merchant Fees, 800 Stripe Clearing) once in the mapping drawer.',
      'Review any rows sent to the Human Review Queue — especially instant-payout 1% fees, Stripe Tax lines, or disputes.',
      'In Xero, go to Accounting → Manual Journals → Import and upload the generated CSV, then reconcile the bank deposit directly against your Stripe Clearing account.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Xero Manual Journal CSV format (*Amount positive = Debit, negative = Credit)',
      before:
        'payout_id,type,gross,fee,net\npo_mock_881,charge,1200.00,35.10,1164.90\npo_mock_881,stripe_fee,0.00,11.65,-11.65',
      after:
        '*Narration,*Date,*Description,*AccountCode,*TaxType,*Amount\nStripe Payout po_mock_881,2026-11-18,Net bank deposit (MOCK),800,Tax Exempt,1153.25\nStripe Payout po_mock_881,2026-11-18,Stripe fees incl instant fee (MOCK),404,Tax Exempt,46.75\nStripe Payout po_mock_881,2026-11-18,Gross Stripe sales (MOCK),200,Tax on Sales,-1200.00',
    },
    auditChecks: [
      {
        check: '1. Xero Sign Convention',
        howToVerify: 'Confirm Debits are positive numbers and Credits are negative numbers in the *Amount column.',
        expected: 'Column sum of *Amount equals exactly 0.00.',
        redFlag: 'Xero rejects the entire CSV upload if a journal group does not sum to zero.',
      },
      {
        check: '2. Exact AccountCode Match',
        howToVerify: 'Verify every *AccountCode exists in your Xero Chart of Accounts and is active.',
        expected: 'Numeric/alphanumeric codes match Xero (e.g., 200, 404, 800).',
        redFlag: 'Using account names instead of codes causes Xero import validation errors.',
      },
      {
        check: '3. TaxType Compliance',
        howToVerify: 'Check *TaxType against your region’s Xero tax rates (e.g., "Tax Exempt" vs "No VAT" vs "BAS Excluded").',
        expected: 'Fees coded as Tax Exempt / No GST; sales coded per your VAT/GST rules.',
        redFlag: 'Wrong TaxType silently pushes Stripe merchant fees onto your VAT/BAS return.',
      },
      {
        check: '4. Clearing Zero-Out',
        howToVerify: 'Run Xero Account Transactions report for Stripe Clearing after reconciling the bank feed.',
        expected: 'Clearing balance returns to 0.00 (or exact in-transit payouts only).',
        redFlag: 'Persistent balance means either the built-in Stripe feed is still double-posting or a payout was skipped.',
      },
    ],
    cannotSolve: [
      'Does not auto-mark individual Xero customer invoices as Paid (this workflow is for summary/clearing-account journaling).',
      'Does not disable or clean up historical duplicates created by Xero’s live Stripe bank feed.',
      'Does not file VAT, GST, or BAS returns on your behalf.',
    ],
    ctaContext: 'Build Xero-ready Manual Journal CSVs from Stripe payouts locally with zero cloud uploads.',
  },
  {
    slug: 'paypal-payout-to-xero-reconciliation',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'PayPal Payout to Xero Reconciliation: Fix Unmatched Bank Transfers & Fee Splits',
    shortTitle: 'PayPal → Xero Reconciliation',
    metaDescription:
      'Reconcile PayPal withdrawals in Xero without broken feed lines. Separate gross receipts, PayPal fees, refunds, and clearing transfers locally.',
    badge: 'PayPal · Xero',
    symptom:
      'In Xero, your checking account shows a PayPal transfer arriving, while your PayPal feed shows dozens of broken multi-currency or split fee rows that refuse to reconcile.',
    rootCause:
      'Xero’s PayPal bank feed frequently drops fee lines during API hiccups or imports PayPal’s internal currency-conversion legs as mismatched spend/receive transactions.',
    steps: [
      'Download PayPal’s Monthly Statement PDF (for your opening/closing control numbers) alongside the Balance-Affecting Activity CSV for the exact same date range.',
      'Drop the CSV into Payout Splitter locally to group sales, PayPal fees, customer refunds, and bank withdrawals into a clean monthly or per-payout clearing summary.',
      'Review any rows flagged in the Human Review Queue — especially eCheck pending clears, chargeback holds, or non-home currency settlements.',
      'Import the resulting Xero Manual Journal CSV so your PayPal Clearing account records exact gross revenue and fees.',
      'Reconcile the actual PayPal transfer in your Xero checking account feed as a simple Transfer from PayPal Clearing.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Monthly PayPal reconciliation summary for Xero',
      before:
        'Type,Status,Gross,Fee,Net\nExpress Checkout,Completed,3400.00,-105.40,3294.60\nPayment Refund,Completed,-120.00,0.00,-120.00\nGeneral Withdrawal,Completed,-3000.00,0.00,-3000.00',
      after:
        '*Narration,*AccountCode,*Amount,Notes\nPayPal Nov Summary,801,3174.60,Net PayPal Clearing increase before withdrawal (MOCK)\nPayPal Nov Summary,404,105.40,PayPal Fees (MOCK)\nPayPal Nov Summary,200,-3280.00,Net Sales after $120 refund (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Monthly Statement Tie-Out',
        howToVerify: 'Compare Xero PayPal Clearing ending balance against PayPal’s official PDF Monthly Statement.',
        expected: 'Ending balance matches down to the last cent.',
        redFlag: 'If off, check for a PayPal Debit Card purchase or shipping label charge inside the CSV.',
      },
      {
        check: '2. Bank Transfer Pair',
        howToVerify: 'Confirm every PayPal withdrawal to checking is recorded once as a Transfer, not both a Spend and a Journal.',
        expected: 'Zero duplicate cash transfers.',
        redFlag: 'Doubling transfers causes checking balance to drift from bank statement.',
      },
      {
        check: '3. Shipping & PayPal Purchases',
        howToVerify: 'Scan the Human Review Queue for USPS/ShipStation/software bills paid directly out of PayPal balance.',
        expected: 'Expenses coded to Shipping or Software, not netted against Sales.',
        redFlag: 'Netting expenses against sales understates both revenue and deductible costs.',
      },
      {
        check: '4. FX Conversion Pairs',
        howToVerify: 'Verify paired "General Currency Conversion" rows net cleanly inside the home currency.',
        expected: 'Only realized FX gain/loss hits the FX Gain/Loss account.',
        redFlag: 'Unclean FX pairs leave phantom balances in foreign PayPal sub-accounts.',
      },
    ],
    cannotSolve: [
      'Does not auto-sync Xero’s live PayPal feed or patch PayPal API outages.',
      'Does not split multi-currency balances across 3+ Xero foreign currency bank accounts automatically without reviewing FX lines.',
      'Does not match line-level inventory SKUs in Xero Inventory.',
    ],
    ctaContext: 'Reconcile PayPal batches cleanly into Xero without wrestling broken live bank feeds.',
  },
  {
    slug: 'quickbooks-square-sync-broken-workaround',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'QuickBooks Square Sync Broken? Deterministic CSV Workaround for Daily Payouts',
    shortTitle: 'QuickBooks Square Sync Workaround',
    metaDescription:
      'When QuickBooks Online’s Sync with Square app breaks, duplicates deposits, or stalls, use this fast local CSV journal workaround to close your month cleanly.',
    badge: 'Square · Outage Workaround',
    symptom:
      'QuickBooks "Sync with Square" stalls for days, drops tips or gift cards, or suddenly dumps duplicate sales receipts into Undeposited Funds right before month-end close.',
    rootCause:
      'Square’s POS data model (tips, gift card redemptions, cash tender vs. card tender, sales tax, and instant transfer fees) frequently desyncs from Intuit’s connector whenever Square updates tax or location fields.',
    steps: [
      'Pause or disconnect the broken Sync with Square app for the affected date window so it does not double-import while you close the books.',
      'In Square Dashboard, export Reports → Sales Summary (for tax/tips/discounts) and Balance → Transfers → Transfer Details CSV for the exact deposits that hit your bank.',
      'Drop the Square CSV into Payout Splitter locally to separate Gross Card Sales, Tips Liability, Sales Tax Payable, Square Processing Fees, and Net Bank Deposit.',
      'Inspect the Human Review Queue for Gift Card sales/redemptions, Cash drawer tenders, or Square Loan repayments deducted from deposits.',
      'Import the balanced journal CSV into QuickBooks and match each bank feed deposit against your Square Clearing account.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Square daily deposit with tips, sales tax, and processing fee',
      before:
        'Deposit_ID,Gross_Sales,Sales_Tax,Tips,Square_Fee,Net_Deposit\nSQ-MOCK-09,1800.00,144.00,210.00,-58.15,2095.85',
      after:
        'AccountName,Debits,Credits,Memo\nSquare Clearing,2095.85,,Matches checking deposit SQ-MOCK-09 (MOCK)\nMerchant Fees,58.15,,Square card fee (MOCK)\nGross Sales,,1800.00,POS sales excl tax & tips (MOCK)\nSales Tax Payable,,144.00,Collected sales tax (MOCK)\nTips Payable,,210.00,Staff tips liability (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Tips Excluded from Revenue',
        howToVerify: 'Verify Tips appear as a Credit to Tips Payable (liability), never inside Gross Sales.',
        expected: 'Tips liability clears when payroll pays staff.',
        redFlag: 'Counting tips as sales inflates gross receipts and sales tax exposure.',
      },
      {
        check: '2. Sales Tax Separated',
        howToVerify: 'Confirm Sales Tax hits Sales Tax Payable, not product revenue.',
        expected: 'Tax collected matches Square Sales Tax Report.',
        redFlag: 'Tax buried in revenue leads to paying income tax on collected sales tax.',
      },
      {
        check: '3. Square Loan / Cash Advance Check',
        howToVerify: 'Check whether Square withheld a daily percentage for a Square Loan.',
        expected: 'Withholding debits Square Loan Liability, not Merchant Fees.',
        redFlag: 'Expensing loan principal repayment overstates deductions and breaks balance sheet.',
      },
      {
        check: '4. No Connector Overlap',
        howToVerify: 'Confirm exact cutoff date where Sync with Square stopped posting.',
        expected: 'Zero overlapping dates between automated sync and manual CSV journals.',
        redFlag: 'Even 1 overlapping day doubles that day’s revenue in QBO.',
      },
    ],
    cannotSolve: [
      'Does not repair Intuit’s Sync with Square OAuth connector or fix broken POS item-level inventory tracking.',
      'Does not automatically delete hundreds of duplicate transactions already synced by the broken connector.',
      'Does not calculate multi-location payroll tip distributions by employee.',
    ],
    ctaContext: 'Close your books on time when Square sync breaks — generate balanced QBO journals locally.',
  },
  {
    slug: 'a2x-free-open-source-alternative',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'Free Local Alternative to A2X for Small-Volume Stripe & PayPal Payouts',
    shortTitle: 'Free Local Alternative to A2X',
    metaDescription:
      'Need clean payout-to-journal splitting without a $29–$99/month connector subscription? Compare when a free local CSV splitter beats A2X and when you still need A2X.',
    badge: 'Comparison · Cost-Saving',
    symptom:
      'You only have 10–150 payouts a month from Stripe or PayPal, yet paid reconciliation connectors charge recurring monthly fees just to split fees and refunds into QuickBooks or Xero.',
    rootCause:
      'Enterprise e-commerce connectors like A2X are priced for high-volume multi-channel Amazon/Shopify sellers needing automated COGS, accrual splitting across month boundaries, and multi-warehouse VAT mapping.',
    steps: [
      'Check your actual monthly workflow: if you reconcile once a week or once a month from Stripe/PayPal CSVs, you do not need an always-on cloud OAuth bridge.',
      'Export your monthly or payout-level CSV directly from Stripe or PayPal.',
      'Run the file locally in Payout Splitter (100% client-side, $0 forever, no account or credit card required).',
      'Review the built-in Human Review Queue for anomalies (FX spreads, refunds, adjustments) and export your balanced QBO or Xero journal CSV.',
      'Keep your mapping preset locally so month-end close takes under 3 minutes with zero SaaS subscription overhead.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Same balanced clearing-account math, zero monthly SaaS fee',
      before:
        'Batch,Charges,Refunds,Fees,Net_Bank_Deposit\nNOV-BATCH-MOCK,8450.00,-210.00,-248.95,7991.05',
      after:
        'Clearing_Debit,Fees_Debit,Refunds_Debit,Gross_Sales_Credit,Check_Balance\n7991.05,248.95,210.00,8450.00,0.00 (BALANCED - MOCK)',
    },
    auditChecks: [
      {
        check: '1. Monthly Volume Fit',
        howToVerify: 'Count how many payout batches you reconcile per month.',
        expected: 'Under ~50 batches/month is faster and cheaper with local CSV splitting.',
        redFlag: 'If you process 500+ Amazon FBA settlements across 6 countries, a paid connector like A2X pays for itself.',
      },
      {
        check: '2. Zero Cloud Credential Exposure',
        howToVerify: 'Check browser DevTools Network tab while processing your CSV.',
        expected: '0 network uploads of your transaction data.',
        redFlag: 'Any tool asking for full QuickBooks write-access OAuth increases blast radius if misconfigured.',
      },
      {
        check: '3. Month-End Split Requirement',
        howToVerify: 'Check whether your accountant requires accrual splitting of payouts straddling two calendar months.',
        expected: 'Filter source CSV by transaction date vs payout date to match your accounting basis.',
        redFlag: 'Mixing cash-basis bank deposits with accrual journals without a clearing account breaks tie-out.',
      },
      {
        check: '4. Audit Trail Retention',
        howToVerify: 'Save both the raw gateway CSV and the generated journal CSV in your monthly close folder.',
        expected: 'Every journal number traces directly back to a source CSV.',
        redFlag: 'Deleting source CSVs leaves no proof during a tax or CPA review.',
      },
    ],
    cannotSolve: [
      'Not a replacement for A2X if you need automated Amazon Seller Central FBA settlement APIs, SKU-level COGS inventory journals, or multi-country EU VAT OSS automation.',
      'Does not run on a scheduled cron job while you sleep — you manually drop the exported CSV once a week or month.',
      'Does not auto-push journals via QuickBooks/Xero APIs.',
    ],
    ctaContext: 'Try the free, zero-upload local payout splitter before paying for another monthly accounting connector.',
  },
  {
    slug: 'synder-free-local-alternative',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'Free Local Alternative to Synder: Split Payouts Without Polluting Your Ledger',
    shortTitle: 'Free Local Alternative to Synder',
    metaDescription:
      'Avoid per-transaction sync clutter and monthly fees. See how a local deterministic payout splitter gives you clean summary journals for QuickBooks and Xero.',
    badge: 'Comparison · Clean Ledger',
    symptom:
      'Per-transaction syncing floods your QuickBooks customer list with thousands of one-time Stripe/PayPal buyers, hits plan tier limits, and creates painful rollback headaches when a rule misfires.',
    rootCause:
      'Many small businesses only need accurate daily or per-payout summary journals in QuickBooks/Xero (since Stripe/PayPal already holds customer-level receipts), not 4,000 individual sales receipts cluttering the general ledger.',
    steps: [
      'Decide whether your CPA actually needs individual customer names inside QuickBooks — for most e-commerce and SaaS shops, summary payout journals + gateway records are cleaner and audit-ready.',
      'Download your Stripe or PayPal payout CSV directly from the payment processor.',
      'Open Payout Splitter locally in your browser (no OAuth token, no transaction tier limits, 100% free).',
      'Use the deterministic integer-cent engine to summarize Gross Sales, Fees, Refunds, and Net Clearing while flagging edge-case lines in the Human Review Queue.',
      'Import the compact summary journal CSV into QuickBooks or Xero and match the bank deposit in one click.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — 320 raw gateway rows compressed into 1 clean 4-line balanced journal',
      before:
        '320 individual Stripe charge/refund rows totaling Gross $12,400.00, Fees $384.20, Refunds $160.00 (MOCK)',
      after:
        '4 clean journal lines: Debit Clearing $11,855.80 | Debit Fees $384.20 | Debit Refunds $160.00 | Credit Sales $12,400.00 (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Ledger Bloat Check',
        howToVerify: 'Count how many lines your import adds to QuickBooks per payout.',
        expected: '4 to 8 summary lines per payout instead of hundreds of micro-receipts.',
        redFlag: 'Thousands of micro-receipts slow down QBO reports and complicate undo/re-imports.',
      },
      {
        check: '2. Deterministic Math Guarantee',
        howToVerify: 'Confirm net clearing debit matches bank deposit to $0.00.',
        expected: 'Integer-cent calculation leaves zero rounding pennies.',
        redFlag: 'Floating-point spreadsheets can create $0.01–$0.03 imbalances on large batches.',
      },
      {
        check: '3. Exception Visibility',
        howToVerify: 'Inspect the Human Review Queue before exporting.',
        expected: 'Disputes, chargeback fees, and unrecognized row types are explicitly isolated.',
        redFlag: 'Silent auto-mapping hides chargebacks inside ordinary refunds.',
      },
      {
        check: '4. Easy Rollback Safety',
        howToVerify: 'Verify every journal carries a unique Payout ID in the JournalNo / Reference field.',
        expected: 'Deleting or revising one payout takes 10 seconds if you ever need to rebook it.',
        redFlag: 'Unlabeled bulk imports make fixing one bad day almost impossible.',
      },
    ],
    cannotSolve: [
      'Not suitable if you strictly require per-customer A/R invoice matching or customer-level lifetime value reporting inside QuickBooks itself.',
      'Does not offer multi-platform real-time API syncing across 25+ channels like Square, Amazon, Etsy, and Clover simultaneously.',
      'Does not auto-sync inventory stock counts.',
    ],
    ctaContext: 'Keep your QuickBooks/Xero ledger spotless with free local summary payout journals.',
  },
  {
    slug: 'stripe-partial-refund-clearing-account-mismatch',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'Fix Stripe Partial Refund Clearing Account Mismatch in QuickBooks & Xero',
    shortTitle: 'Stripe Partial Refund Mismatch',
    metaDescription:
      'Why Stripe partial refunds leave your QuickBooks or Xero clearing account off by the original processing fee — and how to split them accurately.',
    badge: 'Stripe · Clearing Mismatch',
    symptom:
      'After issuing a partial refund in Stripe, your Stripe Clearing Account in QuickBooks or Xero refuses to zero out by a few dollars — usually matching the non-refunded Stripe fee.',
    rootCause:
      'Since 2017/2020, Stripe does not return original processing fees on standard refunds (partial or full). Many spreadsheet templates and AI prompts mistakenly recalculate a proportional fee credit on partial refunds, breaking the bank deposit tie-out.',
    steps: [
      'Export the Stripe Balance Change from Activity CSV covering the payout that contains the partial refund.',
      'Locate the row where Type = "refund" and check its Fee column: in most standard Stripe accounts, Fee is 0.00 (not negative), meaning Net = Gross refund amount.',
      'Load the CSV into Payout Splitter — it reads the literal integer-cent Fee column on every refund row rather than guessing a percentage.',
      'Check the Human Review Queue for any partial refund tied to an original charge that included sales tax or platform application fees (Stripe Connect).',
      'Export the balanced journal so Refunds debit Sales Refunds for the exact cash returned while Merchant Fees remains untouched unless Stripe explicitly credited a fee.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — $40 partial refund on a $100 sale where Stripe keeps the original $3.20 fee',
      before:
        'id,type,gross,fee,net\nch_mock_1,charge,100.00,3.20,96.80\nre_mock_1,refund,-40.00,0.00,-40.00',
      after:
        'Account,Debit,Credit,Note\nStripe Clearing,56.80,,Actual cash deposited (96.80 - 40.00) (MOCK)\nMerchant Fees,3.20,,Original fee retained by Stripe (MOCK)\nSales Refunds,40.00,,Exact partial refund (MOCK)\nGross Sales,,100.00,Original charge (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Literal Fee Column Verification',
        howToVerify: 'Inspect the Fee column on every refund row in the raw Stripe CSV.',
        expected: 'Fee = 0.00 on standard Stripe refunds (or exact negative credit if you have a legacy custom fee contract).',
        redFlag: 'Never estimate fees as 2.9% × net sales after refunds.',
      },
      {
        check: '2. Sales Tax Proration Check',
        howToVerify: 'If the original invoice included sales tax, confirm whether the partial refund reduced taxable merchandise or was a goodwill discount.',
        expected: 'Taxable refund reduces Sales Tax Payable proportionally; goodwill credit hits Discounts/Refunds.',
        redFlag: 'Ignoring tax on partial refunds overpays your state sales tax filing.',
      },
      {
        check: '3. Negative Payout / Debit Check',
        howToVerify: 'Check whether a large refund caused Stripe to pull funds from your checking account.',
        expected: 'Net Clearing line flips to a Credit matching the bank withdrawal.',
        redFlag: 'Forcing all payouts as Debits breaks sign direction on negative settlement days.',
      },
      {
        check: '4. Application Fee Refund (Stripe Connect)',
        howToVerify: 'If you use a marketplace platform, look for separate "application_fee_refund" rows.',
        expected: 'Platform fee credit reduces Platform Fee Expense.',
        redFlag: 'Missing Connect fee rows leave clearing off by the platform’s cut.',
      },
    ],
    cannotSolve: [
      'Cannot tell automatically whether a manual partial refund was a goodwill credit vs. a taxed item return unless your source CSV encodes tax separately.',
      'Does not edit or issue credit memos on individual customer invoices already inside QuickBooks.',
      'Does not resolve Stripe Radar dispute evidence or chargeback representation.',
    ],
    ctaContext: 'Stop guessing refund fees — split Stripe partial refunds using literal integer-cent CSV figures.',
  },
  {
    slug: 'stripe-eur-usd-fx-fee-quickbooks-fix',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'Fix Stripe EUR to USD FX Fee & Exchange Rate Drift in QuickBooks',
    shortTitle: 'Stripe EUR→USD FX Fee Fix',
    metaDescription:
      'Why multi-currency Stripe payouts (EUR/GBP/CAD to USD) cause penny-to-dollar drift in QuickBooks — and how to isolate FX conversion fees cleanly.',
    badge: 'Multi-Currency · FX Spread',
    symptom:
      'A European customer pays €100.00, Stripe deposits $104.12 USD into your bank, and your bookkeeping spreadsheet or AI assistant is off by $1.80–$3.50 because it used a spot exchange rate instead of Stripe’s settlement rate.',
    rootCause:
      'Stripe embeds a 1%–2% FX conversion fee inside the exchange_rate applied between customer presentment currency (EUR) and your settlement currency (USD). Using QuickBooks’ daily market rate or rounding intermediate floats guarantees a clearing mismatch.',
    steps: [
      'Export Stripe’s Balance Change from Activity CSV with settlement currency columns visible (Amount, Fee, Net in your settlement currency USD, plus Customer Currency and Exchange Rate).',
      'Always anchor your journal to Stripe’s settled home-currency Net amount (USD), never by multiplying EUR × Google/XE spot rate.',
      'Drop the CSV into Payout Splitter — every row where source currency != settlement currency is automatically flagged in the Human Review Queue with its exact settled USD figures.',
      'Decide whether to record the implied FX spread inside Merchant/FX Fees (strict accrual matching original EUR invoice) or book Gross Sales directly at the settled USD gross amount.',
      'Verify that the USD Clearing Debit matches your US bank deposit to the exact penny before importing into QuickBooks.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — €100.00 charge settled in USD via Stripe exchange rate 1.0720',
      before:
        'id,currency,gross_settlement_usd,fee_usd,net_usd,customer_currency,customer_amount,exchange_rate\nch_fx_mock,usd,107.20,4.11,103.09,eur,100.00,1.0720',
      after:
        'Account,Debit_USD,Credit_USD,Memo\nStripe Clearing (USD),103.09,,Exact USD bank settlement (MOCK)\nMerchant & FX Fees,4.11,,Stripe processing + cross-border fee (MOCK)\nGross Sales (USD),,107.20,Settled USD gross at Stripe rate 1.0720 (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Anchor on Settlement Currency',
        howToVerify: 'Check that all journal Debits and Credits use Stripe’s settlement currency column (USD), not customer currency (EUR).',
        expected: 'Every line in a single-currency QBO journal is strictly USD.',
        redFlag: 'Summing EUR and USD rows in the same column produces meaningless numbers.',
      },
      {
        check: '2. Explicit FX Flag Review',
        howToVerify: 'Inspect all multi-currency rows isolated in the Human Review Queue.',
        expected: 'Cross-border +1% and currency conversion +1% fees are accounted for.',
        redFlag: 'Assuming standard 2.9% + $0.30 domestic fees causes an immediate ~2% variance.',
      },
      {
        check: '3. Foreign-Currency Invoice Matching',
        howToVerify: 'If you originally invoiced in EUR inside QBO Multi-Currency, book the rate difference to Exchange Gain or Loss.',
        expected: 'Invoice A/R clears to €0.00 and realized FX difference hits P&L.',
        redFlag: 'Leaving small FX remainders keeps customer invoices stuck as "Partially Paid" forever.',
      },
      {
        check: '4. Exact Penny Tie-Out',
        howToVerify: 'Compare summed USD Net against the actual ACH/wire deposited by Stripe.',
        expected: '0.00 USD variance.',
        redFlag: 'Any rounding drift indicates float arithmetic or mixed presentment/settlement columns.',
      },
    ],
    cannotSolve: [
      'Does not manage QuickBooks Multi-Currency home-currency revaluation adjustments for open foreign A/R balances.',
      'Does not fetch historical ECB or IRS spot exchange rates for separate tax reporting.',
      'Does not split a single CSV containing mixed settlement bank accounts (e.g., both a EUR bank payout and a USD bank payout) into one journal without splitting by settlement currency first.',
    ],
    ctaContext: 'Catch every cross-border FX row before it breaks your QuickBooks clearing account.',
  },
  {
    slug: 'nonprofit-ticket-donation-split-stripe-qbo',
    category: 'payout',
    toolId: 'payout-splitter',
    title: 'Nonprofit Ticket + Donation Split from Stripe to QuickBooks Online',
    shortTitle: 'Nonprofit Ticket/Donation Split',
    metaDescription:
      'Properly separate event ticket revenue, optional add-on donations, and donor-covered Stripe fees from a single Stripe payout for QuickBooks Online nonprofit accounting.',
    badge: 'Nonprofit · Fund Accounting',
    symptom:
      'A fundraising gala checkout collects $150 for a ticket, $50 as an extra tax-deductible donation, and $6.10 as a "cover the fee" option — all in one $206.10 Stripe charge. Booking it as one lump sum breaks Form 990 and donor acknowledgment reporting.',
    rootCause:
      'Standard payment exports put the combined total on one Stripe charge row, burying the split inside Description/Metadata text (e.g., "Gala Ticket $150 + Donation $50 + Fee Cover $6.10"). Generic AI tools routinely misread or drop mixed-memo lines.',
    steps: [
      'Export both your Stripe Payout Reconciliation CSV and your fundraising/ticketing platform’s order export (e.g., Givebutter, Eventbrite, Donorbox, or Stripe Checkout metadata CSV).',
      'Load your Stripe payout file into Payout Splitter locally: any row with mixed ticket/donation notes or unmatched metadata is halted in the Human Review Queue instead of guessed.',
      'Split each combined charge into its distinct nonprofit accounts: Event Ticket Revenue (exchange transaction), Unrestricted/Restricted Contributions (donation), Donor Fee Offset (contribution), and Merchant Processing Fees (expense).',
      'Never net donor-covered fees directly against Merchant Fees — record gross fee expense and record the donor’s fee contribution as Contribution Revenue per GAAP/nonprofit standards.',
      'Export the balanced QuickBooks Online journal CSV and verify net debit to Stripe Clearing equals the exact bank deposit.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — $206.10 combined gala charge split cleanly for nonprofit GAAP',
      before:
        'id,gross,fee,net,description\nch_npo_mock,206.10,6.28,199.82,"Gala Ticket $150 + Extra Donation $50 + Cover Fee $6.10"',
      after:
        'Account,Debit,Credit,Class_or_Fund\nStripe Clearing,199.82,,General\nMerchant Processing Fees,6.28,,Annual Gala\nEvent Ticket Revenue,,150.00,Annual Gala (Exchange)\nDonations - Unrestricted,,56.10,Annual Gala ($50 + $6.10 fee cover) (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Gross Fee Reporting (No Netting)',
        howToVerify: 'Confirm full Stripe fee ($6.28) is in Expense and donor fee-cover ($6.10) is in Contributions.',
        expected: 'Both gross fee expense and gross contribution are visible on Statement of Activities.',
        redFlag: 'Netting them hides real fundraising costs and fails nonprofit audit review.',
      },
      {
        check: '2. Exchange vs. Contribution Split',
        howToVerify: 'Verify fair-market value of the event ticket is separate from the tax-deductible donation.',
        expected: 'Ticket portion in Earned/Event Revenue; donation portion in Contributions.',
        redFlag: 'Lumping ticket value into tax-deductible donations causes IRS receipt errors.',
      },
      {
        check: '3. Restricted Fund Tagging',
        howToVerify: 'Check whether any donation memo designates a restricted fund (e.g., Scholarship Fund).',
        expected: 'Flagged in Human Review Queue and tagged to the right QuickBooks Class/Project.',
        redFlag: 'Depositing restricted gifts into unrestricted general funds violates donor intent.',
      },
      {
        check: '4. Total Split Reconciles to Gross',
        howToVerify: 'Sum Ticket + Donation + Fee Cover credits for every split row.',
        expected: 'Equals exact Stripe Gross charge ($206.10) to the penny.',
        redFlag: 'Any dropped memo fragment immediately breaks journal balance.',
      },
    ],
    cannotSolve: [
      'Does not generate IRS 501(c)(3) tax acknowledgment letters or sync donor CRM profiles (Bloomerang, Little Green Light, Salesforce NPSP).',
      'Cannot invent a ticket-vs-donation split if your export contains only a lump dollar amount with zero memo or metadata breakdown.',
      'Does not auto-create QuickBooks Classes or Projects that do not yet exist in your QBO file.',
    ],
    ctaContext: 'Isolate mixed-memo nonprofit charges cleanly in the Human Review Queue before importing to QBO.',
  },
];

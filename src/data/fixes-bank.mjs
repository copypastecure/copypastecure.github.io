export const BANK_FIXES = [
  {
    slug: 'bank-csv-to-quickbooks-3-column-format',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Convert Bank CSV to QuickBooks 3-Column Format (Date, Description, Amount)',
    shortTitle: 'QuickBooks 3-Column CSV Format',
    metaDescription:
      'Format any bank statement CSV into QuickBooks Online’s exact 3-column layout (Date, Description, Amount) locally. Fix date formats, currency symbols, and sign errors.',
    badge: 'QuickBooks Online · 3-Column',
    symptom:
      'QuickBooks Online throws "Something went wrong — check your CSV format" or skips half your transactions when uploading a bank export that has extra balance, check number, or memo columns.',
    rootCause:
      'QuickBooks Online’s 3-column importer strictly expects a single signed Amount column (positive for deposits/inflows, negative with a leading minus `-` for withdrawals/outflows), clean dates without day-of-week text, and no currency symbols or stray commas inside amounts.',
    steps: [
      'Download your raw CSV statement from your bank portal (keep the original untouched as an audit backup).',
      'Drop the file into Bank CSV to QBO locally in your browser and select the "QuickBooks 3-Column (Date, Description, Amount)" preset.',
      'Map your bank’s Posting Date (not Transaction Date if different), Payee/Description, and Amount (or let the tool merge separate Debit/Credit columns into one signed Amount).',
      'Verify that `$`, commas inside amounts, parentheses negatives, and summary header/footer rows are stripped cleanly before export.',
      'In QuickBooks Online, go to Transactions → Bank transactions → Link account dropdown → Upload from file, map the 3 columns, and verify the preview signs before clicking Import.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Messy 6-column bank CSV normalized to QBO 3-column CSV',
      before:
        'Posted Date,Description,Debit,Credit,Balance,Status\n11/04/2026,"OFFICE SUPPLY CO #12","$48.20","","$12,410.80",Posted\n11/05/2026,"CLIENT ACH DEPOSIT","","$2,500.00","$14,910.80",Posted',
      after:
        'Date,Description,Amount\n11/04/2026,OFFICE SUPPLY CO #12,-48.20\n11/05/2026,CLIENT ACH DEPOSIT,2500.00',
    },
    auditChecks: [
      {
        check: '1. Exact 3-Column Schema',
        howToVerify: 'Inspect the header row and first 3 lines of the exported CSV.',
        expected: 'Exactly 3 columns: Date, Description, Amount — no trailing blank columns.',
        redFlag: 'Extra trailing commas or unescaped commas in descriptions shift Amount into column 4.',
      },
      {
        check: '2. Clean Signed Numerics',
        howToVerify: 'Verify Amount contains only digits, optional leading `-`, and decimal `.` (no `$`, no `,`, no `()`).',
        expected: '`-48.20` and `2500.00` (plain signed decimals).',
        redFlag: '`$1,200.00` or `(48.20)` frequently causes QBO to read the row as 0 or fail.',
      },
      {
        check: '3. Date Consistency',
        howToVerify: 'Check whether your QBO company expects `MM/DD/YYYY` (US) or `DD/MM/YYYY` (UK/AU/CA).',
        expected: 'All rows follow one uniform 4-digit-year date pattern with zero timestamps.',
        redFlag: 'Mixing `11/05/2026` and `2026-11-05` swaps months and days on ambiguous dates like 04/05.',
      },
      {
        check: '4. Net Cash Flow Check',
        howToVerify: 'Sum the exported Amount column and compare against Ending Balance − Opening Balance.',
        expected: 'Exact match to the penny.',
        redFlag: 'Mismatch means a header summary row or pending transaction slipped through.',
      },
    ],
    cannotSolve: [
      'Does not convert PDF bank statements into CSV (you need a CSV/Excel export from your bank first).',
      'Does not automatically categorize expenses into QuickBooks Chart of Accounts — QBO Bank Rules handle categorization after upload.',
      'Does not bypass QuickBooks Online’s 350 KB / 1,000-row practical upload comfort ceiling (split multi-year CSVs into quarterly batches).',
    ],
    ctaContext: 'Convert any bank export into a clean QuickBooks 3-column CSV locally in seconds.',
  },
  {
    slug: 'bank-csv-to-quickbooks-4-column-format',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Convert Bank CSV to QuickBooks 4-Column Format (Date, Description, Credit, Debit)',
    shortTitle: 'QuickBooks 4-Column CSV Format',
    metaDescription:
      'Build a spotless QuickBooks 4-column CSV (Date, Description, Credit, Debit) with positive unsigned amounts in separate columns. Runs 100% locally in your browser.',
    badge: 'QuickBooks Online · 4-Column',
    symptom:
      'You select QuickBooks Online’s 4-column upload option, but QBO rejects the file or imports expenses as deposits because your Debit column still has minus signs (`-45.00`) or both columns contain `0.00`.',
    rootCause:
      'In QuickBooks Online’s 4-column layout (Date, Description, Credit, Debit), money-in and money-out must live in separate columns as POSITIVE numbers (no minus signs), and the unused column on each row should be blank rather than `0.00`.',
    steps: [
      'Export your bank or credit card CSV from online banking.',
      'Open Bank CSV to QBO in your browser and select the "QuickBooks 4-Column (Date, Description, Credit, Debit)" output mode.',
      'Confirm how your source file indicates money-out (negative sign, parentheses, a Type = "Debit" flag, or already-split columns).',
      'Let the deterministic converter strip minus signs from the Debit column and leave the opposite column cleanly empty on every row.',
      'Upload to QuickBooks Online, choose "4 columns" during mapping, and spot-check the first 3 rows in QBO’s review preview.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Signed 3-column export converted to strict QBO 4-column format',
      before:
        'Date,Memo,Amount\n2026-11-08,STRIPE PAYOUT,1420.50\n2026-11-09,CLOUD HOSTING BILL,-89.00',
      after:
        'Date,Description,Credit,Debit\n11/08/2026,STRIPE PAYOUT,1420.50,\n11/09/2026,CLOUD HOSTING BILL,,89.00',
    },
    auditChecks: [
      {
        check: '1. Zero Minus Signs in Credit/Debit',
        howToVerify: 'Search the exported CSV for `-` inside the Credit and Debit columns.',
        expected: 'All amounts in both Credit and Debit columns are strictly positive.',
        redFlag: 'A negative number in the Debit column double-negates in QBO and posts as a deposit!',
      },
      {
        check: '2. Mutual Exclusivity Per Row',
        howToVerify: 'Check that no row has non-empty values in BOTH Credit and Debit at once.',
        expected: 'Every transaction populates exactly one of Credit or Debit.',
        redFlag: 'Putting `0.00` in the opposite column can trigger QuickBooks validation warnings.',
      },
      {
        check: '3. Account Type Direction Check',
        howToVerify: 'Verify whether you are importing into a Checking account vs. a Credit Card liability account.',
        expected: 'Inflows = Credit (money received), Outflows = Debit (money spent) for QBO’s upload wizard.',
        redFlag: 'Confusing accounting Debits/Credits with bank-statement Credit/Debit flips the entire month.',
      },
      {
        check: '4. Total Credits − Total Debits',
        howToVerify: 'Compute SUM(Credit) − SUM(Debit) on the exported CSV.',
        expected: 'Equals net balance movement on your bank statement to the cent.',
        redFlag: 'Variance indicates a zero-amount memo row or dropped refund row.',
      },
    ],
    cannotSolve: [
      'Does not auto-detect whether your bookkeeper prefers 3-column or 4-column imports (both produce identical QBO transactions once mapped properly).',
      'Does not generate `.QBO` Web Connect XML files — it creates clean `.CSV` files for QuickBooks Online’s CSV importer.',
      'Does not merge split check memo lines from paper check images.',
    ],
    ctaContext: 'Generate error-free QuickBooks 4-column CSVs with zero minus-sign reversals.',
  },
  {
    slug: 'credit-card-csv-reversed-signs-quickbooks',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Fix Credit Card CSV Reversed Signs in QuickBooks Online (Amex, Capital One, Chase)',
    shortTitle: 'Credit Card Reversed Signs Fix',
    metaDescription:
      'Credit card purchases imported as payments in QuickBooks? Flip reversed CSV signs deterministically in your browser before importing to QBO.',
    badge: 'Credit Card · Sign Reversal',
    symptom:
      'You upload a credit card CSV (like Amex or Discover) to QuickBooks Online and every dinner, flight, and software charge shows up under "Received" instead of "Spent" — while your card payments show up as expenses.',
    rootCause:
      'Card issuers like American Express export charges as POSITIVE numbers (`+124.50`) and payments/credits as NEGATIVE numbers (`-500.00`) because they represent changes to your card balance owed. QuickBooks’ 3-column CSV importer expects spending to be NEGATIVE (`-124.50`) and payments/credits to be POSITIVE (`+500.00`).',
    steps: [
      'Open your raw credit card CSV and check ONE known purchase (e.g., AWS or coffee) and ONE card payment.',
      'If purchases are positive (`+42.00`) and card payments are negative (`-1000.00`), your issuer uses inverted card-liability signs.',
      'Drop the CSV into Bank CSV to QBO locally and toggle "Invert Amount Signs (Credit Card Mode)".',
      'Confirm in the live preview table that every known purchase now shows as negative (`-42.00` spent) and every refund or payment shows as positive (`+1000.00` received).',
      'Export the clean CSV and import into your Credit Card account in QuickBooks Online — verify the "Spent" vs "Received" preview screen before confirming.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Amex-style card signs flipped for QuickBooks Online 3-column upload',
      before:
        'Date,Description,Amount\n11/02/2026,AIRLINE TICKET MOCK,412.80\n11/15/2026,AUTOPAY PAYMENT THANK YOU,-1500.00',
      after:
        'Date,Description,Amount\n11/02/2026,AIRLINE TICKET MOCK,-412.80\n11/15/2026,AUTOPAY PAYMENT THANK YOU,1500.00',
    },
    auditChecks: [
      {
        check: '1. Known Charge Sanity Test',
        howToVerify: 'Pick 2 unmistakable expenses (e.g., Uber, Office Depot) in the output CSV.',
        expected: 'Both carry a leading minus `-` sign in 3-column mode (or sit in Debit/Spent).',
        redFlag: 'Positive numbers on purchases will book expenses as credit card refunds.',
      },
      {
        check: '2. Card Payment Sanity Test',
        howToVerify: 'Locate your monthly autopay / payment row.',
        expected: 'Positive number in 3-column mode (reducing credit card liability in QBO).',
        redFlag: 'A negative card payment doubles your credit card balance instead of paying it down.',
      },
      {
        check: '3. Statement Credits & Cashback',
        howToVerify: 'Check any merchant refund or statement credit row.',
        expected: 'Same sign as payments (positive in 3-column QBO CSV).',
        redFlag: 'If you manually flipped signs in Excel using ABS(), refunds accidentally turn into extra charges!',
      },
      {
        check: '4. QBO Preview Checkbox Check',
        howToVerify: 'On QuickBooks’ import review screen, do NOT ALSO tick "Reverse sign" if you already flipped the CSV.',
        expected: 'Flip signs once (in the CSV), never twice.',
        redFlag: 'Double-flipping puts you right back where you started.',
      },
    ],
    cannotSolve: [
      'Does not fix already-accepted transactions inside your QuickBooks Credit Card register (those must be excluded/deleted in QBO first before re-importing).',
      'Does not split employee sub-card statements into separate QBO sub-accounts automatically unless your CSV has a Card Member column you filter first.',
      'Does not match payments against your checking account automatically — you match the transfer inside QBO Bank Feeds.',
    ],
    ctaContext: 'Flip inverted credit card CSV signs safely in one click without breaking merchant refunds.',
  },
  {
    slug: 'fix-parentheses-negative-numbers-bank-csv',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Fix Parentheses Negative Numbers like ($45.00) in Bank CSV Exports',
    shortTitle: 'Fix ($45.00) Parentheses Negatives',
    metaDescription:
      'Convert accounting-style parentheses negatives like ($1,240.50) into standard -1240.50 decimals so QuickBooks, Xero, and Python parsers stop rejecting your CSV.',
    badge: 'Number Parsing · Formatting',
    symptom:
      'Your bank or accounting export formats withdrawals in accounting parentheses like `($142.50)` or `(1,200.00)`. QuickBooks Online either rejects the file with an invalid amount error or silently imports those rows as `$0.00` or positive deposits.',
    rootCause:
      'Parentheses notation is an Excel/accounting display convention, not a standard RFC 4180 numeric value. Importers expecting IEEE/decimal strings fail whenever a field starts with `(` or contains currency symbols and thousands commas inside quotes.',
    steps: [
      'Never use raw Find & Replace `(` → `-` in Excel, because leaving the trailing `)` turns the cell into broken text like `-142.50)`.',
      'Drop your bank CSV into Bank CSV to QBO locally in your browser.',
      'The deterministic parser recognizes `($1,240.50)`, `(1240.50)`, `$(45.00)`, and trailing-minus `45.00-` patterns and converts them into clean integer-cent signed strings (`-1240.50`, `-45.00`).',
      'Inspect the summary check showing how many parentheses-negative rows were normalized and verify none became positive.',
      'Export the normalized CSV ready for QuickBooks Online, Xero, or clean Excel math.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Accounting parentheses & trailing-minus rows normalized cleanly',
      before:
        'Date,Description,Amount\n11/03/2026,WIRE FEE,"($35.00)"\n11/04/2026,WAREHOUSE RENT,"(2,450.00)"\n11/05/2026,CUSTOMER DEPOSIT,"$5,100.00"',
      after:
        'Date,Description,Amount\n11/03/2026,WIRE FEE,-35.00\n11/04/2026,WAREHOUSE RENT,-2450.00\n11/05/2026,CUSTOMER DEPOSIT,5100.00',
    },
    auditChecks: [
      {
        check: '1. Zero Remaining Parentheses in Amount',
        howToVerify: 'Inspect the exported Amount column for any `(` or `)` characters.',
        expected: '0 parentheses characters in numeric columns.',
        redFlag: 'Even one unparsed row like `(35.00)` can fail the entire QuickBooks CSV import.',
      },
      {
        check: '2. Negative Count Match',
        howToVerify: 'Count rows containing `(` in the source Amount column vs. rows starting with `-` in the output.',
        expected: 'Exact 1-to-1 match.',
        redFlag: 'Fewer negative rows means some outflows were silently stripped into positives!',
      },
      {
        check: '3. Description Parentheses Preserved',
        howToVerify: 'Verify vendor memos like `ACME CORP (NY)` were NOT altered.',
        expected: 'Only numeric amount columns are normalized; descriptions remain intact.',
        redFlag: 'Global find-and-replace corrupts vendor names and check references.',
      },
      {
        check: '4. Thousands Comma Stripped',
        howToVerify: 'Verify amounts ≥ 1,000 appear as `-2450.00` without embedded commas.',
        expected: 'Clean unquoted numeric strings.',
        redFlag: 'Unquoted thousands commas split a single number into two broken CSV columns.',
      },
    ],
    cannotSolve: [
      'Does not interpret European decimal commas (`-1.240,50`) unless you explicitly select European decimal locale mode.',
      'Does not extract numeric tables out of scanned PDF statements.',
      'Does not reformat Excel `.xlsx` custom cell styling (works on CSV exports).',
    ],
    ctaContext: 'Convert ($1,240.50) accounting negatives into clean QuickBooks/Xero decimals locally.',
  },
  {
    slug: 'chase-bank-csv-import-quickbooks-error',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Fix Chase Bank CSV Import Errors in QuickBooks Online',
    shortTitle: 'Chase Bank CSV → QBO Error Fix',
    metaDescription:
      'Troubleshoot Chase Checking & Chase Ink CSV import failures in QuickBooks Online: trailing commas, Check/Slip columns, Pending rows, and date quirks.',
    badge: 'Chase · QuickBooks Online',
    symptom:
      'You export a CSV from Chase Business Checking or Chase Ink, upload it to QuickBooks Online, and get a generic "We can’t read this file" error — or descriptions get truncated and rows shift sideways.',
    rootCause:
      'Chase Checking CSV exports notoriously include a trailing comma on every line (creating an empty phantom column after `Check or Slip #`), mix `Details` (`DEBIT`/`CREDIT`/`DSLIP`) with signed amounts, and sometimes embed commas inside merchant descriptions without clean quoting.',
    steps: [
      'Download the `.CSV` activity file from Chase (Account Activity → Download → Comma Delimited).',
      'Drop the Chase CSV into Bank CSV to QBO locally in your browser — it automatically trims Chase’s infamous trailing empty column and handles both Chase Checking (`Posting Date`) and Chase Credit Card (`Post Date`) schemas.',
      'Verify whether any `Pending` rows appear at the top of the file and quarantine them so they do not duplicate later when settled.',
      'Choose QuickBooks 3-Column output and verify signs: Chase Checking already uses negative outflows, whereas some Chase Card statements need checking against known charges.',
      'Export the sanitized 3-column CSV and upload cleanly to QuickBooks Online.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Chase Checking CSV with trailing phantom comma cleaned for QBO',
      before:
        'Details,Posting Date,Description,Amount,Type,Balance,Check or Slip #,\nDEBIT,11/12/2026,"AMZN Mktp US*MOCK",-64.90,ACH_DEBIT,9410.10,,\nCREDIT,11/13/2026,"STRIPE TRANSFER MOCK",1820.00,ACH_CREDIT,11230.10,,',
      after:
        'Date,Description,Amount\n11/12/2026,AMZN Mktp US*MOCK,-64.90\n11/13/2026,STRIPE TRANSFER MOCK,1820.00',
    },
    auditChecks: [
      {
        check: '1. Trailing Phantom Column Removed',
        howToVerify: 'Open the exported CSV in a plain text viewer and check the end of each line.',
        expected: 'No stray trailing `,` at the end of header or data rows.',
        redFlag: 'Chase’s extra comma breaks column-count validation in strict importers.',
      },
      {
        check: '2. Posting Date Used (Not Transaction Date)',
        howToVerify: 'Confirm Chase Credit Card exports mapped `Post Date`, not `Transaction Date`.',
        expected: 'Dates match your official monthly Chase statement.',
        redFlag: 'Using Transaction Date pushes month-end charges into the wrong reconciliation period.',
      },
      {
        check: '3. Check Numbers Preserved in Description',
        howToVerify: 'If you wrote paper checks, verify `Check #1042` is appended to Description before dropping extra columns.',
        expected: 'Check numbers remain searchable in QuickBooks.',
        redFlag: 'Dropping the `Check or Slip #` column silently loses check lookup audit trails.',
      },
      {
        check: '4. Balance Delta Tie-Out',
        howToVerify: 'Sum exported Amounts vs. Chase ending balance minus opening balance for the date slice.',
        expected: 'Exact $0.00 difference.',
        redFlag: 'Off by one row usually means a top-of-file Pending transaction or check deposit slip was mishandled.',
      },
    ],
    cannotSolve: [
      'Does not reconnect Chase’s live OAuth bank feed inside QuickBooks Online when Chase requires re-authentication.',
      'Does not download Chase check front/back images or wire beneficiary PDFs.',
      'Does not recover Chase activity older than Chase’s portal CSV export limit (typically 24 months; older periods require statement PDFs).',
    ],
    ctaContext: 'Strip Chase’s trailing commas and extra columns into a clean QBO CSV in seconds.',
  },
  {
    slug: 'amex-csv-to-quickbooks-online-fix',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Fix Amex CSV to QuickBooks Online Import (Flipped Signs & Multi-Card Columns)',
    shortTitle: 'Amex CSV → QuickBooks Fix',
    metaDescription:
      'Prepare American Express Business Gold/Platinum/Blue CSVs for QuickBooks Online: invert positive charges, filter employee cards, and clean multiline addresses.',
    badge: 'American Express · QBO',
    symptom:
      'Uploading an American Express CSV straight into QuickBooks Online flips every purchase into a payment, chokes on Amex’s multiline merchant address fields, or mixes employee sub-card rows together.',
    rootCause:
      'Amex CSV exports use liability-positive signs (charges are positive, payments are negative) and when "Include all additional transaction details" is checked, Amex embeds literal newline breaks inside the `Address` and `Extended Details` columns.',
    steps: [
      'In Amex Online, go to Statements & Activity → Download → CSV (you can use either the basic 3-column or detailed export).',
      'Drop the Amex CSV into Bank CSV to QBO locally — the parser handles quoted multiline `Extended Details` cleanly without splitting one charge across 3 broken rows.',
      'Enable "Invert Signs (Credit Card Mode)" so Amex charges (`+85.00`) become QuickBooks outflows (`-85.00`) and autopayments (`-2400.00`) become QuickBooks inflows (`+2400.00`).',
      'If you track employee cards as separate QBO sub-accounts, filter or tag by `Card Member` before exporting so each sub-card maps cleanly.',
      'Download the clean 3-column CSV and import into QuickBooks Online under your Amex Credit Card account.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Amex detailed CSV with reversed signs & multiline details sanitized',
      before:
        'Date,Description,Card Member,Amount,Extended Details\n11/06/2026,"SAAS VENDOR MOCK","JANE DOE",149.00,"Line 1\nRef 9921"\n11/14/2026,"MOBILE PAYMENT - THANK YOU","JANE DOE",-1200.00,"Payment"',
      after:
        'Date,Description,Amount\n11/06/2026,SAAS VENDOR MOCK (JANE DOE),-149.00\n11/14/2026,MOBILE PAYMENT - THANK YOU (JANE DOE),1200.00',
    },
    auditChecks: [
      {
        check: '1. Sign Flip Verified on Charge + Payment',
        howToVerify: 'Check 1 restaurant/SaaS charge and 1 "PAYMENT - THANK YOU" line in the output.',
        expected: 'Charge is negative (`-149.00`); payment is positive (`1200.00`).',
        redFlag: 'If charges are still positive, QuickBooks will invert your entire Amex register.',
      },
      {
        check: '2. Zero Broken Multiline Rows',
        howToVerify: 'Compare total data row count in the exported CSV against transaction count on Amex portal.',
        expected: '1 transaction = exactly 1 physical CSV line.',
        redFlag: 'Broken newlines inside Extended Details create orphan rows with invalid dates.',
      },
      {
        check: '3. Foreign Spend Memo Preserved',
        howToVerify: 'Check any non-USD Amex travel charges.',
        expected: 'USD billed amount is imported; foreign currency note stays inside Description.',
        redFlag: 'Importing the foreign currency amount column instead of USD breaks statement reconciliation.',
      },
      {
        check: '4. Statement Total Tie-Out',
        howToVerify: 'Compare sum of exported charges against "New Charges" on your Amex statement PDF.',
        expected: 'Exact penny match.',
        redFlag: 'Difference usually means a Pending charge or membership fee credit was outside the date window.',
      },
    ],
    cannotSolve: [
      'Does not resolve Amex Business Connect API outages inside QuickBooks Online’s live Bank Feeds.',
      'Does not automatically split hotel folios (room vs. meals vs. tax) that Amex only exports as a single total.',
      'Does not auto-attach PDF receipts to QuickBooks transactions.',
    ],
    ctaContext: 'Fix Amex’s inverted signs and multiline details locally before uploading to QuickBooks.',
  },
  {
    slug: 'bank-statement-csv-to-xero-format',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Format Any Bank Statement CSV for Xero Bank Statement Import',
    shortTitle: 'Bank CSV → Xero Statement Format',
    metaDescription:
      'Convert messy bank exports into Xero’s exact bank statement CSV schema (*Date, *Amount, Payee, Description, Reference, Check Number) locally in your browser.',
    badge: 'Xero · Bank Statement Import',
    symptom:
      'Xero rejects your bank statement CSV with "Invalid date or amount" or imports your Payee and Reference fields jumbled together because your bank’s columns do not match Xero’s statement template.',
    rootCause:
      'Xero Bank Statement imports require `*Date` and `*Amount` as a single signed numeric column (positive = received/deposit, negative = spent/withdrawal), clean ISO or regional dates, and properly escaped commas inside Payee/Description.',
    steps: [
      'Export the raw transaction CSV from your bank for the exact gap dates missing from your Xero bank feed.',
      'Drop the file into Bank CSV to QBO locally and pick the "Xero Bank Statement CSV" preset (`*Date,*Amount,Payee,Description,Reference,Check Number`).',
      'Map your bank’s separate Debit/Credit columns (if any) into Xero’s single signed `*Amount` column, and strip currency symbols, parentheses, and Pending rows.',
      'Ensure dates match your Xero organization’s region format or unambiguous `YYYY-MM-DD` ISO dates.',
      'In Xero, open Accounting → Bank accounts → Manage Account → Import a Statement, upload the CSV, and confirm the opening/closing running check.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Raw bank export mapped cleanly to Xero Bank Statement CSV',
      before:
        'Txn Date,Merchant,Debit,Credit,Ref\n2026-11-11,AWS EMEA,214.30,,INV-882\n2026-11-12,STRIPE UK,,1940.00,PO-441',
      after:
        '*Date,*Amount,Payee,Description,Reference,Check Number\n2026-11-11,-214.30,AWS EMEA,AWS EMEA,INV-882,\n2026-11-12,1940.00,STRIPE UK,STRIPE UK,PO-441,',
    },
    auditChecks: [
      {
        check: '1. Exact Mandatory Headers',
        howToVerify: 'Confirm `*Date` and `*Amount` headers are spelled cleanly and populated on every row.',
        expected: 'Zero blank dates and zero blank amounts.',
        redFlag: 'Blank subtotal or footer rows at the bottom of bank CSVs cause Xero import errors.',
      },
      {
        check: '2. Xero Bank Account Sign Rule',
        howToVerify: 'Verify money spent is negative (`-214.30`) and money received is positive (`1940.00`) for both bank and credit card accounts in Xero.',
        expected: 'Outflows negative, inflows positive.',
        redFlag: 'Importing positive expenses on a credit card statement creates bogus Receive Money lines.',
      },
      {
        check: '3. Feed Overlap Cutoff',
        howToVerify: 'Check the exact date of the last imported line already in Xero’s Statement Lines tab.',
        expected: 'Zero date overlap with existing Xero feed lines.',
        redFlag: 'Overlapping even 1 day forces manual deletion of duplicate statement lines in Xero.',
      },
      {
        check: '4. Statement Balance Check',
        howToVerify: 'Verify Xero’s "Statement Balance" matches your bank PDF immediately after import.',
        expected: 'Statement balance equals official bank closing balance to $0.00.',
        redFlag: 'Any gap means a missing day, reversed sign, or dropped fee row.',
      },
    ],
    cannotSolve: [
      'Does not bypass Xero’s native direct bank feed authorization or Yodlee/Plaid feed connections.',
      'Does not auto-match imported statement lines to open Xero bills/invoices (you click OK / Match in Xero Reconcile).',
      'Does not convert multi-currency rows into a single Xero bank account (Xero bank accounts are single-currency).',
    ],
    ctaContext: 'Turn any stubborn bank CSV into a clean Xero Statement import file locally.',
  },
  {
    slug: 'remove-pending-rows-bank-csv-quickbooks',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Remove Pending & Authorized Rows from Bank CSV Before Importing to QuickBooks',
    shortTitle: 'Remove Pending Rows from Bank CSV',
    metaDescription:
      'Stop Pending restaurant holds and temporary gas authorizations from creating ghost duplicates in QuickBooks or Xero. Quarantine Pending rows deterministically.',
    badge: 'Data Hygiene · Pending Holds',
    symptom:
      'You export a CSV mid-month, import it into QuickBooks, and next week your register has ghost duplicates — like a `$60.00` restaurant hold that later posted as `$72.00` with tip.',
    rootCause:
      'Many bank portals include `Pending`, `Authorized`, `Processing`, or blank-Post-Date rows at the top of CSV downloads. Pending authorizations change final amounts (tips, FX settlement, hotel deposits) or disappear completely once settled.',
    steps: [
      'Check your raw bank CSV for a `Status` column (`Pending`, `Authorized`, `Hold`), a blank `Post Date`, or dates literally reading `"Pending"`.',
      'Drop the file into Bank CSV to QBO locally — the deterministic filter automatically quarantines all Pending/Unauthorized rows into a separate "Excluded Pending Queue" so you can inspect them without letting them pollute your export.',
      'Note the latest settled `Post Date` in your exported CSV (e.g., `2026-11-15`) and write it down as your clean cutoff watermark.',
      'Import only settled/posted transactions into QuickBooks or Xero.',
      'Next month, start your bank export strictly AFTER your previous cutoff watermark so nothing gets missed or duplicated.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Quarantining Pending tip/hotel holds before QBO export',
      before:
        'Post Date,Status,Description,Amount\n,Pending,BISTRO GRILL AUTH MOCK,-60.00\n11/14/2026,Posted,CLOUD STORAGE MOCK,-29.00\n11/13/2026,Posted,CLIENT WIRE MOCK,3200.00',
      after:
        'Date,Description,Amount\n11/14/2026,CLOUD STORAGE MOCK,-29.00\n11/13/2026,CLIENT WIRE MOCK,3200.00\n# Quarantined (1 row): BISTRO GRILL AUTH MOCK (-60.00, Pending)',
    },
    auditChecks: [
      {
        check: '1. Zero Blank or Text Dates',
        howToVerify: 'Inspect the Date column for blanks or literal words like `Pending` or `Processing`.',
        expected: '100% valid posted dates.',
        redFlag: 'A literal `Pending` text string crashes QBO’s date parser.',
      },
      {
        check: '2. Quarantined Count Reviewed',
        howToVerify: 'Check the exact count and sum of excluded Pending rows shown in the review queue.',
        expected: 'Only genuine unsettled holds were excluded — zero real posted rows dropped.',
        redFlag: 'Never blindly delete rows without reviewing what was removed.',
      },
      {
        check: '3. Cutoff Date Watermark Recorded',
        howToVerify: 'Record the last settled date included in this batch.',
        expected: 'Clear non-overlapping boundary for next import.',
        redFlag: 'Re-importing the same cutoff date without checking duplicates same-day settled transactions.',
      },
      {
        check: '4. Posted Balance Tie-Out',
        howToVerify: 'Compare exported sum against your bank’s "Posted Balance" (NOT "Available Balance").',
        expected: 'Matches Posted/Current Balance cleanly.',
        redFlag: 'Available Balance includes pending holds and will never match posted CSVs.',
      },
    ],
    cannotSolve: [
      'Cannot detect a Pending row if your bank strips the Status column and prints today’s date on an unsettled hold with zero visual marker.',
      'Does not auto-delete previously imported pending rows already sitting inside QuickBooks.',
      'Does not wait or poll your bank until pending holds settle.',
    ],
    ctaContext: 'Automatically quarantine Pending & Authorized bank rows before they create QuickBooks duplicates.',
  },
  {
    slug: 'fix-duplicate-bank-transactions-csv-import',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Prevent & Fix Duplicate Bank Transactions When Importing CSVs to QuickBooks',
    shortTitle: 'Prevent Duplicate Bank CSV Imports',
    metaDescription:
      'Why QuickBooks CSV uploads create duplicate transactions — and how to spot overlapping exports vs. legitimate same-day identical charges locally.',
    badge: 'Deduplication · Safe Import',
    symptom:
      'After manually uploading a CSV to cover a bank feed outage, your QuickBooks register shows duplicate copies of rent, software bills, or customer deposits — throwing off your bank reconciliation.',
    rootCause:
      'Unlike `.QBO`/OFX files that embed unique bank `FITID` transaction IDs, plain `.CSV` files have no universal transaction ID. QuickBooks cannot reliably tell whether two `$15.00` rows on `11/10/2026` are a double-upload or two real coffees.',
    steps: [
      'Before exporting a recovery CSV from your bank, open your QuickBooks Bank Register and note the EXACT last date already imported by the bank feed.',
      'Drop your bank CSV into Bank CSV to QBO locally and set a strict Start/End date window to slice out already-imported dates.',
      'Inspect the built-in Potential Duplicate Review Queue: identical `(Date, Description, Amount)` rows are FLAGGED for human review rather than blindly deleted.',
      'Keep legitimate same-day repeats (e.g., two `$45.00` UPS shipments or two `$100.00` customer payments) while removing true overlap rows.',
      'Export the sliced CSV and verify QuickBooks’ register ending balance immediately after importing.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Flagging exact duplicates without silently deleting legitimate repeats',
      before:
        'Date,Description,Amount\n11/10/2026,COURIER LABEL MOCK,-14.50\n11/10/2026,COURIER LABEL MOCK,-14.50\n11/09/2026,ALREADY IN FEED MOCK,-200.00',
      after:
        '# Date cutoff >= 2026-11-10 removes 11/09/2026 overlap row.\n# Human Review Flag: 2x identical rows on 11/10/2026 (-14.50) -> User confirms BOTH are real shipments (kept). (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Boundary Day Check',
        howToVerify: 'Inspect every transaction on the exact boundary date between your live feed and your CSV.',
        expected: 'Each boundary-day transaction exists once — not zero times, not twice.',
        redFlag: 'Half-imported outage days are the #1 source of duplicate or missing bank rows.',
      },
      {
        check: '2. Legitimate Repeats Protected',
        howToVerify: 'Review flagged duplicate groups instead of clicking blind "Remove Duplicates" in Excel.',
        expected: 'Real identical-amount purchases (e.g., 2 airline tickets, 2 shipping labels) stay intact.',
        redFlag: 'Excel’s blind Remove Duplicates silently deletes real expenses and breaks reconciliation!',
      },
      {
        check: '3. Row Count vs. Statement PDF',
        howToVerify: 'Compare total posted transactions for the month in QuickBooks against your bank statement summary ("Number of Deposits" & "Number of Withdrawals").',
        expected: 'Exact count match on both deposits and withdrawals.',
        redFlag: 'Extra transaction count immediately exposes hidden duplicates.',
      },
      {
        check: '4. Ending Balance Proof',
        howToVerify: 'Reconcile the statement ending date and ending balance in QuickBooks.',
        expected: 'Reconciliation Difference = $0.00.',
        redFlag: 'If Difference equals a specific transaction amount, search for that exact dollar amount as a duplicate.',
      },
    ],
    cannotSolve: [
      'Does not connect to QuickBooks to scan or bulk-delete duplicates already sitting in your live QBO register.',
      'Does not generate synthetic bank `FITID` keys for `.QBO` Web Connect files.',
      'Cannot know which of two identical rows is a real second purchase without your confirmation in the review queue.',
    ],
    ctaContext: 'Slice clean date windows and flag potential bank CSV duplicates safely without blind deletion.',
  },
  {
    slug: 'quickbooks-desktop-offline-bank-csv-prep',
    category: 'bank',
    toolId: 'bank-csv-to-qbo',
    title: 'Prep Clean Bank CSVs for QuickBooks Desktop & Offline Importers (Zero Cloud Upload)',
    shortTitle: 'QuickBooks Desktop Offline CSV Prep',
    metaDescription:
      'Prepare strict, clean bank statement CSVs for QuickBooks Desktop CSV/IIF importers and offline bookkeeping workflows without uploading client banking data to third-party servers.',
    badge: 'QuickBooks Desktop · Privacy-First',
    symptom:
      'You run QuickBooks Desktop (Pro/Premier/Accountant/Enterprise) or an offline bookkeeping workflow and need spotless, standardized bank CSVs for IIF/Batch Enter/CSV-to-QBO converters — without uploading sensitive client bank files to random web converters.',
    rootCause:
      'QuickBooks Desktop Batch Enter Transactions and local CSV-to-QBO utilities choke on messy bank exports containing BOM markers, quoted thousands commas, parentheses negatives, multiline memos, and mixed date formats.',
    steps: [
      'Open Bank CSV to QBO in your browser — all parsing happens 100% locally in memory (you can even disconnect Wi-Fi after page load and verify 0 network uploads).',
      'Drop your client’s raw bank or credit card CSV into the tool.',
      'Normalize dates (`MM/DD/YYYY`), strip currency symbols and parentheses negatives, fix credit card sign direction, and collapse any stray newlines inside memo fields.',
      'Review any Quarantined Pending or Flagged Duplicate rows before exporting.',
      'Export the spotless UTF-8 (no BOM) or standard CSV ready for QuickBooks Desktop Batch Enter, Transaction Pro, or local IIF conversion.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Strict clean CSV prepared locally for QuickBooks Desktop Batch Enter',
      before:
        'Date,Payee,Memo,Amount\n2026-11-01,"ACME, INC.","Inv #402\nNet 30","($1,250.00)"',
      after:
        'Date,Description,Amount\n11/01/2026,"ACME, INC. - Inv #402 Net 30",-1250.00',
    },
    auditChecks: [
      {
        check: '1. Zero-Upload Privacy Verification',
        howToVerify: 'Open Browser DevTools → Network tab while loading and exporting the client CSV.',
        expected: 'Zero outbound POST/PUT requests containing transaction data.',
        redFlag: 'Never upload client banking statements or SSNs/account numbers to unknown cloud CSV converters.',
      },
      {
        check: '2. Single-Line Record Hygiene',
        howToVerify: 'Verify every row is strictly single-line with no embedded line breaks in Memo/Description.',
        expected: 'Line count equals Header + Transaction Count.',
        redFlag: 'Embedded newlines break Batch Enter clipboard paste and legacy IIF parsers.',
      },
      {
        check: '3. Strict MM/DD/YYYY Formatting',
        howToVerify: 'Check US QuickBooks Desktop date compatibility across all rows.',
        expected: 'Clean `MM/DD/YYYY` dates with 4-digit year.',
        redFlag: 'Two-digit years or ISO timestamps fail older Desktop importers.',
      },
      {
        check: '4. Control Total Match',
        howToVerify: 'Verify Total Inflows, Total Outflows, and Net Change match the paper/PDF bank statement.',
        expected: '0.00 penny discrepancy before pasting into Batch Enter.',
        redFlag: 'Catching a sign error before Batch Enter saves 30 minutes of manual undo in Desktop.',
      },
    ],
    cannotSolve: [
      'Does not directly output proprietary Intuit `.QBO` Web Connect (FID-signed OFX) or `.IIF` files directly — it outputs sanitized `.CSV` ready for Batch Enter or your trusted local converter.',
      'Does not bypass QuickBooks Desktop discontinued Web Connect subscription limits.',
      'Does not edit `.QBW` company files directly.',
    ],
    ctaContext: 'Sanitize client bank CSVs 100% locally in your browser with zero cloud uploads.',
  },
];

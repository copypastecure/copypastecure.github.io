export const CSV_FIXES = [
  {
    slug: 'fix-excel-dropped-leading-zeros-zip-sku',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'Fix Excel Dropping Leading Zeros in ZIP Codes, SKUs & UPCs (CSV Safe Repair)',
    shortTitle: 'Fix Dropped Leading Zeros (ZIP/SKU)',
    metaDescription:
      'Stop Microsoft Excel from turning ZIP 02138 into 2138 or SKU 004192 into 4192 and UPCs into 8.90E+11. Protect and restore leading zeros locally in your browser.',
    badge: 'Excel · Leading Zeros',
    symptom:
      'You double-click a CSV in Excel, edit one unrelated column, hit Save, and suddenly every Northeast US ZIP code (`02138`, `07030`) has 4 digits, your SKUs (`004192`) fail warehouse matching, and 12-digit UPC barcodes turned into `8.90123E+11`.',
    rootCause:
      'Double-clicking a `.CSV` in Excel triggers Excel’s aggressive type-inference engine, which converts any digits-only string into an IEEE-754 floating-point number — stripping leading zeros permanently and rounding numbers over 15 digits to zeros on save.',
    steps: [
      'Check if you still have the original untouched CSV before Excel saved over it (if Excel already saved scientific notation over a 16+ digit ID, the trailing digits are unrecoverable — always start from the raw export).',
      'Drop your CSV into CSV Rescue Kit locally in your browser.',
      'Mark identifier columns (`ZIP`, `Postal Code`, `SKU`, `UPC`, `EAN`, `Phone`, `Account Number`) as Protected Text — you can also zero-pad broken 4-digit US ZIPs back to 5 digits deterministically.',
      'Export either as a clean RFC 4180 CSV (for direct upload to Shopify/WMS without opening in Excel) OR with Excel-safe text preservation (`="02138"` option when humans must inspect in Excel).',
      'If you ever must open a raw CSV in Excel manually, use Data → From Text/CSV → Transform Data → set ID columns to Text instead of double-clicking.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Restoring 5-digit US ZIPs and protecting SKU/UPC text columns',
      before:
        'Order_ID,ZIP,SKU,UPC\nORD-MOCK-1,2138,4192,8.90123E+11\nORD-MOCK-2,7030,008811,012345678905',
      after:
        'Order_ID,ZIP,SKU,UPC\nORD-MOCK-1,"02138","004192","[FLAGGED: Scientific notation already truncated by Excel - check raw export]"\nORD-MOCK-2,"07030","008811","012345678905" (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Plain-Text Verification (Not Excel!)',
        howToVerify: 'Open the exported CSV in Notepad, VS Code, or TextEdit — never double-click in Excel to verify.',
        expected: 'Leading zeros (`02138`, `004192`) are visibly present in raw bytes.',
        redFlag: 'Opening the file in Excel to "check" it and pressing Ctrl+S re-destroys the zeros.',
      },
      {
        check: '2. Scientific Notation Scan',
        howToVerify: 'Search the file for `E+` in SKU, UPC, Tracking, or Order ID columns.',
        expected: 'Zero `E+` strings anywhere in identifier columns.',
        redFlag: 'Any `E+11` or `E+15` string means Excel already corrupted that cell before you ran the tool.',
      },
      {
        check: '3. Fixed-Length Padding Audit',
        howToVerify: 'Verify US 5-digit ZIP codes all have length 5 (not 4) and EAN-13 codes have length 13.',
        expected: '100% conformant lengths; exceptions flagged in Review Queue.',
        redFlag: 'Do not blindly zero-pad Canadian/UK alphanumeric postal codes like `M5V 2T6`!',
      },
      {
        check: '4. Importer Compatibility Check',
        howToVerify: 'Ensure you only use `="02138"` formula wrappers for human Excel viewing, NOT for Shopify/WMS API uploads.',
        expected: 'Standard quoted CSV for software uploads; Excel-safe export only for Excel viewing.',
        redFlag: 'Uploading `="02138"` directly into shipping software may store literal `=` signs.',
      },
    ],
    cannotSolve: [
      'Cannot recover lost trailing digits of 16+ digit credit card numbers or tracking IDs that Excel already rounded to `0000` and saved over (for example `123456789012345678` saved as `1.23457E+17`). You must re-export the source CSV.',
      'Cannot guess variable-length SKU padding automatically if your catalog mixes 5-digit and 7-digit SKUs without a fixed length rule.',
      'Does not change Microsoft Excel’s default global file-association behavior on your operating system.',
    ],
    ctaContext: 'Protect and repair ZIP, SKU, and UPC leading zeros locally without Excel corrupting them.',
  },
  {
    slug: 'fix-shift-jis-garbled-japanese-csv',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'Fix Shift-JIS Garbled Japanese CSV (Mojibake 文字化け) in Excel & UTF-8 Tools',
    shortTitle: 'Fix Shift-JIS Garbled Japanese CSV',
    metaDescription:
      'Repair garbled Japanese CSV text (Shift-JIS / CP932 vs UTF-8 BOM mojibake) 100% locally in your browser without uploading customer addresses or order sheets.',
    badge: 'Encoding · Shift-JIS / UTF-8',
    symptom:
      'You open a Japanese CSV export from Rakuten, Yahoo Shopping, Base, a Japanese bank, or accounting software in Excel or a web importer and every kanji/kana name turns into unreadable mojibake (`Š”Ž®‰ïŽÐ` or `ãƒ†ã‚¹ãƒˆ`).',
    rootCause:
      'Japanese legacy portals export in Shift-JIS (CP932), while modern SaaS tools export UTF-8 without BOM. Microsoft Excel on Windows/Mac assumes Shift-JIS or Windows-1252 when a UTF-8 CSV lacks a 3-byte BOM (`EF BB BF`), and UTF-8 parsers choke on Shift-JIS bytes.',
    steps: [
      'Do NOT save the garbled file in Excel — once Excel writes replacement characters (`???` or ``) back to disk, the original Japanese bytes are permanently destroyed.',
      'Drop the untouched original CSV into CSV Rescue Kit locally in your browser.',
      'Use the instant encoding detector & live preview to confirm exact byte decoding: `Shift-JIS (CP932)` vs `UTF-8` vs `EUC-JP`.',
      'Pick your target output encoding based on where the file is going: **UTF-8 with BOM** (opens cleanly with double-click in Excel AND modern apps) or **Shift-JIS (CP932)** (required by legacy Japanese carrier/ERP portals).',
      'Inspect sample Japanese names, prefectures, and full-width symbols (`株式会社`, `〒`, `①`, `髙`) in the preview before downloading.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Decoding Shift-JIS CP932 bytes cleanly into UTF-8 with BOM',
      before:
        'Order_No,Customer_Name,Address\nJP-MOCK-01,"Š”Ž®‰ïŽÐƒTƒ“ƒvƒ‹","“Œ‹ž“s a’J‹æ1-2-3"  (UTF-8 viewer misreading Shift-JIS)',
      after:
        'Order_No,Customer_Name,Address\nJP-MOCK-01,"株式会社サンプル","東京都渋谷区1-2-3"  (UTF-8 with BOM — MOCK)',
    },
    auditChecks: [
      {
        check: '1. Zero Replacement Characters',
        howToVerify: 'Search the converted output for `` (U+FFFD) or unexpected `???`.',
        expected: '0 replacement characters across the entire file.',
        redFlag: 'Presence of `` means either wrong source encoding or CP932 extended kanji (like `髙`, `﨑`, `①`) lost under strict JIS.',
      },
      {
        check: '2. CP932 / Windows-31J Extended Kanji Check',
        howToVerify: 'Inspect customer names containing machine-dependent characters (`髙`, `﨑`, `㈱`, `①`).',
        expected: 'Decoded via CP932/Shift_JIS superset so extended characters survive intact.',
        redFlag: 'Strict ISO Shift-JIS drops `髙` and circled numbers.',
      },
      {
        check: '3. BOM Header Matching Destination',
        howToVerify: 'Confirm whether your destination portal expects UTF-8 with BOM (Excel/Shopify) or Shift-JIS without BOM (legacy JP ERPs).',
        expected: 'Target encoding matches exact downstream import spec.',
        redFlag: 'Some strict CLI scripts choke on the invisible 3-byte UTF-8 BOM in the first column header.',
      },
      {
        check: '4. Line Ending & Column Count',
        howToVerify: 'Confirm row count and column count stayed identical before and after transcoding.',
        expected: 'Exact same number of rows and columns.',
        redFlag: 'Byte-level half-width/backslash `5C` issues in naive Shift-JIS splitters can break quoted commas.',
      },
    ],
    cannotSolve: [
      'Cannot un-corrupt a file that was ALREADY opened garbled in Excel and re-saved with literal `???` overwriting the original bytes — always start from the original raw download.',
      'Does not translate Japanese text into English (only repairs character encoding cleanly).',
      'Does not convert proprietary `.xls` binary workbooks — works on `.csv` / `.tsv` text exports.',
    ],
    ctaContext: 'Fix Shift-JIS & UTF-8 BOM Japanese CSV mojibake locally — zero customer data uploaded.',
  },
  {
    slug: 'fix-multiline-notes-breaking-csv-columns',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'Fix Multiline Notes & Embedded Line Breaks Breaking CSV Columns',
    shortTitle: 'Fix Multiline CSV Broken Rows',
    metaDescription:
      'Stop customer delivery notes, multi-line addresses, and Enter keystrokes inside CSV cells from splitting one order into 3 broken rows. Flatten newlines locally.',
    badge: 'CSV Structure · Newlines',
    symptom:
      'A customer typed a 3-line delivery instruction ("Leave by side gate\\nRing bell twice\\nThanks!") in a checkout form. When you import the CSV into Excel, shipping software, or an ERP, lines 2 and 3 spill into Column A as broken ghost rows with missing Order IDs.',
    rootCause:
      'While RFC 4180 technically allows `\\n` or `\\r\\n` inside double-quoted CSV fields, many legacy importers, quick Python `line.split(",")` scripts, and shipping portals split strictly by physical newline first — shattering every multiline cell into orphaned fragments.',
    steps: [
      'Do NOT try to manually backspace broken rows in Excel — it takes forever and risks shifting columns on row 412.',
      'Drop the raw CSV into CSV Rescue Kit locally in your browser.',
      'The state-machine RFC 4180 parser properly respects quoted fields so multiline notes stay attached to their true parent record.',
      'Enable "Flatten Embedded Newlines Inside Cells" and pick your clean separator (e.g., space ` `, pipe ` | `, or semicolon `; `) so every logical record becomes exactly ONE physical line.',
      'Inspect the report showing how many multiline records were repaired, plus any malformed unclosed-quote rows isolated in the Human Review Queue, then download the strict single-line CSV.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Customer delivery note with embedded newlines flattened safely',
      before:
        'Order_ID,Customer,Delivery_Note,Total\nORD-MOCK-88,Sam Lee,"Leave by side gate\nCode: 4412\nCall on arrival",79.50',
      after:
        'Order_ID,Customer,Delivery_Note,Total\nORD-MOCK-88,Sam Lee,"Leave by side gate | Code: 4412 | Call on arrival",79.50',
    },
    auditChecks: [
      {
        check: '1. Physical Lines = Logical Records + 1',
        howToVerify: 'Check total line count of the exported file vs. total Order/Record count + 1 header row.',
        expected: 'Exact 1-to-1 equality (e.g., 250 orders = 251 lines).',
        redFlag: 'Extra physical lines mean embedded `\\r` or `\\n` characters still remain inside cells.',
      },
      {
        check: '2. Uniform Column Count Per Row',
        howToVerify: 'Verify every single row has the exact same column count as the header row.',
        expected: '100% consistent column width across all rows.',
        redFlag: 'Any row with fewer or more columns signals an unescaped double quote (`"`) inside raw data.',
      },
      {
        check: '3. Totals & Numeric Columns Intact',
        howToVerify: 'Verify the Total/Amount column stayed aligned on repaired rows (not shifted into Column A).',
        expected: 'Sum of Total column matches your source platform dashboard.',
        redFlag: 'Shifted columns silently drop revenue from the broken orders.',
      },
      {
        check: '4. Unclosed Quote Review',
        howToVerify: 'Check the Human Review Queue for inch marks like `24" Monitor` that lacked proper CSV quote escaping.',
        expected: 'Every malformed quote row reviewed and fixed explicitly.',
        redFlag: 'One unclosed `"` can swallow 50 downstream rows into a single giant cell!',
      },
    ],
    cannotSolve: [
      'Cannot automatically reconstruct a CSV that was ALREADY broken by a naive line splitter and saved without quotes before reaching this tool.',
      'Does not preserve multi-paragraph formatting if your destination actually wants rich HTML line breaks (`<br>`).',
      'Cannot guess column boundaries if a source system exported raw unquoted commas AND unquoted newlines simultaneously.',
    ],
    ctaContext: 'Collapse embedded multiline CSV cells into clean single-line records locally in seconds.',
  },
  {
    slug: 'fix-excel-sum-returning-zero-trailing-spaces',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'Fix Excel SUM() Returning 0 Due to Trailing Spaces, Text Numbers & Hidden Characters',
    shortTitle: 'Fix Excel SUM() Returning Zero',
    metaDescription:
      'Why =SUM(D2:D500) returns 0 or ignores half your CSV rows in Excel: trailing spaces, invisible NBSPs, currency text, and how to strip them deterministically.',
    badge: 'Excel · Broken SUM()',
    symptom:
      'You open a CSV export in Excel, type `=SUM(E2:E200)`, and Excel proudly displays `0.00` — or silently skips 37 rows that look identical to normal numbers on screen.',
    rootCause:
      'Web portals and ERP exports frequently wrap numbers with trailing regular spaces (`"42.50 "`), invisible non-breaking spaces (`\\u00A0`), thin spaces, zero-width spaces (`\\u200B`), or leading apostrophes/currency symbols. Excel stores those cells as TEXT, and `SUM()` silently treats text cells as zero without throwing an error!',
    steps: [
      'Spot the clue in Excel: left-aligned numbers (or green corner triangles) indicate numbers stored as text — even if `TRIM()` fails, because Excel’s `TRIM()` does NOT remove non-breaking spaces (`CHAR(160)`).',
      'Drop the CSV into CSV Rescue Kit locally in your browser.',
      'Run "Strip Invisible Whitespace & Normalize Numeric Columns" — it removes leading/trailing ASCII spaces, NBSP (`\\u00A0`), zero-width spaces (`\\u200B`), and BOM ghosts from numeric fields.',
      'Review the summary diff showing the exact count of cleaned cells and any non-numeric text values (like `"N/A"` or `"TBD"`) flagged in the Human Review Queue.',
      'Download the clean CSV, open in Excel, and verify `=SUM()` and `=COUNT()` now include 100% of your numeric rows.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Invisible NBSP (\\u00A0) and trailing spaces making Excel SUM() fail',
      before:
        'Invoice,Amount\nINV-MOCK-1," 120.00\u00A0"\nINV-MOCK-2,"$85.50 "\nINV-MOCK-3,"44.50\u200B"  # Excel =SUM() returns 0!',
      after:
        'Invoice,Amount\nINV-MOCK-1,120.00\nINV-MOCK-2,85.50\nINV-MOCK-3,44.50  # Excel =SUM() returns 250.00 (MOCK)',
    },
    auditChecks: [
      {
        check: '1. COUNT() vs. COUNTA() Parity',
        howToVerify: 'In Excel, compare `=COUNT(B2:B200)` (numeric cells) against `=COUNTA(B2:B200)` (all non-empty cells).',
        expected: 'COUNT equals COUNTA exactly on every numeric column.',
        redFlag: 'If COUNTA is higher than COUNT, hidden text-numbers are STILL being skipped by SUM()!',
      },
      {
        check: '2. Zero Hidden Unicode Control Chars',
        howToVerify: 'Check CSV Rescue Kit’s invisible-character scan report.',
        expected: '0 NBSP (`U+00A0`), 0 ZWSP (`U+200B`), 0 stray `\\t` inside amount cells.',
        redFlag: 'Standard Excel `TRIM()` misses `U+00A0` and `U+200B` every time.',
      },
      {
        check: '3. Control Total Match',
        howToVerify: 'Compare your new `=SUM()` result against the total shown in the source portal.',
        expected: 'Matches to the exact penny.',
        redFlag: 'If still off, check for European decimal commas (`42,50`) or parentheses negatives (`(42.50)`).',
      },
      {
        check: '4. Non-Numeric Text Preserved',
        howToVerify: 'Confirm genuine text cells (like Vendor Names or SKUs) were only trimmed cleanly and NOT turned into numbers.',
        expected: 'Leading zeros in SKU/ZIP columns remain protected.',
        redFlag: 'Aggressive global numeric conversion destroys ZIP codes and SKUs.',
      },
    ],
    cannotSolve: [
      'Does not repair broken formulas inside existing `.xlsx` workbooks (operates on `.csv` files before import).',
      'Cannot guess numeric values for literal text strings like `"Pending"` or `"Call for quote"` — those are flagged for human review.',
      'Does not auto-fix mixed US (`1,200.50`) and EU (`1.200,50`) numbers inside the exact same column without explicit locale selection.',
    ],
    ctaContext: 'Strip invisible trailing spaces and NBSP characters so Excel SUM() stops silently skipping rows.',
  },
  {
    slug: 'shopify-export-csv-garbled-excel-fix',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'Fix Shopify Export CSV Garbled Characters & Broken HTML Columns in Excel',
    shortTitle: 'Shopify CSV Garbled in Excel Fix',
    metaDescription:
      'Shopify exports UTF-8 without BOM, causing garbled accents (cafÃ©), mangled prices, and broken multiline HTML descriptions in Excel. Fix Shopify CSVs locally.',
    badge: 'Shopify · E-Commerce',
    symptom:
      'You export Products or Orders from Shopify Admin, double-click the CSV in Excel, and accented characters (`café`, `München`, `£`, `€`, `™`, `日本語`) turn into `cafÃ©` and `Â£19.99`, while saving in Excel breaks Shopify re-import.',
    rootCause:
      'Shopify exports standard UTF-8 WITHOUT a Byte Order Mark (BOM). Microsoft Excel assumes legacy Windows-1252 / MacRoman when opening BOM-less UTF-8 CSVs, corrupting every non-ASCII character — and if you click Save in Excel, it permanently saves the mojibake and strips ZIP/SKU leading zeros.',
    steps: [
      'Re-export a fresh untouched CSV from Shopify Admin (never repair a file that Excel already saved over with broken characters).',
      'Drop the Shopify CSV into CSV Rescue Kit locally in your browser.',
      'Select the **Shopify → Excel Safe Round-Trip** preset: adds a clean UTF-8 BOM (`EF BB BF`) so Excel renders `é`, `£`, `€`, and CJK characters properly, protects Variant SKU / Barcode / Shipping Zip leading zeros, and validates multiline `Body (HTML)` quoting.',
      'Make your edits carefully — or use CSV Rescue Kit’s built-in local find/clean/dedupe rules without even opening Excel.',
      'Before re-importing into Shopify Admin, verify all required Shopify columns (`Handle`, `Title`, `Variant SKU`, `Variant Price`) kept exact spelling and row alignment.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Shopify product export rescued from Excel UTF-8 BOM corruption',
      before:
        'Handle,Title,Variant SKU,Variant Price\ncafe-mug-mock,"CafÃ© Mug â€” 12oz",4091,18.00  (Opened in Excel without BOM + SKU 004091 dropped)',
      after:
        'Handle,Title,Variant SKU,Variant Price\ncafe-mug-mock,"Café Mug — 12oz","004091",18.00  (UTF-8 with BOM + SKU preserved — MOCK)',
    },
    auditChecks: [
      {
        check: '1. Accent & Currency Symbol Preview',
        howToVerify: 'Inspect 3 rows containing `é`, `—`, `£`, `€`, or `™` in raw preview and Excel.',
        expected: 'Zero `Ã`, `Â`, or `â€”` mojibake sequences.',
        redFlag: 'Uploading `CafÃ©` back to Shopify overwrites live storefront product titles!',
      },
      {
        check: '2. Handle & Image Row Integrity',
        howToVerify: 'Verify multi-variant / multi-image rows still share the exact same `Handle` value.',
        expected: 'Sorting did not separate variant rows from their parent Handle.',
        redFlag: 'Sorting a Shopify Product CSV in Excel without preserving row order scrambles product images across wrong SKUs.',
      },
      {
        check: '3. Variant Barcode / SKU Zeros Intact',
        howToVerify: 'Check Variant SKU and Variant Barcode in plain text.',
        expected: 'All leading zeros intact and zero `E+11` scientific notation.',
        redFlag: 'Broken barcodes break Shopify POS scanner lookups.',
      },
      {
        check: '4. Dry-Run Test on 3 Products First',
        howToVerify: 'Import a 3-row slice into Shopify before uploading a 5,000-row catalog overwrite.',
        expected: 'All 3 test products display cleanly with intact descriptions and inventory.',
        redFlag: 'Never check "Overwrite any current products with the same handle" without testing a small slice first.',
      },
    ],
    cannotSolve: [
      'Does not connect to the Shopify Admin API to bulk-edit metafields or inventory locations directly.',
      'Cannot recover product descriptions if you already sorted and scrambled a Shopify CSV in Excel and deleted the backup.',
      'Does not optimize or host product image URLs referenced in `Image Src`.',
    ],
    ctaContext: 'Add clean UTF-8 BOM and protect Shopify SKUs & HTML columns locally before touching Excel.',
  },
  {
    slug: 'ebay-inventory-csv-leading-zero-fix',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'Fix eBay Seller Hub Inventory CSV Leading Zeros (UPC, EAN, Item Number & Custom Label)',
    shortTitle: 'eBay Inventory CSV Leading-Zero Fix',
    metaDescription:
      'Stop Excel from turning eBay 12-digit Item Numbers into 3.94E+11 and stripping leading zeros from UPCs, Postal Codes, and Custom Labels (SKUs).',
    badge: 'eBay Seller Hub · Catalog',
    symptom:
      'You download an eBay Seller Hub Reports CSV to update prices or quantities, open it in Excel, re-upload it, and eBay rejects every listing because Item Numbers became `3.94128E+11` and UPCs/SKUs lost their leading zeros.',
    rootCause:
      'eBay Item Numbers are 12-digit numeric IDs, and UPC/EAN product identifiers frequently begin with `0`. Excel automatically converts 12+ digit numbers to scientific notation (`3.94E+11`) and strips leading zeros on save, making eBay Seller Hub unable to match any existing listing.',
    steps: [
      'Download a fresh active listings CSV from eBay Seller Hub → Reports → Downloads (do NOT open it by double-clicking in Excel first).',
      'Drop the fresh eBay CSV into CSV Rescue Kit locally in your browser.',
      'Lock `Item number`, `Custom label (SKU)`, `UPC`, `EAN`, `ISBN`, and `Postal Code` as Strict Text columns so leading zeros and full 12–13 digit integers are preserved verbatim.',
      'Use CSV Rescue Kit’s clean editor/validator to check for corrupted `E+` values, invisible spaces in `Start price`, and malformed quotes in `Title` (max 80 chars).',
      'Export a clean UTF-8 CSV and upload directly to eBay Seller Hub → Reports → Uploads.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Protecting eBay 12-digit Item Numbers and 0-prefixed UPCs',
      before:
        'Action,Item number,Custom label (SKU),UPC,Start price\nRevise,3.94128E+11,482,12345678905,24.99  (Corrupted by Excel)',
      after:
        'Action,Item number,Custom label (SKU),UPC,Start price\nRevise,"394128445102","00482","012345678905",24.99  (Exact digits preserved — MOCK)',
    },
    auditChecks: [
      {
        check: '1. Zero Scientific Notation in Item Number',
        howToVerify: 'Inspect the `Item number` column in plain text for any `E+` string.',
        expected: 'Exact 12-digit integer strings on every Revise/End row.',
        redFlag: 'Any `E+11` row will fail eBay Seller Hub upload with "Invalid Item ID".',
      },
      {
        check: '2. Exact UPC/EAN Digit Lengths',
        howToVerify: 'Verify UPCs are 12 digits (including leading `0`) and EANs are 13 digits.',
        expected: '100% valid lengths or explicit `"Does not apply"` where permitted.',
        redFlag: '11-digit stripped UPCs fail eBay catalog validation.',
      },
      {
        check: '3. Action Header Row Intact',
        howToVerify: 'Check that eBay’s exact `Action(SiteID=US|Country=US|Currency=USD|Version=1193)` header string was NOT renamed.',
        expected: 'Exact Seller Hub template header preserved verbatim.',
        redFlag: 'Renaming the Action header causes Seller Hub to reject the entire batch.',
      },
      {
        check: '4. Price & Quantity Numeric Purity',
        howToVerify: 'Verify `Start price` has no `$` symbol and `Quantity` is a clean integer.',
        expected: '`24.99` and `5`, no trailing spaces.',
        redFlag: 'Currency symbols or NBSP characters cause silent price-update skips.',
      },
    ],
    cannotSolve: [
      'Cannot recover exact 12-digit eBay Item Numbers once Excel has already overwritten them as `3.94E+11` (you must re-download from eBay Seller Hub).',
      'Does not sync live eBay inventory quantities via the eBay Trading/Inventory API.',
      'Does not validate category-specific eBay Item Specifics rules across all 10,000+ eBay categories.',
    ],
    ctaContext: 'Protect eBay Item Numbers, SKUs, and UPC leading zeros locally before uploading to Seller Hub.',
  },
  {
    slug: 'rakuten-yamato-b2-csv-shift-jis-fix',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'Fix Rakuten RMS & Yamato B2 Cloud CSV Shift-JIS Encoding & Leading-Zero Phone/Postal Errors',
    shortTitle: 'Rakuten / Yamato B2 Shift-JIS CSV Fix',
    metaDescription:
      'Repair Rakuten RMS and Yamato Transport B2 Cloud shipping CSVs locally: convert UTF-8 ↔ Shift-JIS (CP932), keep leading zeros on Japanese phone numbers (090/03) & postal codes.',
    badge: 'Rakuten · Yamato B2 · JP Ops',
    symptom:
      'Uploading a shipping CSV to Yamato B2 Cloud (ヤマト運輸 B2クラウド) or Rakuten RMS throws garbled kanji errors — OR Excel stripped the leading `0` off every Japanese phone number (`090-1234-5678` → `9012345678`) and postal code (`060-0001` → `600001`).',
    rootCause:
      'Yamato B2 Cloud and Rakuten RMS legacy CSV importers strictly require Shift-JIS (CP932) encoding with CRLF (`\\r\\n`) line endings, while modern e-commerce tools export UTF-8 — and opening the file in Excel strips leading zeros from Japanese phone numbers (`03`, `06`, `080`, `090`) and Hokkaido/Tohoku postal codes (`0xx-xxxx`).',
    steps: [
      'Export your order CSV from Shopify, BASE, Stores, or Rakuten RMS without saving over it in Excel.',
      'Drop the CSV into CSV Rescue Kit locally in your browser (100% on-device — zero Japanese customer PII leaves your computer).',
      'Protect Phone Number (`お届け先電話番号`) and Postal Code (`お届け先郵便番号`) columns as Strict Text so leading `0` digits are never stripped.',
      'Flatten any embedded line breaks inside customer delivery memos (`記事欄` / `備考`) and check for CP932 extended kanji characters (`髙`, `﨑`, `㈱`).',
      'Export strictly as **Shift-JIS (CP932) with CRLF** for direct upload to Yamato B2 Cloud or Rakuten RMS (or UTF-8 with BOM if inspecting in Excel).',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Japanese phone & Hokkaido postal code protected + Shift-JIS CP932 ready',
      before:
        'お客様管理番号,お届け先電話番号,お届け先郵便番号,お届け先名\nJP-MOCK-9,9012345678,600001,"å±±ç”° å¤ªéƒŽ"  (Zero dropped + UTF-8 mojibake)',
      after:
        'お客様管理番号,お届け先電話番号,お届け先郵便番号,お届け先名\nJP-MOCK-9,"090-1234-5678","060-0001","山田 太郎"  (Shift-JIS CP932 CRLF — MOCK)',
    },
    auditChecks: [
      {
        check: '1. Leading-Zero Phone & Postal Audit',
        howToVerify: 'Inspect Hokkaido (`06x`/`00x`) postal codes and mobile/landline phone columns (`03`, `06`, `080`, `090`).',
        expected: 'Every Japanese phone starts with `0` and postal code is 7 digits (or `NNN-NNNN`).',
        redFlag: 'Missing leading `0` causes Yamato B2 Cloud to reject the shipping label batch.',
      },
      {
        check: '2. Shift-JIS (CP932) Character Compatibility',
        howToVerify: 'Scan for Unicode characters not representable in Shift-JIS (like emojis `🎁`, rare Kanji, or Korean/Simplified Chinese characters).',
        expected: 'Unmappable characters are explicitly flagged in the Human Review Queue instead of silently turning into `?`.',
        redFlag: 'A silent `?` prints literally on the customer’s Yamato shipping label!',
      },
      {
        check: '3. Full-Width / Half-Width Length Limits',
        howToVerify: 'Check Yamato B2 address/name character limits (e.g., 16 full-width chars per address line).',
        expected: 'Long addresses split cleanly or flagged before upload.',
        redFlag: 'Exceeding B2 field length triggers per-row import rejection.',
      },
      {
        check: '4. Local PII Safety',
        howToVerify: 'Confirm 0 outbound network requests while processing customer names, phones, and addresses.',
        expected: '100% browser-local execution (APPI / privacy compliant workflow).',
        redFlag: 'Uploading Japanese customer shipping CSVs to unknown online Shift-JIS converters leaks personal data.',
      },
    ],
    cannotSolve: [
      'Does not auto-map arbitrary custom Shopify columns into Yamato B2’s exact 95-column template schema without matching column headers first.',
      'Cannot invent missing digits if Excel already saved a phone number with broken scientific notation.',
      'Does not print thermal Yamato B2 waybill PDFs directly — you upload the clean Shift-JIS CSV into Yamato B2 Cloud.',
    ],
    ctaContext: 'Convert UTF-8 ↔ Shift-JIS (CP932) and protect Japanese phone/postal leading zeros 100% locally.',
  },
  {
    slug: 'remove-invisible-nbsp-characters-csv',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'Remove Invisible NBSP (\\u00A0), Zero-Width Spaces & Ghost Characters from CSVs',
    shortTitle: 'Remove Invisible NBSP Characters',
    metaDescription:
      'Why VLOOKUP, XLOOKUP, Pivot Tables, and SQL joins fail on cells that look identical: hidden non-breaking spaces (U+00A0) and zero-width characters. Strip them locally.',
    badge: 'Data Hygiene · Unicode Ghosts',
    symptom:
      '`=VLOOKUP("SKU-104", A:B, 2, FALSE)` returns `#N/A` even though `"SKU-104"` is staring right at you in cell A14 — and running Excel’s `=TRIM()` does nothing.',
    rootCause:
      'Data scraped from web dashboards, PDFs, Slack, Notion, or HTML admin tables frequently embeds Unicode Non-Breaking Spaces (`U+00A0` / `CHAR(160)`), Zero-Width Spaces (`U+200B`), Soft Hyphens (`U+00AD`), or mid-file BOMs (`U+FEFF`). Excel’s `TRIM()` only removes ASCII space `U+0020`, leaving invisible ghosts intact.',
    steps: [
      'Diagnose the ghost quickly: if `=LEN(A14)` is 1 or 2 characters longer than the visible text — or `=A14="SKU-104"` returns `FALSE` — you have invisible Unicode characters.',
      'Drop the CSV into CSV Rescue Kit locally in your browser.',
      'Run the "Invisible Character Scanner & Sanitizer": it highlights exact counts of `U+00A0` (NBSP), `U+200B` (Zero-Width Space), `U+FEFF` (BOM), `U+202F` (Narrow NBSP), and smart control chars.',
      'Replace NBSPs with standard ASCII spaces (and trim edges) while deleting zero-width invisible control characters cleanly.',
      'Export the sanitized CSV and re-run your VLOOKUP, XLOOKUP, Pivot Table, or database import — watch `#N/A` mismatches vanish.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Highlighting & stripping hidden U+00A0 and U+200B breaking VLOOKUP',
      before:
        'SKU,Warehouse_Qty\n"SKU-104\u00A0",25\n"\u200BSKU-105",40   # Looks normal, but VLOOKUP returns #N/A!',
      after:
        'SKU,Warehouse_Qty\nSKU-104,25\nSKU-105,40   # Pure ASCII bytes — VLOOKUP matches 100% (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Exact String Equality Test',
        howToVerify: 'Test `=A2="SKU-104"` or compare `LEN()` against visible characters on previously failing rows.',
        expected: 'Returns `TRUE` and exact visible length.',
        redFlag: 'Extra byte length means a hidden zero-width joiner or narrow NBSP survived.',
      },
      {
        check: '2. Header BOM Stripped from Column A',
        howToVerify: 'Check whether the first header cell was `\uFEFFSKU` instead of `SKU` (breaks Python `row["SKU"]` and SQL imports).',
        expected: 'Clean `SKU` header without embedded mid-string BOM.',
        redFlag: 'A stray BOM on column 1 causes `KeyError: "SKU"` in scripts and importers.',
      },
      {
        check: '3. Intentional Word Spaces Kept',
        howToVerify: 'Verify `"New\u00A0York"` became `"New York"` (regular space) rather than `"NewYork"` (glued together).',
        expected: 'NBSP converts to normal ASCII space `0x20`, then edges are trimmed.',
        redFlag: 'Blindly deleting NBSP instead of converting to space merges words together.',
      },
      {
        check: '4. Real Unicode Text Untouched',
        howToVerify: 'Confirm legitimate accented letters, Japanese/Chinese text, and symbols remained intact.',
        expected: 'Only invisible whitespace/control ghosts are normalized.',
        redFlag: 'ASCII-only stripping destroys international customer names and addresses.',
      },
    ],
    cannotSolve: [
      'Does not resolve genuine spelling differences (`"SKU-104"` vs `"SKU_104"` or `"Inc."` vs `"Inc"`) — those require explicit normalization rules.',
      'Does not edit live cloud Google Sheets in place (export CSV → clean locally → re-import).',
      'Does not automatically fix invisible characters embedded inside binary `.xlsx` macros.',
    ],
    ctaContext: 'Detect and purge invisible NBSP and zero-width characters locally in one pass.',
  },
  {
    slug: 'clean-messy-csv-without-uploading-data',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'How to Clean Messy CSV Files Without Uploading Sensitive Data to Cloud AI or Web Tools',
    shortTitle: 'Clean Messy CSV Offline (Zero Upload)',
    metaDescription:
      'Need to clean payroll, customer PII, tax, or banking CSVs without uploading them to ChatGPT or cloud converters? Use 100% browser-local deterministic CSV tools.',
    badge: 'Privacy · Zero-Upload',
    symptom:
      'You have a messy CSV full of customer names, emails, payroll amounts, or client bank statements. Company policy (GDPR, HIPAA, SOC 2, NDA, or plain common sense) forbids pasting it into ChatGPT or uploading it to random free online CSV websites.',
    rootCause:
      'Most "free online CSV cleaner" websites upload your entire file to an opaque backend server (and ChatGPT/Claude send every row over the network to third-party inference APIs, while also risking silent AI hallucination on large tables).',
    steps: [
      'Verify true local execution before trusting ANY browser tool: open Chrome/Safari/Firefox DevTools → Network tab, then turn on Airplane Mode / Offline mode after the page finishes loading.',
      'Load your sensitive CSV into CSV Rescue Kit (or Payout Splitter / Bank CSV to QBO) — everything executes purely inside your local browser JavaScript engine.',
      'Run deterministic repairs: fix Shift-JIS/UTF-8 BOM encoding, flatten multiline notes, strip invisible NBSPs, protect leading zeros, remove blank rows, and review flagged anomalies.',
      'Verify in the Network tab that **0 bytes** of your CSV left your laptop.',
      'Download the cleaned CSV straight from browser memory (`Blob` download) and close the tab — nothing is stored in the cloud.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Verifiable 0-byte upload architecture for sensitive back-office files',
      before:
        'Employee_ID,Name,Postal,Bonus\n00142,"Alex Rivera\u00A0","02138","($0.00)"  -> Risky if pasted into cloud LLM chat',
      after:
        'Employee_ID,Name,Postal,Bonus\n"00142","Alex Rivera","02138",0.00  -> Cleaned 100% in browser RAM, 0 network calls (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Offline / Airplane Mode Proof',
        howToVerify: 'Load the tool page, toggle browser DevTools Network → "Offline", then drop and clean your CSV.',
        expected: 'Cleaning and export succeed 100% identically while offline.',
        redFlag: 'If a "local" web tool errors when offline, it was secretly sending your file to a server.',
      },
      {
        check: '2. Zero Silent AI Edits',
        howToVerify: 'Review the deterministic transformation log (exact rows touched, exact characters stripped).',
        expected: 'Every single byte change is rule-based, repeatable, and auditable.',
        redFlag: 'Probabilistic LLM rewrites can silently alter names, dates, or numbers on row 318.',
      },
      {
        check: '3. Raw Source Backup Kept',
        howToVerify: 'Keep the original downloaded file read-only until your downstream import is verified.',
        expected: 'Clear separation between `raw-export.csv` and `cleaned-export.csv`.',
        redFlag: 'Overwriting original exports eliminates your audit trail.',
      },
      {
        check: '4. Local Disk Cleanup',
        howToVerify: 'After importing into your secure ERP/accounting system, clear temporary Downloads copies per your data-retention policy.',
        expected: 'No stray PII CSVs left sitting in ~/Downloads for months.',
        redFlag: 'Browser tools don’t upload your file, but unencrypted laptops still need Downloads hygiene.',
      },
    ],
    cannotSolve: [
      'Does not encrypt files at rest on your local hard drive (use FileVault/BitLocker for disk encryption).',
      'Browser RAM limits apply for truly massive multi-gigabyte CSV dumps (over ~200 MB is better handled with local CLI tools like `duckdb`, `xsv`, or `miller`).',
      'Does not replace formal legal/compliance sign-off for regulated HIPAA/PCI environments that ban browser handling altogether.',
    ],
    ctaContext: 'Clean sensitive CSVs 100% inside your browser RAM — test it offline in Airplane Mode.',
  },
  {
    slug: 'deduplicate-spreadsheet-csv-locally',
    category: 'csv',
    toolId: 'csv-rescue-kit',
    title: 'Deduplicate Spreadsheet CSVs Locally Without Accidentally Deleting Real Rows',
    shortTitle: 'Deduplicate CSV Locally (Safe Review)',
    metaDescription:
      'Safely find and remove duplicate rows in large CSV files right in your browser. Inspect exact vs. key-column duplicates before deleting anything.',
    badge: 'Deduplication · Audit-Safe',
    symptom:
      'You merged two CRM, order, or contact CSV exports and now have duplicate rows — but Excel’s "Remove Duplicates" blindly deletes rows without showing you which fields differed (like a newer phone number or an identical legitimate second order).',
    rootCause:
      'Blind deduplication collapses either full rows or a single key column (like Email or Order ID) by keeping the first row and silently discarding everything else — often throwing away updated metadata or destroying genuine repeat transactions.',
    steps: [
      'Drop your combined CSV into CSV Rescue Kit locally in your browser (nothing uploaded).',
      'First run Invisible Whitespace & Case Normalization on your key column (because `"alice@example.com"` and `"Alice@example.com "` look distinct to naive deduplicators!).',
      'Choose your deduplication key: Exact Full-Row Match vs. Specific Key Column(s) (e.g., `Email`, `Order_ID`, or `Date + Amount + Merchant`).',
      'Inspect the **Duplicate Review Queue**: see every duplicate cluster side-by-side before choosing Keep First, Keep Last, or Flag Conflicting Columns (same Email, different Phone/Address).',
      'Export both the clean deduplicated CSV AND (optionally) a separate Audit CSV of removed duplicates so nothing disappears without a paper trail.',
    ],
    mockExample: {
      caption: 'MOCK SAMPLE DATA — Catching hidden-space duplicate & flagging conflicting phone update',
      before:
        'Email,Name,Phone\nalice@mock.test,Alice Chen,555-0100\n"Alice@mock.test ",Alice Chen,555-0199  # Hidden space + newer phone!',
      after:
        '# Flagged in Review Queue: Same normalized email (alice@mock.test), conflicting Phone (555-0100 vs 555-0199).\n# User picks Keep Latest -> alice@mock.test,Alice Chen,555-0199 (MOCK)',
    },
    auditChecks: [
      {
        check: '1. Before = Kept + Removed',
        howToVerify: 'Verify `Input Row Count = Clean Export Rows + Removed Duplicate Rows`.',
        expected: 'Exact mathematical conservation of every single row.',
        redFlag: 'If counts do not add up, a malformed quote or blank line swallowed rows.',
      },
      {
        check: '2. Hidden Whitespace / Case Normalization',
        howToVerify: 'Check whether `"alice@mock.test"` and `"ALICE@mock.test "` were matched as duplicates.',
        expected: 'Trimmed, case-normalized key comparison catches sneaky duplicates.',
        redFlag: 'Case-sensitive exact matching leaves 15% of CRM duplicates behind.',
      },
      {
        check: '3. Conflicting Non-Key Columns Reviewed',
        howToVerify: 'Inspect rows with the same ID/Email but DIFFERENT values in other columns.',
        expected: 'Conflicts surfaced in Human Review Queue rather than silently discarded.',
        redFlag: 'Blind "Keep First" throws away a customer’s updated shipping address or newer order status.',
      },
      {
        check: '4. Financial Transaction Guardrail',
        howToVerify: 'For bank/order CSVs, confirm you did NOT deduplicate purely on `(Date, Amount)` without checking Order ID/Description.',
        expected: 'Legitimate repeat same-day purchases stay protected.',
        redFlag: 'Deduplicating sales CSVs on Date+Amount deletes real revenue!',
      },
    ],
    cannotSolve: [
      'Does not perform fuzzy AI entity resolution (e.g., matching `"IBM Corp"` with `"International Business Machines"` across messy free-text fields).',
      'Does not merge multi-object CRM relationships (Deals, Tickets, Notes) inside HubSpot or Salesforce.',
      'Not designed for 5+ GB warehouse tables (use DuckDB or SQL locally for multi-gigabyte datasets).',
    ],
    ctaContext: 'Deduplicate CSVs locally with a transparent Review Queue and full row-conservation math.',
  },
];

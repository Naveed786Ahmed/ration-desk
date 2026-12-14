# Plan: Monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all report calculation rules in `lib/ration-desk.ts` by implementing the existing `getMonthlyReport(month)` method without changing its signature or the `MonthlyReport` type. The report will scan saved distributions and count only records whose `date` falls in the selected `YYYY-MM`; it will count unique served CNICs, sum stock from each recorded distribution package, build area counts for all five areas, and build `notServed` as currently-eligible family CNICs in registration order that have no distribution in that month. The UI will add a small Report section that lets the user pick a month, renders the report using existing family records for unserved names/masked CNICs, and downloads a CSV generated from the same report data. CSV generation will be a small pure helper (client-side) with proper CSV escaping and UTF-8 output; no new package is needed.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `getMonthlyReport(month)` using existing families/distributions; preserves contract and return shape |
| tests/04-report.test.ts | new | Rule tests for R22-R25 (and month/no-data behavior) against `getMonthlyReport` |
| tests/04-report-ui.test.ts | new | CSV helper tests for R26 using the pure `buildReportCsv` helper (no new dependency) |
| app/report-csv.ts | new | Pure `buildReportCsv(report, month, families)` helper; CSV escaping/masking/content only (no browser download side effects) |
| app/report-csv.ts | new | Pure `buildReportCsv(report, month, families)` helper; CSV content/escaping/masking only (no browser download side effects) |
| app/report-summary.tsx | new (if needed) | Presentational report view: counts, area table, stock-used table, unserved list with masked CNICs; no business rules |
| app/page.tsx | changed | Adds Report section: month input, show report, resolve unserved names from families, download CSV button |
| specs/04-report/spec.md | new | Feature spec (this task) |
| specs/04-report/plan.md | new | This plan |
| specs/04-report/tasks.md | new | Implementation task breakdown |

No changes to existing feature tests, `createRationDesk` public API, storage key, or distribution/family/stock rules.

## 3. Data

Existing report contract (must remain unchanged):

```ts
export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};
```

Example report result for month `2026-12`:

```ts
{
  familiesServed: 2,
  byArea: {
    "Naya Nazimabad": 0,
    Orangi: 0,
    Korangi: 1,
    Lyari: 1,
    Malir: 0
  },
  stockUsed: { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 },
  notServed: ["42201-1111111-1"]
}
```

Input month format:
- `month` is expected as `YYYY-MM` (e.g. `2026-12`), matching the UI month picker.
- The implementation should treat month as a string prefix match against distribution dates (`date.slice(0, 7) === month`) after basic format sanity; no new date library.

CSV row/content shape (download):
- Metadata: `Month`, selected month; `Families served`, number.
- Area counts: one row per area in `AREAS` order (including zeros).
- Stock used: one row per item in `ITEMS` order with unit.
- Not served eligible families: name and masked CNIC; if none, a clear "None" row/value.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | month string (`YYYY-MM`) | `MonthlyReport` | R22-R25, preserves existing contract |
| `emptyAreaCounts()` (private helper) | none | `Record<Area, number>` with all areas = 0 | R23 |
| `emptyStockUsed()` (private helper) | none | `Record<Item, number>` with all items = 0 | R24 |
| `isValidReportMonth(month)` (private helper, defensive/optional) | string | boolean for `YYYY-MM` | Defensive input sanity; not a client-required acceptance criterion |
| `ReportSummary` / report view (UI component, if added) | report, month, families lookup | Rendered report tables/lists | R22-R26 display |
| `buildReportCsv(report, month, families)` (pure helper in `app/report-csv.ts`) | report, month, families | CSV string | R26 (content, names, masked CNICs, escaping) |
| `downloadCsv(filename, csv)` (UI helper, separate) | filename, CSV string | triggers browser download | R26 download behavior only (separate from pure CSV helper) |

`getMonthlyReport(month)` planned steps:
1. Create zeroed `byArea` (all areas) and `stockUsed` (all items).
2. Defensive/optional (not client-required): if month is not a valid `YYYY-MM`, the function may return a zeroed report and `notServed` for currently eligible families. Normal UI input is constrained to a valid `YYYY-MM` month picker value.
3. Collect distributions where `monthOf(distribution.date) === month`.
4. Build `servedCnicSet` (unique CNICs) for `familiesServed`.
5. For each distribution in that month, add its `package` quantities to `stockUsed`.
6. For each unique served CNIC, find the registered family and increment its area count once (only if family exists and area is known). This makes families served area-based and unique.
7. Build `notServed` by iterating families in registration order and including CNICs where `status === "eligible"` and CNIC not in `servedCnicSet`.
8. Return `{ familiesServed: servedCnicSet.size, byArea, stockUsed, notServed }`.

Notes:
- Use existing `ITEMS` / `AREAS` order.
- Use saved distribution package quantities for stock usage (R24) to reflect actual distributed quantities.
- Do not mutate families/stock/distributions.
- Do not mask CNIC inside `getMonthlyReport`; contract keeps CNIC strings. Masking happens in UI/CSV.

## 5. Screens
Add a Report section to the existing dashboard/page (simple, consistent with current UI):

- Month selector (`type="month"`) defaulting to current month (Asia/Karachi) after mount. The month picker constrains normal input to valid `YYYY-MM` values.
- "Show report" / automatic render for selected month (either is acceptable; pick simplest).
- Summary cards/lines: selected month, families served.
- Area table/list showing all five areas with counts (including zeros).
- Stock-used table/list showing all five items with totals and units.
- Not served eligible families list showing name + masked CNIC. If none, show a clear "All eligible families were served this month." message.
- "Download CSV" button that downloads the currently displayed month report.
- No full CNIC shown anywhere in the report UI or CSV.

CSV download behavior:
- Filename includes month, e.g. `ration-report-2026-12.csv`.
- `buildReportCsv` produces the CSV content (pure, testable). Browser download uses `Blob` + object URL + anchor click (or equivalent) and revokes the URL after download; this is separate from the pure helper.
- CSV is UTF-8 text. Include a UTF-8 BOM only if needed for Excel compatibility during implementation; prefer plain CSV first and confirm in manual check.
- Escape commas/quotes/newlines.

## 6. Test plan
All tests use Vitest and follow existing style (`createRationDesk()`, direct rule calls). R26 CSV tests import and test the pure `buildReportCsv` helper from `app/report-csv.ts` (no browser download mocking). Browser download behavior is verified manually.

| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a counts unique families served in selected month only | R22-a | tests/04-report.test.ts |
| R22-b defensive duplicate-history counts same family once | R22-b | tests/04-report.test.ts |
| R22-c month with no distributions returns zero served | R22-c | tests/04-report.test.ts |
| R23-a returns counts for all areas with zeros | R23-a | tests/04-report.test.ts |
| R23-b no distributions returns all area zeros | R23-b | tests/04-report.test.ts |
| R23-c counts multiple families in same area | R23-c | tests/04-report.test.ts |
| R24-a sums one small package quantities | R24-a | tests/04-report.test.ts |
| R24-b sums multiple distributions item totals | R24-b | tests/04-report.test.ts |
| R24-c no distributions returns all item zeros | R24-c | tests/04-report.test.ts |
| R25-a notServed lists eligible unserved CNICs in registration order | R25-a | tests/04-report.test.ts |
| R25-b excludes review and not-eligible families | R25-b | tests/04-report.test.ts |
| R25-c no distributions lists all eligible families | R25-c | tests/04-report.test.ts |
| R25-d family served in another month is unserved for selected month | R25-d | tests/04-report.test.ts |
| R26-a buildReportCsv includes month, served count, all area counts, all item totals with units, and unserved names+masked CNICs | R26-a | tests/04-report-ui.test.ts |
| R26-b buildReportCsv masks CNICs, never contains full CNIC, and escapes CSV values (comma/quote/newline) | R26-b | tests/04-report-ui.test.ts |
| R26-c buildReportCsv for no-distribution month includes zeros for served/areas/items and lists eligible unserved families | R26-c | tests/04-report-ui.test.ts |

Planned minimum: 16 automated tests (13 rule + 3 CSV helper). R22-b uses `createRationDesk(saved)` with crafted distribution history containing duplicate records for the same family in the same month to confirm defensive unique-family counting.

Manual checks:
- Run app, create distributions across two months, verify month selection changes report.
- Download CSV and open in Excel (R26-d manual Excel-open verification); confirm columns/readability.
- Confirm no full CNIC appears in report UI or CSV.
- Confirm month with no distributions shows zeros and eligible unserved families.

## 7. Risks
- `getMonthlyReport` currently throws "Not built yet" and is in the public contract; implementation must not change signature/shape.
- Counting served families by distribution CNIC only could produce wrong area attribution if family lookup is missing; handle safely (skip unknown area increment, but still count unique served CNIC only when appropriate) and prefer using registered family record.
- Stock-used must come from recorded distribution package quantities, not stock deltas, to avoid coupling to current stock state.
- `notServed` must remain CNIC strings in registration order (contract). UI must resolve names/masking without changing the contract.
- CSV must escape commas/quotes/newlines; otherwise Excel columns break for names.
- Full CNIC leakage risk in UI/CSV when resolving names; use `maskCnic` and never render raw CNIC.
- Month input formatting must align with `YYYY-MM`; invalid input should not crash.
- No new dependencies; use browser built-ins for CSV download.



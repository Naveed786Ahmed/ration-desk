# Spec: Monthly report

- Feature: 04 Report
- Status: Draft

> A spec says WHAT and WHY. No code, file names, or libraries.

## 1. Goal
At the end of the month the welfare desk needs a clear record of who was helped, where they were helped, how much stock was used, and which eligible families still need ration. Volunteers and supervisors use this report to review monthly distribution and download the same information for office records.

## 2. User stories
- As a supervisor, I want to see how many families were served in a selected month, so that I know how many households the desk helped.
- As a supervisor, I want to see served-family counts for every area, so that I can spot areas with no distributions.
- As a volunteer, I want to see how much of each ration item was used in the selected month, so that I can understand stock consumption.
- As a supervisor, I want to see which eligible families were not served in the selected month, so that the desk can follow up.
- As a supervisor, I want to download the monthly report as a CSV file, so that I can open and share it in Excel.

## 3. Rules

- R22: The report counts families served in the selected month. Only distributions whose date belongs to the selected calendar month count. "Families served" means unique families (unique CNICs), not the number of distribution records. A month with no distributions shows `0` families served.
- R23: The report shows how many unique families were served in each area for the selected month. Every allowed area is shown: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. An area with no served families shows `0`. A month with no distributions shows `0` for every area. Area counts are based on the family's registered area.
- R24: The report shows how much of each ration item was used in the selected month. Stock used is the sum of package quantities from successful distributions in that month. Every item is shown: flour, rice, sugar, oil, daal. An item with no usage shows `0`. A month with no distributions shows `0` for every item.
- R25: The report lists eligible families who were not served in the selected month. "Eligible unserved" means families whose current status is `eligible` and who have no distribution in the selected month. Each unserved family is identified by name and masked CNIC in the report display/download. The internal report data keeps the family's CNIC (the existing report shape) in registration order; the screen/CSV resolves the name and masked CNIC from registered family records. A family with status `review` or `not_eligible` is not included. A month with no distributions still lists every currently eligible family as unserved.
- R26: The user can download the same report data as a CSV file that opens correctly in Excel. The CSV includes the selected month, families served, all five area counts, all five item totals with units, and unserved family names with masked CNICs. The full CNIC is never shown in the CSV. The download contains the report for the selected month only.

### Decisions (from planning)

- Month means the calendar month of the distribution date (`YYYY-MM`). Only distributions in that month count.
- The existing `getMonthlyReport(month)` function contract and `MonthlyReport` return shape are preserved. `notServed` remains CNIC strings in registration order.
- Stock usage is calculated from saved distribution package quantities (the quantities actually recorded for successful distributions), not by recomputing from current family size.
- A family served in one month does not affect whether they count as unserved in another month.
- If the same family somehow appears more than once in distribution history for the selected month, the report counts that family once and counts each recorded distribution's package quantities in stock used (stock used reflects distributions that happened; families served reflects unique families). Normal operation prevents duplicate-month distributions.
- Invalid month input (defensive, optional; not a client-required acceptance criterion): if an invalid month value is passed, the report may return a safe empty-month result (0 served, all area counts 0, all item totals 0) and list currently eligible families as unserved. The UI month picker constrains normal input to valid `YYYY-MM` values.

## 4. Acceptance criteria

### R22 - families served in a month
- R22-a: Given two different eligible families received ration in `2026-12` and one eligible family received ration in `2027-01`, when the monthly report for `2026-12` is requested, then `familiesServed` is `2`.
- R22-b (defensive): Given `createRationDesk(saved)` is restored with crafted distribution history containing duplicate distribution records for the same family in the same month (`2026-12`), when the report for `2026-12` is requested, then `familiesServed` is `1` (that family is counted only once).
- R22-c: Given no distributions exist in `2026-12`, when the report for `2026-12` is requested, then `familiesServed` is `0`.

### R23 - area counts
- R23-a: Given one served family is registered in Korangi and one served family is registered in Lyari in `2026-12`, when the report for `2026-12` is requested, then `byArea.Korangi` is `1`, `byArea.Lyari` is `1`, and `byArea["Naya Nazimabad"]`, `byArea.Orangi`, and `byArea.Malir` are `0`.
- R23-b: Given no distributions exist in `2026-12`, when the report for `2026-12` is requested, then every area count is `0` and all five areas are present.
- R23-c: Given two served families are both registered in Korangi in `2026-12`, when the report for `2026-12` is requested, then `byArea.Korangi` is `2`.

### R24 - stock used
- R24-a: Given one Small-package distribution in `2026-12` (flour 10, rice 5, sugar 2, oil 2, daal 2), when the report for `2026-12` is requested, then `stockUsed` is exactly `{ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }`.
- R24-b: Given one Small-package and one Large-package distribution in `2026-12`, when the report for `2026-12` is requested, then `stockUsed` is `{ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 }`.
- R24-c: Given no distributions exist in `2026-12`, when the report for `2026-12` is requested, then every item total is `0` and all five items are present.

### R25 - eligible families not served
- R25-a: Given eligible families Amina (`42101-1234567-1`) and Bilal (`42201-1111111-1`) are registered in that order, and only Amina received ration in `2026-12`, when the report for `2026-12` is requested, then `notServed` contains `["42201-1111111-1"]`.
- R25-b: Given an eligible family, a review family, and a not-eligible family are registered, and none received ration in `2026-12`, when the report for `2026-12` is requested, then `notServed` contains only the eligible family's CNIC.
- R25-c: Given eligible families were registered but no distributions happened in `2026-12`, when the report for `2026-12` is requested, then `notServed` lists every currently eligible family CNIC in registration order.
- R25-d: Given an eligible family was served in `2026-11` but not in `2026-12`, when the report for `2026-12` is requested, then that family is included in `notServed` for `2026-12`.

### R26 - CSV download
- R26-a: Given a report for `2026-12` with served families, area counts, item totals, and unserved eligible families, when the volunteer downloads the CSV, then the file contains the selected month `2026-12`, families served count, all five area counts (including zeros), all five item totals with units, and unserved family names with masked CNICs.
- R26-b: Given an unserved eligible family with CNIC `42101-1234567-1`, when the CSV is downloaded, then the CSV shows `42101-*******-1` and does not show the full CNIC.
- R26-c: Given no distributions exist in `2026-12` but eligible families exist, when the CSV is downloaded, then the CSV shows zero counts/totals and still lists the eligible unserved families.
- R26-d (manual Excel-open verification): Given the report is downloaded, when opened in Excel, then the CSV is a plain UTF-8 CSV with a header row and comma-separated values (no extra formatting dependencies) so Excel can open it correctly. This is verified manually (not an automated test).

## 5. Edge cases
- A month with no distributions: `familiesServed` is 0, all five area counts are 0, all five item totals are 0, and all currently eligible families are listed as unserved.
- A distribution in a different month is ignored for the selected month.
- Families served are unique by CNIC; the same CNIC is not counted twice.
- Stock used sums every recorded distribution package in the selected month.
- An eligible family served in another month is still unserved for the selected month unless served in that selected month.
- Review and not-eligible families never appear in `notServed`.
- `notServed` keeps registration order (the existing contract).
- Areas/items always include all five keys, even when values are zero.
- A registered family whose CNIC is missing from family lookup (should not happen in normal data) is still represented safely in CSV by masked CNIC fallback; no full CNIC is shown.
- CSV values containing commas, quotes, or newlines are escaped so columns do not break.
- The report uses current family records for area and eligibility; it does not change family or distribution data.

## 6. Not included
- Editing or deleting distributions or families.
- Charts, printing, email, WhatsApp, or scheduled reports.
- Saving report snapshots separately from existing desk data.
- Filtering by area or by family inside the report.
- Changing package quantities, eligibility rules, stock rules, or distribution rules.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Which distributions count in a monthly report? | Only distributions whose date belongs to the selected calendar month. |
| What does "families served" mean? | Unique families served in that month, not distribution record count. |
| What should a month with no distributions show? | Zero families served, zero area counts, zero stock usage, and still list eligible unserved families. |
| What does "stock used" mean? | Sum of package quantities from successful distributions in that month. |
| Who is "eligible unserved"? | Currently eligible families with no distribution in the selected month. |
| What must the CSV contain? | Selected month, families served, all five area counts, all five item totals with units, and unserved family names with masked CNICs. |
| Can the report change the existing report function contract? | No. Keep `getMonthlyReport(month)` and `MonthlyReport` unchanged. `notServed` remains CNIC strings; UI/CSV resolves names and masked CNICs. |

## 8. Change log
- v1 (2026-12-14): first draft for Feature 4 (Monthly report, R22-R26) with month/counting decisions and CSV scope.

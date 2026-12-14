# Spec: Distribution day

- Feature: 03 Distribution
- Status: Draft

> A spec says WHAT and WHY. No code, file names, or libraries.

## 1. Goal
Volunteers hand out monthly ration on distribution day. The desk must give each eligible family the correct package exactly once a month, refuse every other case with a clear reason, keep stock truthful, and issue a numbered slip for every ration given.

## 2. User stories
- As a volunteer, I want to enter a family's CNIC and the distribution date, so that the desk can give the right package and record the hand-out.
- As a volunteer, I want a clear refusal when a family is unknown, already served this month, not eligible, or stock is short, so that I never give ration by mistake.
- As a volunteer, I want a slip with a unique number, so that every hand-out is traceable.
- As a supervisor, I want stock and low-stock warnings to change immediately after a hand-out, so that the desk knows what is left.

## 3. Rules

- R16: Only eligible families receive ration. A family with status `review` or `not_eligible` is refused with a clear message. A refused family gets no slip, no stock is deducted, and no distribution is recorded. Supervisor approval of `review` families is not part of this version.

- R17: A CNIC that is not registered is refused with a clear message. No slip is issued, no stock changes and nothing is recorded. The full CNIC is still kept internally and is never shown on screen.

  Checks run in this fixed order: (1) invalid date, (2) unregistered CNIC, (3) already received ration this calendar month, (4) family eligibility (`review` or `not_eligible` refused), (5) stock availability (insufficient any item refuses the whole distribution). The first failing check decides the refusal message. Each refusal reason has its own message so a volunteer can tell the reasons apart. R17-b is covered by the monthly-duplicate checks: if a family already received this month, the refusal is the monthly-duplicate message even if stock would also be insufficient.

- R18: A family may receive ration once per calendar month. A second successful hand-out for the same family in the same calendar month (same year and same month) is refused with a clear message and changes nothing. Months are compared using the selected distribution date, never today's date. December and January are separate months, and the same month in a different year is also a separate month (for example December 2026 and December 2027).

- R19: The family gets the package for its size from the existing package reference: Small (1-4 members: flour 10, rice 5, sugar 2, oil 2, daal 2) or Large (5-20 members: flour 20, rice 10, sugar 4, oil 4, daal 4). All five items must be available in full. Exactly sufficient stock is allowed and leaves that item at 0. If any one item is insufficient, the whole distribution is refused: no package is given, no item is deducted, nothing is recorded, and no slip number is used.

- R20: A successful distribution deducts all five item quantities once, in the same action. Stock can never go below 0. Reading stock, choosing a package or refusing a distribution never reduces stock. Available stock and low-stock warnings are calculated from the new stock immediately after a successful distribution using the existing low-stock rules.

- R21: Every successful distribution gets one slip number in the form `RD-YYYY-0001`. `YYYY` is the year of the selected distribution date. Numbers are sequential within that year, starting at `0001` and continuing from the highest number already saved for that year (so after `RD-2026-9999` the next is `RD-2026-10000`, with four or more digits allowed after the year). Only successful distributions consume a number; refused attempts consume none. Distribution records are kept in saved data to support monthly duplicate checks and slip numbering.

  The distribution date must be a real calendar date written as `YYYY-MM-DD` (for example `2026-12-14`). The default distribution date is today's date in the `Asia/Karachi` time zone. A missing, malformed or impossible date is refused before the refusal checks in R17; nothing changes and no slip number is used. Past and future dates are allowed.

  The slip shown after a successful distribution displays: the slip number, family name, masked CNIC, area, date, package size (Small or Large) and all five distributed quantities with their units. The full CNIC is never shown. The page shows only the latest successful distribution slip.

- P3: Distribution history is saved with the existing desk data in the same browser storage used by previous features. Restoring the desk restores families, stock and distribution history together, so after a refresh a family that already received ration this month is still refused and slip numbering continues instead of restarting. Saved data from before this feature (families and stock, no history) still restores with its families and stock and starts with empty history. One malformed history entry is ignored without dropping valid history, families or stock. Family and stock rules from previous features are unchanged.

## 4. Acceptance criteria

### R16 — only eligible families
- R16-a: Given eligible family Amina Bibi (CNIC 42101-1234567-1, 3 members) and at least a Small package in stock, when ration is given on 2026-12-14, then it succeeds with slip `RD-2026-0001` and package flour 10, rice 5, sugar 2, oil 2, daal 2.
- R16-b: Given a `review` family, when ration is attempted, then it is refused with a clear message, stock is unchanged, no distribution is saved and no slip number is used.
- R16-c: Given a `not_eligible` family, when ration is attempted, then it is refused with a clear message, stock is unchanged, no distribution is saved and no slip number is used.

### R17 — unregistered CNIC and check order (including R17-b)
- R17-a: Given CNIC 42101-9999999-9 is not registered, when ration is attempted on 2026-12-14, then it is refused with a clear message, stock and history are unchanged, and the next successful distribution still gets `RD-2026-0001`.
- R17-b (tested inside the duplicate-month test): Given an eligible family already served this month AND stock now insufficient, when ration is attempted again, then the refusal is the monthly-duplicate refusal (not the stock-insufficient refusal), stock is unchanged, no distribution is saved, and numbering is unchanged.

### R18 — once per calendar month
- R18-a: Given a family received ration on 2026-12-05, when the same family is attempted on 2026-12-20, then it is refused with a clear message, stock is unchanged, no second distribution is saved, and another family served next still gets `RD-2026-0002`. (This test also asserts R17-b behaviour as an additional assertion: set stock below the package after the first success, attempt the same family again in the same month, expect the monthly-duplicate refusal message.)
- R18-b: Given a family received ration on 2026-12-31, when the same family receives ration on 2027-01-01, then it succeeds because December and January are separate months; slips are `RD-2026-0001` and `RD-2027-0001`.
- R18-c: Given a family received ration in December 2026, when the same family receives ration in December 2027, then it succeeds because it is a different calendar month.

### R19 — package and full-stock check
- R19-a: Given a 4-member eligible family and full stock, when ration is given, then the Small package is deducted: flour 10, rice 5, sugar 2, oil 2, daal 2.
- R19-b: Given a 5-member eligible family and full stock, when ration is given, then the Large package is deducted: flour 20, rice 10, sugar 4, oil 4, daal 4.
- R19-c: Given stock exactly equal to the Small package, when ration is given, then it succeeds and every one of the five items is 0 afterwards.
- R19-d: Given flour is 1 less than the Small package (9) and all other items are sufficient, when ration is attempted, then the whole distribution is refused, all five quantities are unchanged, no distribution is saved and no slip number is used.
- R19-e: Given daal is 1 less than the Large package (3) and flour, rice, sugar and oil are sufficient, when ration is attempted, then the whole distribution is refused and nothing changes.
- R19-f: Given every item is 0, when ration is attempted for an eligible family, then it is refused with a clear message and nothing changes.

### R20 — stock deduction and warnings
- R20-a: Given stock 20/10/4/4/4 for flour/rice/sugar/oil/daal, when a Small package is given, then stock becomes 10/5/2/2/2 and no item is negative.
- R20-b: Given stock exactly at the five low-stock thresholds (20/10/4/4/4, nothing low), when a Small package is given, then all five items become low immediately, in the fixed item order flour, rice, sugar, oil, daal.
- R20-c: Given two different eligible families and enough stock for two Small packages, when both are served, then each success deducts exactly one Small package.

### R21 — slip numbers and slip content
- R21-a: Given no earlier distributions in 2026, when the first successful distribution is dated 2026-12-14, then the slip is `RD-2026-0001`.
- R21-b: Given `RD-2026-0001` exists and another eligible family is served in 2026, then the slip is `RD-2026-0002`.
- R21-c: Given several refused attempts (unknown CNIC, duplicate month, review family, not enough stock), when the first success happens, then its slip is `RD-2026-0001`.
- R21-d: Given slips `RD-2026-0001` and `RD-2026-0002` exist, when a family is served on 2027-01-01, then the slip is `RD-2027-0001` (year comes from the selected date, and each year has its own sequence).
- R21-e: Given the date is `14-12-2026`, `2026-2-30` or missing, when ration is attempted, then it is refused with a clear message, stock and history are unchanged, and no slip number is used. Past and future real dates (for example 2025-01-01 or 2027-12-31) are allowed when otherwise valid.
- R21-f (screen): Given a successful distribution, when the slip is shown, then it shows the slip number, family name, masked CNIC, area, date, package size and all five quantities; the full CNIC never appears. Only the latest successful distribution slip is shown.

### P3 — saved history and compatibility
- P3-a: Given distributions exist, when the desk is restored from saved data, then the history is still present, families and stock are unchanged, and the next slip for that year continues from the highest saved number.
- P3-b: Given old saved data with families and stock but no history, when the desk is restored, then families and stock are intact and the first slip in the selected year is `RD-YYYY-0001`.
- P3-c: Given a family was served before a restore, when the same family is attempted in the same month after the restore, then it is still refused.
- P3-d: Given saved history contains one malformed entry, when the desk is restored, then the malformed entry is ignored while valid history, families and stock are kept.

## 5. Edge cases
- Exactly sufficient stock succeeds; the used item ends at 0, never negative.
- One refused attempt never partially deducts: all five items move together or not at all.
- Serving one family twice in the same month is refused; the next family in that month can still be served and gets the next number.
- The same family in December 2026 and January 2027 (or December 2027) is allowed.
- Every slip number is used at most once, and refusals leave gaps only where no number was ever issued — a refusal never burns a number.
- Dates: `2028-02-29` is valid, `2026-02-29` is not; only `YYYY-MM-DD` is accepted. Past and future real dates are allowed.
- A slip number above 9999 continues with four or more digits (for example `RD-2026-10000`); no rollover.
- Package is chosen only by member count; income, area and stock never change the package.
- Restored stock that is lower than at distribution time does not rewrite history.
- A family's eligibility status never changes because of distribution.
- The distribution record keeps the original CNIC internally, masked on screen, and is stored in browser storage in plain text like family records (the same limitation as before).
- The page shows only the latest successful distribution slip; complete history is persisted internally for duplicate checks and slip numbering.

## 6. Not included
- Partial distribution, giving one item instead of the package, or substituting items.
- Cancelling, editing or deleting a distribution, or re-printing a slip.
- Supervisor approval or override for `review` families.
- Distributing more than once per month or catching up a missed month.
- The monthly report and CSV download.
- A history of stock additions, volunteers or suppliers.
- SMS/WhatsApp messages and printing.
- Showing a list of recent distributions on screen (only the latest slip is shown).
- Changing any previous feature rule, threshold, package quantity, storage key, or existing function signatures/return contracts.

## 7. Questions and client answers
Rows marked **Draft decision to confirm** are proposed decisions, not confirmed answers.

| Question | Client's answer or draft decision |
|---|---|
| How many times can a family get ration? | Once per calendar month (R18). December and January are separate months. |
| Which refusals exist and in what order? | Invalid date, unregistered CNIC, already received this month, eligibility, insufficient stock (R17). |
| What is the slip format? | `RD-YYYY-0001`; the year comes from the selected distribution date (R21). Sequence continues with four or more digits when needed. |
| Do refused attempts use a slip number? | No. Only successful distributions consume numbers (R21). |
| What date does the form start with? | The default distribution date is today's date in the `Asia/Karachi` time zone; the volunteer can change it (draft decision). |
| Which package is used? | The existing package reference (Small/Large by family size) (R19). |
| What happens if one item is short? | The whole distribution is refused; nothing changes (R19). |
| What does a successful distribution do to stock? | Deducts all five items once and updates low-stock warnings immediately (R20). |
| What must the slip show? | Slip number, family name, masked CNIC, area, date, package size and all five quantities (R21). |
| Are saved families and stock preserved? | Yes, in the same browser storage used by previous features, with history added (P3). |
| Are malformed history entries kept? | No; they are ignored without losing valid history, families or stock (P3). |
| Are past or future dates allowed? | Yes. Any real `YYYY-MM-DD` calendar date is accepted; no restriction is set. |
| Should refusal messages be standardized? | Draft decision to confirm: wording stays an implementation choice, but each reason must have its own clear message. |

## 8. Change log
- v1 (2026-12-14): first draft for Feature 3 (Distribution, R16-R21, P3) with package selection, full-stock check, monthly duplicate rule, slip numbering and persistence.

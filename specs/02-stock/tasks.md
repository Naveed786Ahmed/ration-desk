# Tasks: Manage stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.
> Work on one task at a time and wait for approval before starting the next. Use only the `feature/02-stock` branch. Commit only the files listed for the task. Do not add packages. Do not implement Feature 3 distribution or Feature 4 reporting; `distribute` and `getMonthlyReport` must stay "Not built yet".

- [ ] 1 (Git): Ensure the Feature 2 branch is ready: run `git branch --list feature/02-stock`; if it exists, run `git switch feature/02-stock` (it already exists locally and is currently checked out, so this is a switch/no-op); if it does not exist, create it once with `git switch -c feature/02-stock` | Files: none | Done when: `git branch --show-current` prints `feature/02-stock`, exactly one `feature/02-stock` branch exists, no duplicate branch was created, and no work is committed to master
- [ ] 2 (R11-a, R11-c, R11-d): Write 3 individual rule tests for the five stock items, their fixed order and the all-zero new desk | Files: tests/02-stock.test.ts | Done when: `npm test -- tests/02-stock.test.ts` runs the 3 new tests and they fail because `getStock` throws "Not built yet", not because of an import or typing error
- [ ] 3 (R11-a, R11-c, R11-d): Add `emptyStock()` and the private stock record to `createRationDesk`, and implement `getStock()` returning a copy with all five items; leave `addStock` and `getLowStockItems` throwing | Files: lib/ration-desk.ts | Done when: R11-a, R11-c and R11-d pass and the existing Feature 1 tests still pass
- [ ] 4 (R12, R15): Write 10 individual rule tests: R12-a, R12-b, R12-f, R12-g, R12-h, R12-n, R15-a, R15-b, R15-c and R15-e | Files: tests/02-stock.test.ts | Done when: the 10 new tests run and fail because `addStock` throws "Not built yet"
- [ ] 5 (R12): Write 8 individual rule tests: R12-c, R12-d, R12-e, R12-i, R12-j, R12-k, R12-l and R12-m | Files: tests/02-stock.test.ts | Done when: the 8 new tests run and fail on the missing `addStock` behaviour
- [ ] 6 (R12, R15): Add `matchItem` for case-insensitive canonical item names and basic positive-whole-number validation, then implement `addStock` accumulation and the refusal paths that change no stock; defer the safe-integer range checks | Files: lib/ration-desk.ts | Done when: R12-a to R12-k and R12-n pass, R15-a, R15-b, R15-c and R15-e pass, and R12-l and R12-m still fail for the expected missing range guard
- [ ] 7 (R12): Add the safe-integer quantity limit and the safe-sum guard so an addition is refused when the stored quantity would exceed 9,007,199,254,740,991 | Files: lib/ration-desk.ts | Done when: R12-l and R12-m pass and all 14 R12 tests plus R15-a, R15-b, R15-c and R15-e pass
- [ ] 8 (R13): Add the typed `PACKAGE_REFERENCE` export with temporary placeholder ranges and quantities so the named import resolves; this is only a testability scaffold and is not the final reference data | Files: lib/ration-desk.ts | Done when: the module exports the constant, `npm test` still passes, and it is not used by the page or any distribution code
- [ ] 9 (R13): Write 5 individual rule tests for the package reference: R13-a (1 member), R13-b (4 members), R13-c (5 members), R13-d (20 members) and R13-e (reading the reference or stock deducts nothing), using a test-local `referenceFor` range helper | Files: tests/02-stock.test.ts | Done when: the 5 new tests run and fail on the placeholder quantities or ranges, not because of an import error
- [ ] 10 (R13): Fill the approved Small and Large member ranges and exact quantities (Small: 10 flour, 5 rice, 2 sugar, 2 oil, 2 daal; Large: 20 flour, 10 rice, 4 sugar, 4 oil, 4 daal) | Files: lib/ration-desk.ts | Done when: R13-a to R13-e pass, stock is unchanged by reading the reference, and no distribution or deduction code exists
- [ ] 11 (R14): Write 10 individual rule tests for the per-item thresholds: R14-a to R14-j | Files: tests/02-stock.test.ts | Done when: the 10 new tests run and fail because `getLowStockItems` throws "Not built yet"
- [ ] 12 (R14): Write 4 individual rule tests for all-zero stock, mixed order and threshold crossing: R14-k, R14-l, R14-m and R14-n | Files: tests/02-stock.test.ts | Done when: the 4 new tests run and fail because `getLowStockItems` is not implemented
- [ ] 13 (R14): Add the private `LOW_STOCK_THRESHOLDS` record and implement `getLowStockItems` using a strict less-than comparison in `ITEMS` order | Files: lib/ration-desk.ts | Done when: R14-a to R14-n all pass, including exact-at-threshold items not being low
- [ ] 14 (P1): Write 6 individual round-trip tests: P1-a, P1-b, P1-c, P1-d, P1-f and P1-g | Files: tests/02-stock.test.ts | Done when: the 6 tests run; P1-a, P1-b, P1-c and P1-g fail for the expected missing stock save/restore, while P1-d and P1-f pass on the existing zero-stock baseline
- [ ] 15 (P1, R15, P2): Write 7 individual tests: P1-e, P1-j, P1-k, R15-d, P2-a, P2-b and P2-d; the P2-a test must capture the full family record including the CNIC before adding stock and assert it is unchanged during the stock action and after restore | Files: tests/02-stock.test.ts | Done when: the 7 tests run; P1-j, P1-k and R15-d fail for the expected missing malformed-stock sanitising, and P2-a fails until stock restore exists
- [ ] 16 (P1, P2): Change `DeskData` to the complete `families` plus `stock` shape, change `createRationDesk(saved?: unknown)` and `restoreFamilies(saved: unknown)`, add a `restoreStock` for valid values and missing stock, and return both families and stock from `getData()`; do not yet reject negative or malformed stock values | Files: lib/ration-desk.ts | Done when: P1-a to P1-g, P2-a, P2-b and P2-d pass; P1-j, P1-k and R15-d still fail for the expected missing per-item sanitising; all existing Feature 1 tests pass
- [ ] 17 (P1, R15): Make `restoreStock` validate every item with `typeof value === "number"`, `Number.isSafeInteger(value)` and `value >= 0`; invalid or missing values become 0, unknown keys are ignored, and valid families and other stock values are kept | Files: lib/ration-desk.ts | Done when: R15-d, P1-j and P1-k pass and all 53 rule-level stock tests pass
- [ ] 18 (R11, R14): Create a minimal real `StockSummary` component in `app/stock-summary.tsx` with `stock` and `lowItems` props and fixed `ITEMS` order but no units and no low-stock warning; this is only a scaffold so the UI tests can import it | Files: app/stock-summary.tsx | Done when: TypeScript compiles, `npm test` passes, and no page change is made yet
- [ ] 19 (R11-b, R14-o, R14-p): Write 3 individual `react-dom/server` tests in `tests/02-stock-ui.test.ts` for units (R11-b), the warning naming each low item with its unit (R14-o) and no warning when nothing is low (R14-p) | Files: tests/02-stock-ui.test.ts | Done when: the 3 tests run against the real component and fail on the missing units or warning, not because of a module-resolution error
- [ ] 20 (R11-b, R14-o, R14-p): Implement kg for flour, rice, sugar and daal, litres for oil, and the low-stock warning in `StockSummary`; use the `lowItems` list passed by the desk and do not put threshold logic in the UI | Files: app/stock-summary.tsx | Done when: R11-b, R14-o and R14-p pass
- [ ] 21 (R11, R12, R14): Add the stock form to `app/page.tsx` with an `ITEMS` select, a whole-number quantity input, an "Add stock" button, stock and low-item state, feedback and `StockSummary`; keep the family form, family list and masked CNIC display unchanged; do not add stock persistence yet | Files: app/page.tsx | Done when: by hand a valid addition updates the quantities and warning, an invalid addition shows the clear message and changes nothing, and family registration and duplicate-CNIC refusal still work
- [ ] 22 (P1, P2): In `app/page.tsx`, save the complete `getData()` result after every successful family registration and after every successful stock addition, and restore families and stock together through `createRationDesk(saved)` on page load, seeding family, stock and low-item state from the restored desk while keeping the independent sanitisation in `lib/ration-desk.ts`; keep all localStorage code in the page | Files: app/page.tsx | Done when: by hand, a registered family persists across a refresh, a stock addition persists across a refresh, stock, families and the low-stock warning all survive a refresh, legacy families-only saved data restores with its families and zero stock, a malformed stock value still restores its families and the valid stock items, and `npm test` and `npm run build` pass
- [ ] 23 (P1): Add a separate storage-warning message when a save fails; keep the current families and stock in memory and on screen, never revert or clear displayed data, and clear the warning after a later successful save | Files: app/page.tsx | Done when: with `Storage.prototype.setItem` throwing, adding stock still shows the new quantity and families, the warning appears, and a reload restores the last successfully saved data
- [ ] 24 (P1-h, P1-i): Run the exact P1-h and P1-i manual browser checks from `specs/02-stock/plan.md` section 6, plus the page-level malformed-stock spot check; do not add a browser testing dependency | Files: none | Done when: both manual checks pass with the displayed stock preserved, a clear warning shown, no uncaught error, and the malformed-stock page check keeps the family and valid stock values
- [ ] 25 (All): Run `npm test`, `npm run build`, `npm test -- tests/01-families.test.ts` and `npm test -- tests/01-families-ui.test.ts`; confirm 56 new stock tests, the reused Feature 1 R9-b test and the 2 manual checks account for all 59 acceptance criteria, and confirm `distribute` and `getMonthlyReport` still throw "Not built yet" with no deduction code | Files: none | Done when: all commands pass, the P2-c coverage is reported as the P2-a rule test plus the existing R9-b UI test (not a server-render simulation of a stock action), and the spec Status stays Draft until the three draft decisions are confirmed

## Acceptance criteria coverage

| Criteria | Covered by |
|---|---|
| R11-a, R11-c, R11-d | Tasks 2 and 3 |
| R11-b | Tasks 18, 19 and 20 |
| R12-a to R12-n | Tasks 4, 5, 6 and 7 |
| R13-a to R13-e | Tasks 8, 9 and 10 |
| R14-a to R14-n | Tasks 11, 12 and 13 |
| R14-o and R14-p | Tasks 18, 19 and 20 |
| R15-a, R15-b, R15-c, R15-e | Tasks 4, 6 and 7 |
| R15-d | Tasks 15, 16 and 17 |
| P1-a, P1-b, P1-c, P1-d, P1-f, P1-g | Tasks 14, 16 and 22 |
| P1-e, P1-j, P1-k | Tasks 15, 16, 17 and 24 |
| P1-h and P1-i | Tasks 23 and 24, manual browser checks |
| P2-a, P2-b, P2-d | Tasks 15, 16 and 17 |
| P2-c | P2-a rule test plus the existing Feature 1 R9-b UI test; no new P2-c test and no claim that a server-render test simulates a stock action |

## Test counts

- Total acceptance criteria: 59
- New individual tests: 56
  - Rule-level in `tests/02-stock.test.ts`: 53
    - R11: 3
    - R12: 14
    - R13: 5
    - R14: 14
    - R15: 5
    - P1: 9
    - P2: 3
  - UI in `tests/02-stock-ui.test.ts`: 3
- Existing automated test reused: 1 (`tests/01-families-ui.test.ts` R9-b for P2-c display)
- Automated coverage: 57
- Manual browser checks: 2 (P1-h and P1-i)
- 57 automated + 2 manual = 59

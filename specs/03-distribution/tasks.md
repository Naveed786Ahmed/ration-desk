# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.
> Work on one task at a time and wait for approval before starting the next. Use only the `feature/03-distribution` branch. Commit only the files listed for the task. Do not add packages. Do not implement Feature 4; report generation stays “Not built yet”.

- [ ] 1 (Git): Verify the current branch and working tree only (do not create or switch branches) | Files: none | Done when: `git branch --show-current` prints `feature/03-distribution`, there are no unexpected uncommitted changes except any intentional in-progress edits, and you are not on master
- [ ] 2 (R16, R17): Write 3 rule tests: R17-a unregistered CNIC, R16-b review refusal, R16-c not-eligible refusal; each asserts stock, history and next number are unchanged | Files: tests/03-distribution.test.ts | Done when: the 3 tests fail because `distribute` is not implemented in the expected way (or still throws) and fail for the right missing behaviour, not because of imports/typing
- [ ] 3 (R16, R19): Write 3 rule tests: R16-a eligible Small success, R19-a Small quantities, R19-b Large quantities | Files: tests/03-distribution.test.ts | Done when: the 3 tests run and fail on missing distribution behaviour
- [ ] 4 (R19): Write 4 rule tests: R19-c exactly sufficient stock succeeds and reaches 0, R19-d flour one short refuses whole distribution, R19-e daal one short refuses whole distribution, R19-f all-zero stock refused; each refusal asserts all five quantities, history and numbering unchanged | Files: tests/03-distribution.test.ts | Done when: the 4 tests run and fail
- [ ] 5 (R18, R17-b): Write 3 rule tests: R18-a same month refused (and include R17-b assertion inside this test: after a successful first distribution in the month, reduce stock so it would be insufficient and attempt again expecting the monthly-duplicate refusal message, with stock/history/numbering unchanged), R18-b Dec 2026 to Jan 2027 allowed, R18-c Dec 2026 to Dec 2027 allowed | Files: tests/03-distribution.test.ts | Done when: the 3 tests run and fail (R17-b is covered here, not as a separate test)
- [ ] 6 (R21): Write 5 rule tests: R21-a first slip is RD-2026-0001, R21-b second is RD-2026-0002, R21-c refusals do not consume a number, R21-d year from date gives its own sequence, R21-e malformed/impossible date refused | Files: tests/03-distribution.test.ts | Done when: the 5 tests run and fail
- [ ] 7 (R20): Write 3 rule tests: R20-a all five deducted once, R20-b low-stock warnings update immediately, R20-c two families each deduct one package | Files: tests/03-distribution.test.ts | Done when: the 3 tests run and fail
- [ ] 8 (P3): Write 4 rule tests: P3-a history restores and numbering continues, P3-b legacy families+stock data restores with empty history, P3-c duplicate refusal still works after restore, P3-d one malformed history entry ignored safely | Files: tests/03-distribution.test.ts | Done when: the 4 tests run and fail on missing history save/restore
- [ ] 9 (P3): Add saved-shape types for distribution history, restore history safely, and include history in saved data output; keep restore input unchanged; do not implement `distribute` logic yet | Files: lib/ration-desk.ts | Done when: all Feature 1/2 tests still pass and the new Feature 3 tests fail only for missing `distribute` behaviour
- [ ] 10 (R16, R17, R18, R21): Add private date/month/package/slip helpers and implement `distribute` up to refusal checks in order (invalid date, unregistered CNIC, already received this month, eligibility); leave success path incomplete | Files: lib/ration-desk.ts | Done when: R16-b, R16-c, R17-a, R18-a (including its R17-b assertion), R18-b, R18-c, and R21-e pass as applicable; success-path tests still fail
- [ ] 11 (R19, R20, R21): Add full-stock check, compute the next slip only after all checks pass, implement atomic deduction inside `distribute()` (adjust all five stocks in one step; no separate deduction helper exists in Feature 2), save the distribution record, and return unchanged `{ slip, package }` | Files: lib/ration-desk.ts | Done when: all 25 rule tests in `tests/03-distribution.test.ts` pass
- [ ] 12a (R21): Write `tests/03-distribution-ui.test.ts` (`react-dom/server`) render test for the latest slip content and masking first (tests-first), expecting it to fail because `SlipSummary` is missing or incomplete (not due to module resolution issues beyond the missing component), then create the minimal `SlipSummary` in `app/slip-summary.tsx` (no full required fields yet) | Files: `tests/03-distribution-ui.test.ts`, `app/slip-summary.tsx` | Done when: the UI test runs and fails on missing content/masking (after the minimal component exists if needed for import) following tests-first order
- [ ] 12b (R21): Implement latest slip fields (number, name, masked CNIC, area, date, Small/Large, five quantities with units); reuse unit labels consistently with the stock view | Files: `app/slip-summary.tsx`, `app/stock-summary.tsx` (optional) | Done when: the UI test and existing stock UI tests pass
- [ ] 13 (R16-R21, P3): Add Distribution section to `app/page.tsx`: CNIC + date (default today after mount in desk time zone), Give ration button, feedback, latest slip via `SlipSummary`, refresh stock/low items from desk, save via existing localStorage mechanism; show only latest slip | Files: `app/page.tsx` | Done when: by hand eligible family gets slip, same-month repeat refused, stock/warnings update, refresh preserves latest slip+stock, and family/stock flows still work
- [ ] 14 (All): Run `npm test`, `npm run build`, `npm test -- tests/01-families.test.ts`, `npm test -- tests/01-families-ui.test.ts`, `npm test -- tests/02-stock.test.ts`, `npm test -- tests/02-stock-ui.test.ts`; confirm 26 new automated tests total (25 rule in `tests/03-distribution.test.ts` + 1 UI in `tests/03-distribution-ui.test.ts`), all refusal tests assert unchanged stock/history/numbering, and report generation still throws “Not built yet” | Files: `specs/03-distribution/tasks.md` | Done when: all commands pass, manual refresh/storage checks done, tasks ticked, and report lists changes/remaining issues

## Acceptance criteria coverage (quick map)
- R16-a/b/c: Tasks 2, 3, 10, 11
- R17-a, R17-b (inside R18-a): Tasks 2, 5, 10, 11
- R18-a/b/c: Tasks 5, 10, 11
- R19-a..f: Tasks 3, 4, 11
- R20-a/b/c: Tasks 7, 11
- R21-a..e: Tasks 6, 10, 11; R21-f: Tasks 12a, 12b
- P3-a..d: Tasks 8, 9, 11

## Test counts (must be consistent)
- New automated tests: 26
  - `tests/03-distribution.test.ts`: 25 rule tests
  - `tests/03-distribution-ui.test.ts`: 1 UI test (R21-f)
- R17-b is included as an additional assertion inside the R18-a test (not a separate test).
- Manual checks: refresh + save-failure behaviour (no browser test dependency).

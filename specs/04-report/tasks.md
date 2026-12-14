# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.
> Work on one task at a time and wait for approval before starting the next. Use only the `feature/04-report` branch. Commit only the files listed for the task. Do not add packages. Do not change existing feature behavior or the `getMonthlyReport(month)` / `MonthlyReport` contract.

- [ ] 1 (Git): Confirm the working branch is `feature/04-report` (create/switch only if needed and safe) | Files: none | Done when: `git branch --show-current` prints `feature/04-report` and you are not on `master`
- [ ] 2 (R22): Write 3 rule tests for families served in selected month (selected month only, unique family count, no distributions = 0). For R22-b (defensive), use `createRationDesk(saved)` with crafted distribution history containing duplicate records for the same family in the same month and assert `familiesServed` counts that family only once | Files: tests/04-report.test.ts | Done when: the 3 tests run and fail because `getMonthlyReport` is not implemented yet
- [ ] 3 (R23): Write 3 rule tests for area counts (all areas present with zeros, counts by area, no distributions = all zero areas) | Files: tests/04-report.test.ts | Done when: the 3 tests run and fail for missing report behavior
- [ ] 4 (R24): Write 3 rule tests for stock used (one package, multiple packages sum, no distributions = all zero items) | Files: tests/04-report.test.ts | Done when: the 3 tests run and fail for missing report behavior
- [ ] 5 (R25): Write 4 rule tests for eligible unserved families (only unserved eligible CNICs in registration order, excludes review/not-eligible, no distributions lists all eligible, served in another month still unserved) | Files: tests/04-report.test.ts | Done when: the 4 tests run and fail for missing report behavior
- [ ] 6 (R22-R25): Implement `getMonthlyReport(month)` in `lib/ration-desk.ts` using selected-month distributions, unique served CNICs, all-area counts, summed package quantities, and eligible unserved CNICs in registration order; keep contract/shape unchanged. Invalid-month handling is defensive/optional (not client-required); normal UI input is constrained to valid `YYYY-MM` | Files: lib/ration-desk.ts | Done when: all 13 rule tests in `tests/04-report.test.ts` pass
- [ ] 7 (R26): Write 3 CSV helper tests that import `buildReportCsv` from `app/report-csv.ts` (test-first, before implementing the helper): R26-a content (month, families served, all 5 area counts, all 5 item totals with units, unserved names + masked CNICs), R26-b masking + no full CNIC + CSV escaping (comma/quote/newline), R26-c no-distribution month CSV shows zero served, zero counts for all 5 areas, zero usage for all 5 items, and eligible unserved families. Keep browser download behavior separate (not mocked here) | Files: tests/04-report-ui.test.ts | Done when: the 3 tests run and fail for missing `buildReportCsv`/CSV behavior
- [ ] 8 (R26): Implement the pure `buildReportCsv` helper in `app/report-csv.ts`, then add the report UI section (month picker constrained to valid `YYYY-MM`, report display, download CSV button) that uses `getMonthlyReport` and existing family records; mask CNICs in display/CSV; keep browser download trigger separate from the pure helper | Files: app/report-csv.ts, app/page.tsx, app/report-summary.tsx (if created) | Done when: the 3 R26 tests pass and manual check confirms download works and no full CNIC appears
- [ ] 9 (R22-R26): Run `npm test` and `npm run build`; manually verify a no-distribution month shows zeros and eligible unserved families, and CSV opens in Excel (R26-d manual Excel-open verification) | Files: specs/04-report/tasks.md | Done when: both commands pass, manual checks pass, tasks ticked, and report lists changes/remaining issues

## Acceptance criteria coverage (quick map)
- R22-a/b/c: Tasks 2, 6
- R23-a/b/c: Tasks 3, 6
- R24-a/b/c: Tasks 4, 6
- R25-a/b/c/d: Tasks 5, 6
- R26-a/b/c: Tasks 7, 8 (automated `buildReportCsv` tests)
- R26-d: Task 9 manual Excel-open verification (clearly labeled manual)

## Test counts (must be consistent)
- New automated tests: 16 minimum
  - `tests/04-report.test.ts`: 13 rule tests (R22-R25)
  - `tests/04-report-ui.test.ts`: 3 CSV helper tests (R26-a/b/c) for `buildReportCsv`
- Manual checks: month switching, no-distribution month display, CSV download opens in Excel (R26-d), no full CNIC shown. Browser download trigger behavior is separate from pure CSV helper tests.

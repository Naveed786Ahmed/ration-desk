# Tasks: Register families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R1, R2): Write tests R1-a to R2-c (6 tests) | Files: tests/01-families.test.ts | Done when: `npm test` runs and the 6 new tests fail for the expected missing behaviour
- [ ] 2 (R3, R4): Write tests R3-a to R4-c (7 tests) | Files: tests/01-families.test.ts | Done when: the 7 new tests run and fail
- [ ] 3 (R5, R6): Write tests R5-a to R6-d (9 tests) | Files: tests/01-families.test.ts | Done when: the 9 new tests run and fail
- [ ] 4 (R7, R8): Write tests R7-a to R8-h (10 tests) | Files: tests/01-families.test.ts | Done when: the 10 new tests run and fail
- [ ] 5 (R9, R10): Write tests R9-a, R9-b, R10-a and R10-b (4 tests); R9-b is a focused `react-dom/server` render test that checks the summary shows the masked CNIC and never the full CNIC, with no new package or browser setup | Files: tests/01-families.test.ts, tests/01-families-ui.test.ts | Done when: the 4 new tests run and fail (R9-b fails until the summary component exists)
- [ ] 6 (R1, R8, R10): Add the families storage shape, `normalizeName`, `calculateStatus`, and a minimal `registerFamily` that trims the name only, refuses a blank name and saves every valid family with its `eligible`, `review` or `not_eligible` status | Files: lib/ration-desk.ts | Done when: the R1 and R8 tests pass (other tests may still fail)
- [ ] 7 (R2, R10): Add `isValidCnic` and refuse a CNIC that is not in `42101-1234567-1` format | Files: lib/ration-desk.ts | Done when: the R2 tests pass
- [ ] 8 (R3, R10): Add `isValidPhone` and refuse a phone that is not exactly 11 digits starting with `03` | Files: lib/ration-desk.ts | Done when: the R3 tests pass
- [ ] 9 (R4, R10): Add `matchArea` to accept the five allowed areas case-insensitively, save the canonical spelling from `AREAS`, and refuse anything else | Files: lib/ration-desk.ts | Done when: the R4 tests pass, including R4-b saving `Korangi` when the input is `korangi`
- [ ] 10 (R5, R10): Add `isValidMembers` and refuse members that are not a whole number from 1 to 20 | Files: lib/ration-desk.ts | Done when: the R5 tests pass
- [ ] 11 (R6, R10): Add `isValidIncome` and refuse negative or decimal income while allowing zero | Files: lib/ration-desk.ts | Done when: the R6 tests pass and R10-b passes
- [ ] 12 (R7): Add `hasCnic` and refuse a duplicate CNIC without changing the original record | Files: lib/ration-desk.ts | Done when: the R7 tests pass
- [ ] 13 (R9): Implement `maskCnic` and add `app/family-summary.tsx`, which renders a family with the masked CNIC only | Files: lib/ration-desk.ts, app/family-summary.tsx | Done when: the R9-a and R9-b tests pass
- [ ] 14 (R1-R10): Build the registration form in `app/page.tsx` and show the saved status or the clear error message from `registerFamily`; trim the name only, and do not trim CNIC or phone so extra spaces there fail validation | Files: app/page.tsx | Done when: a valid family registers with any status, invalid input shows a message and a duplicate CNIC is refused by hand
- [ ] 15 (R9): Show the registered family through `FamilySummary` so the screen never displays a full CNIC | Files: app/page.tsx | Done when: a manual check of the page shows only masked CNICs
- [ ] 16 (R1-R10): Run `npm test` and `npm run build` | Files: none | Done when: both commands pass with no failures

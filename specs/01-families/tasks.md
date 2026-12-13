# Tasks: Register families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1, R2): Write tests R1-a to R2-c (6 tests) | Files: tests/01-families.test.ts | Done when: `npm test` runs and the 6 new tests fail for the expected missing behaviour
- [x] 2 (R3, R4): Write tests R3-a to R4-c (7 tests) | Files: tests/01-families.test.ts | Done when: the 7 new tests run and fail
- [x] 3 (R5, R6): Write tests R5-a to R6-d (9 tests) | Files: tests/01-families.test.ts | Done when: the 9 new tests run and fail
- [x] 4 (R7, R8): Write tests R7-a to R8-h (10 tests) | Files: tests/01-families.test.ts | Done when: the 10 new tests run and fail
- [x] 5 (R9, R10): Write executable tests R9-a, R10-a and R10-b (3 tests) in the rule file, and add an import-free `it.todo` placeholder for R9-b in the UI test file | Files: tests/01-families.test.ts, tests/01-families-ui.test.ts | Done when: the 3 new executable tests run and fail, and R9-b shows as pending with no module-resolution error
- [x] 6 (R1, R8, R10): Add the families storage shape, `normalizeName`, `calculateStatus`, `getData`, and a minimal `registerFamily` that trims the name only, refuses a blank name and saves every valid family with its `eligible`, `review` or `not_eligible` status; `createRationDesk(saved)` must restore families from data returned by another desk's `getData()` | Files: lib/ration-desk.ts | Done when: the R1 and R8 tests pass, and by hand a family registered on one desk is found by `getFamily(cnic)` on a new desk created from the first desk's `getData()` (other tests may still fail)
- [x] 7 (R2, R10): Add `isValidCnic` and refuse a CNIC that is not in `42101-1234567-1` format | Files: lib/ration-desk.ts | Done when: the R2 tests pass
- [x] 8 (R3, R10): Add `isValidPhone` and refuse a phone that is not exactly 11 digits starting with `03` | Files: lib/ration-desk.ts | Done when: the R3 tests pass
- [x] 9 (R4, R10): Add `matchArea` to accept the five allowed areas case-insensitively, save the canonical spelling from `AREAS`, and refuse anything else | Files: lib/ration-desk.ts | Done when: the R4 tests pass, including R4-b saving `Korangi` when the input is `korangi`
- [x] 10 (R5, R10): Add `isValidMembers` and refuse members that are not a whole number from 1 to 20 | Files: lib/ration-desk.ts | Done when: the R5 tests pass
- [x] 11 (R6, R10): Add `isValidIncome` and refuse negative or decimal income while allowing zero | Files: lib/ration-desk.ts | Done when: the R6 tests pass and R10-b passes
- [x] 12 (R7): Add `hasCnic` and refuse a duplicate CNIC without changing the original record | Files: lib/ration-desk.ts | Done when: the R7 tests pass
- [x] 13a (R9): Create the minimal real `FamilySummary` export in `app/family-summary.tsx` without masking behaviour, then replace the R9-b `it.todo` with the actual `react-dom/server` render test and run it | Files: app/family-summary.tsx, tests/01-families-ui.test.ts | Done when: R9-b runs against the real component and fails because the masked CNIC is missing, not because of a module-resolution error
- [x] 13b (R9): Implement `maskCnic` and the masking behaviour in `FamilySummary` | Files: lib/ration-desk.ts, app/family-summary.tsx | Done when: R9-a and the unchanged R9-b test pass
- [x] 14 (R1-R10): Build the registration form in `app/page.tsx` and show the saved status or the clear error message from `registerFamily`; trim the name only, and do not trim CNIC or phone so extra spaces there fail validation | Files: app/page.tsx | Done when: a valid family registers with any status, invalid input shows a message and a duplicate CNIC is refused by hand
- [x] 15 (R9): Show the registered family through `FamilySummary` so the screen never displays a full CNIC | Files: app/page.tsx | Done when: a manual check of the page shows only masked CNICs
- [x] 16 (R1-R10): Run `npm test` and `npm run build` | Files: none | Done when: both commands pass with no failures
- [x] 17 (R11): Save registered families to browser localStorage after each successful registration and restore them on page load using `getData()` and `createRationDesk(saved)` in `app/page.tsx`, keeping storage code out of `lib/`; this is for the volunteer's own browser only because localStorage holds original CNICs in plain text | Files: app/page.tsx | Done when: a family registered in a browser session is still listed after a refresh with its status and masked CNIC, a duplicate CNIC is still refused after the refresh, missing or corrupt saved data leaves the page usable, and `npm test` and `npm run build` pass

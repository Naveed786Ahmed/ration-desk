# Plan: Register families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all Feature 1 rules as pure logic in `lib/ration-desk.ts`, and keep the approved exported names, inputs and outputs unchanged. Write one Vitest test for every rule-level acceptance criterion first (R1-a to R10-b; R11-a is a manual browser check); R9-b starts as an import-free `it.todo` because its component does not exist yet. Then add small private helpers for normalisation, validation and eligibility and wire them into `registerFamily`, `getFamily`, `maskCnic`, `getData` and `createRationDesk`. Trim the family name only, normalise a valid area to its canonical spelling, and save every valid family with its status (`eligible`, `review` or `not_eligible`). R9-b is the exception: Task 13a creates a behaviourless real `FamilySummary` export, replaces the todo with the render test and observes the behavioural failure; Task 13b implements the masking. Add a registration screen that shows only masked CNICs and displays the clear error message returned by the rules. R11 adds page-level persistence after manual testing: `app/page.tsx` saves `getData()` to browser localStorage after each successful registration and starts the desk with `createRationDesk(saved)` on load. Storage code stays in the page, never in `lib/`, and the rules and function contracts do not change. Verify everything with `npm test` and `npm run build`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements Feature 1: registerFamily, getFamily, maskCnic, getData, createRationDesk and private validation/eligibility helpers |
| tests/01-families.test.ts | new | One test for each rule-level acceptance criterion R1-a to R10-b (35 tests; R9-b lives in the UI test file) |
| tests/01-families-ui.test.ts | new | Step 5: import-free `it.todo` placeholder for R9-b. Task 13a: focused `react-dom/server` render test against the real family summary; checks only the masked CNIC appears, never the full CNIC |
| app/family-summary.tsx | new | Presentational component that shows one family with a masked CNIC |
| app/page.tsx | changed | Registration form, status/error feedback, the family view, and page-level localStorage save/restore using `getData()` and `createRationDesk(saved)` |

## 3. Data
The desk keeps families in the shape below. `getData()` returns it, and `createRationDesk(saved)` continues from saved data as described by the contract. The page stores exactly this shape in browser localStorage after each successful registration and passes the parsed value to `createRationDesk(saved)` on load. `lib/ration-desk.ts` never touches storage.

```ts
{
  families: [
    {
      name: "Amina Bibi",          // trimmed before saving (R1)
      cnic: "42101-1234567-1",     // original kept internally; never displayed (R7, R9)
      phone: "03001234567",
      area: "Korangi",             // matched case-insensitively, then saved in canonical spelling (R4)
      members: 3,
      income: 24001,               // whole rupees; zero allowed (R6)
      status: "review"             // exact income per person, no rounding (R8)
    }
  ]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| registerFamily(input) | FamilyInput | Result<{ status: Status }>: ok true and the family is saved for all three statuses, or ok false with a clear error | R1-R8, R10 |
| getFamily(cnic) | CNIC string | Family or undefined; keeps the original CNIC internally | R7, R9 |
| maskCnic(cnic) | CNIC string | Masked CNIC such as `42101-*******-1` | R9 |
| getData() | none | DeskData containing the families | R7, R9 |
| createRationDesk(saved?) | saved DeskData or nothing | RationDesk; with saved data from `getData()`, it continues from that data | R7 |
| normalizeName(name) (private) | string | Trimmed name, or null when empty/spaces only | R1 |
| isValidCnic(cnic) (private) | string | boolean | R2 |
| isValidPhone(phone) (private) | string | boolean | R3 |
| matchArea(area) (private) | string | Canonical Area from the allowed list, or undefined (case-insensitive match) | R4 |
| isValidMembers(members) (private) | number | boolean (whole number 1-20) | R5 |
| isValidIncome(income) (private) | number | boolean (whole, zero allowed, negative refused) | R6 |
| hasCnic(cnic) (private) | CNIC string | boolean | R7 |
| calculateStatus(income, members) (private) | numbers | eligible, review or not_eligible using exact division | R8 |
| fail(message) (private) | string | { ok: false, error } | R10 |
| FamilySummary(family) | Family | Rendered family details with masked CNIC | R9 |

Persistence adds no exported function. `app/page.tsx` owns the localStorage calls; `getData()` and `createRationDesk(saved)` remain the only way the page reads and restores desk data.

## 5. Screens
A registration form with name, CNIC, phone, area, members and monthly income, plus a Register button. After registration the volunteer sees the status (eligible, review or not eligible); all three statuses are saved. The family appears with a masked CNIC. Invalid input shows the clear message returned by the rules and no family appears in the list. No screen shows the full CNIC. When the page opens, it restores families saved in this browser with `createRationDesk(saved)`; after each successful registration it saves `getData()` to localStorage so a refresh does not lose them.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a valid name succeeds | R1-a | tests/01-families.test.ts |
| R1-b whitespace-only name refused | R1-b | tests/01-families.test.ts |
| R1-c name spaces are trimmed | R1-c | tests/01-families.test.ts |
| R2-a valid CNIC accepted | R2-a | tests/01-families.test.ts |
| R2-b CNIC missing dashes refused | R2-b | tests/01-families.test.ts |
| R2-c CNIC with a letter refused | R2-c | tests/01-families.test.ts |
| R3-a valid phone accepted | R3-a | tests/01-families.test.ts |
| R3-b 10-digit phone refused | R3-b | tests/01-families.test.ts |
| R3-c phone not starting 03 refused | R3-c | tests/01-families.test.ts |
| R3-d phone with letters refused | R3-d | tests/01-families.test.ts |
| R4-a exact area accepted | R4-a | tests/01-families.test.ts |
| R4-b lowercase area accepted and saved canonically | R4-b | tests/01-families.test.ts |
| R4-c unknown area refused | R4-c | tests/01-families.test.ts |
| R5-a one member accepted | R5-a | tests/01-families.test.ts |
| R5-b twenty members accepted | R5-b | tests/01-families.test.ts |
| R5-c zero members refused | R5-c | tests/01-families.test.ts |
| R5-d twenty-one members refused | R5-d | tests/01-families.test.ts |
| R5-e decimal members refused | R5-e | tests/01-families.test.ts |
| R6-a zero income accepted | R6-a | tests/01-families.test.ts |
| R6-b negative income refused | R6-b | tests/01-families.test.ts |
| R6-c 25000 income accepted | R6-c | tests/01-families.test.ts |
| R6-d decimal income refused | R6-d | tests/01-families.test.ts |
| R7-a duplicate CNIC refused | R7-a | tests/01-families.test.ts |
| R7-b duplicate leaves original unchanged | R7-b | tests/01-families.test.ts |
| R8-a 8000 per person saved as eligible | R8-a | tests/01-families.test.ts |
| R8-b 8000.33 per person saved as review | R8-b | tests/01-families.test.ts |
| R8-c 24000 / 3 = 8000 saved as eligible | R8-c | tests/01-families.test.ts |
| R8-d 12000 per person saved as review | R8-d | tests/01-families.test.ts |
| R8-e 12000.33 per person saved as not_eligible | R8-e | tests/01-families.test.ts |
| R8-f zero income saved as eligible | R8-f | tests/01-families.test.ts |
| R8-g 7999.67 per person saved as eligible | R8-g | tests/01-families.test.ts |
| R8-h 11999.67 per person saved as review | R8-h | tests/01-families.test.ts |
| R9-a mask hides the middle digits | R9-a | tests/01-families.test.ts |
| R9-b family view shows masked CNIC only | R9-b | tests/01-families-ui.test.ts |
| R10-a invalid phone returns a clear message | R10-a | tests/01-families.test.ts |
| R10-b invalid attempt saves nothing | R10-b | tests/01-families.test.ts |
| R11-a registered families survive a refresh | R11-a | manual browser check in app/page.tsx (Task 17) |

Step 5 covered the original 36 acceptance criteria: 35 executable tests plus one import-free `it.todo` for R9-b. R11-a was added after manual testing; it is checked by hand in Task 17 because the existing Vitest setup has no browser DOM. Task 13a replaces the todo with the real `react-dom/server` render test, and Task 13b makes it pass. Every refusal test also asserts that no new family is saved, and R7-b asserts that the existing record is unchanged. The R8 tests read the family back and confirm it was saved with the expected `eligible`, `review` or `not_eligible` status.

## 7. Risks
- R9-b is the one deferred test. Step 5 records it as an import-free `it.todo`; Task 13a creates the minimal real `FamilySummary` export, replaces the todo with the focused `react-dom/server` render test, and confirms it fails because masking is missing. Task 13b implements the masking. No new testing package or browser test setup is added; the full page flow is checked by hand. A static import before the module exists would break Vitest collection and the TypeScript build, which is why the todo has no component import.
- R10 message quality is not machine-testable. Tests check that the result is refused and that `error` is a non-empty string; the exact wording stays an implementation choice.
- Only the family name is trimmed. CNIC and phone are not trimmed, so extra spaces in those fields must fail validation.
- All valid registrations are saved, including `review` and `not_eligible`; only invalid input saves nothing.
- `createRationDesk(saved)` continues from saved data as stated in the contract, so duplicate CNIC checks apply to restored families. R11 uses this on page load for browser-refresh persistence.
- Boundary maths must use direct division (`income / members`) and never round. R8-b, R8-e, R8-g and R8-h catch accidental rounding.
- Full CNICs must never appear in the page, messages or the family list. Only `maskCnic` output may be rendered.
- R11 persistence is page-level only. `app/page.tsx` saves `getData()` to browser localStorage after a successful registration and restores it with `createRationDesk(saved)` on load. localStorage contains the original CNIC values in plain text, so it is not suitable for shared or untrusted browser accounts. Storage is per browser and device with no cross-device sharing. Missing, corrupt or unavailable storage must leave the page usable with an empty or in-memory list.

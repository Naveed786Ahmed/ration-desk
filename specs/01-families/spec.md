# Spec: Register families

- Feature: 01 Families
- Status: Checked

> A spec says WHAT and WHY. No code, file names, or libraries.

## 1. Goal
The welfare desk needs a reliable way to register families who ask for monthly ration in Karachi. Volunteers use it to record family details and know whether a family is eligible, needs supervisor review, or is not eligible, while protecting CNIC privacy.

## 2. User stories
- As a volunteer, I want to register a family with their details, so that the desk has a clear record for ration support.
- As a volunteer, I want invalid registrations to be refused with a clear message, so that I can fix mistakes without saving bad data.
- As a supervisor, I want families marked for review when they fall in the review range, so that I can check borderline cases before ration is given.

## 3. Rules
- R1: A family registration must include the head of family's name. A name that is empty or contains only spaces is refused. Leading and trailing spaces are removed before saving the name.
- R2: CNIC must be in the format `42101-1234567-1` (5 digits, dash, 7 digits, dash, 1 digit). Any other format is refused.
- R3: Phone must contain exactly 11 digits and must start with `03` (example: `03001234567`). Any other value is refused.
- R4: Area must be one of the allowed areas: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. Area matching is case-insensitive (for example, `Korangi` and `korangi` are both accepted). An accepted area is saved using the canonical spelling from the allowed areas list.
- R5: Family members must be a whole number from 1 to 20. Decimal values are refused.
- R6: Monthly income is the whole family's monthly income in whole rupees. Zero income is allowed. Negative income is refused. Decimal values are refused.
- R7: The same CNIC cannot be registered twice. A duplicate CNIC is refused and the existing family record remains unchanged. The original CNIC is kept internally for duplicate-registration checks.
- R8: Eligibility is based on exact income per person (`monthly income / family members`). Do not round the result before checking.
  - Up to Rs 8,000 per person: **eligible**
  - More than Rs 8,000 and up to Rs 12,000 per person: **review** (supervisor must check; no ration yet)
  - More than Rs 12,000 per person: **not eligible**
  Every valid registration is saved with its resulting status (`eligible`, `review` or `not_eligible`). Invalid input is not saved.
- R9: The full CNIC is never displayed anywhere on screen. When a CNIC is shown, it must be masked like `42101-*******-1`.
- R10: If any input is invalid, save nothing and show a clear, understandable, user-friendly message. Exact message wording can be decided during implementation.
- R11: Registered families must survive a browser refresh in the same browser. After every successful registration the page saves the desk data in browser localStorage, and it restores that data when the page is opened again. Storage is per browser; families are not shared between browsers, devices or volunteer accounts.

## 4. Acceptance criteria

### R1 — Head of family name
- R1-a: Given name `Amina Bibi` and all other fields are valid, when the volunteer registers the family, then registration succeeds.
- R1-b: Given name is `   ` (spaces only), when the volunteer registers the family, then registration is refused with a clear message and no family is saved.
- R1-c: Given name is `  Amina Bibi  ` and all other fields are valid, when the volunteer registers the family, then registration succeeds and the saved name is `Amina Bibi`.

### R2 — CNIC format
- R2-a: Given CNIC `42101-1234567-1` and all other fields are valid, when registering, then the CNIC is accepted.
- R2-b: Given CNIC `4210112345671` (missing dashes), when registering, then registration is refused with a clear message and no family is saved.
- R2-c: Given CNIC `4210A-1234567-1` (contains a letter), when registering, then registration is refused with a clear message and no family is saved.

### R3 — Phone format
- R3-a: Given phone `03001234567` and all other fields are valid, when registering, then the phone is accepted.
- R3-b: Given phone `0300123456` (10 digits), when registering, then registration is refused with a clear message and no family is saved.
- R3-c: Given phone `04201234567` (does not start with `03`), when registering, then registration is refused with a clear message and no family is saved.
- R3-d: Given phone `03AB1234567` (not all digits), when registering, then registration is refused with a clear message and no family is saved.

### R4 — Allowed area (case-insensitive)
- R4-a: Given area `Korangi` and all other fields are valid, when registering, then the area is accepted.
- R4-b: Given area `korangi` and all other fields are valid, when registering, then the area is accepted and saved as `Korangi`.
- R4-c: Given area `Saddar`, when registering, then registration is refused with a clear message and no family is saved.

### R5 — Family members (whole number, 1–20)
- R5-a: Given members is `1` and all other fields are valid, when registering, then registration succeeds.
- R5-b: Given members is `20` and all other fields are valid, when registering, then registration succeeds.
- R5-c: Given members is `0`, when registering, then registration is refused with a clear message and no family is saved.
- R5-d: Given members is `21`, when registering, then registration is refused with a clear message and no family is saved.
- R5-e: Given members is `4.5`, when registering, then registration is refused with a clear message and no family is saved.

### R6 — Monthly income (whole rupees, zero allowed, negative refused)
- R6-a: Given monthly income is `0` and all other fields are valid, when registering, then registration succeeds.
- R6-b: Given monthly income is `-1`, when registering, then registration is refused with a clear message and no family is saved.
- R6-c: Given monthly income is `25000` and all other fields are valid, when registering, then registration succeeds.
- R6-d: Given monthly income is `1000.5`, when registering, then registration is refused with a clear message and no family is saved.

### R7 — No duplicate CNIC
- R7-a: Given a family with CNIC `42101-1234567-1` is already registered, when a volunteer tries to register the same CNIC again, then registration is refused with a clear message; no new family is saved and the existing record remains unchanged.
- R7-b: Given the duplicate registration was refused, when the stored family is checked, then the existing family record remains unchanged.

### R8 — Eligibility by exact income per person (no rounding)
- R8-a: Given monthly income is `16000` and members is `2` (per-person income is `8000` exactly), when registering, then the family is saved with status `eligible`.
- R8-b: Given monthly income is `24001` and members is `3` (per-person income is `8000.33...`), when registering, then the family is saved with status `review`.
- R8-c: Given monthly income is `24000` and members is `3` (per-person income is `8000` exactly), when registering, then the family is saved with status `eligible`.
- R8-d: Given monthly income is `36000` and members is `3` (per-person income is `12000` exactly), when registering, then the family is saved with status `review`.
- R8-e: Given monthly income is `36001` and members is `3` (per-person income is `12000.33...`), when registering, then the family is saved with status `not_eligible`.
- R8-f: Given monthly income is `0` and members is `4` (per-person income is `0`), when registering, then the family is saved with status `eligible`.
- R8-g: Given monthly income is `23999` and members is `3` (per-person income is approximately Rs `7999.67`), when registering, then the family is saved with status `eligible`.
- R8-h: Given monthly income is `35999` and members is `3` (per-person income is approximately Rs `11999.67`), when registering, then the family is saved with status `review`.

### R9 — CNIC masking on screen
- R9-a: Given CNIC `42101-1234567-1`, when the CNIC is shown on screen, then it appears as `42101-*******-1`.
- R9-b: Given a family has been registered, when the volunteer views that family on screen, then the full CNIC is not shown anywhere; only the masked CNIC is shown.

### R10 — Invalid input saves nothing and shows clear message
- R10-a: Given an invalid phone number, when registering, then the result is refused with a clear, understandable, user-friendly message and no family is saved.
- R10-b: Given an invalid registration attempt (for example negative income), when stored families are checked afterward, then no new family was saved.

### R11 — Families survive a browser refresh
- R11-a: Given one or more families have been registered, when the volunteer refreshes the browser, then those families are still listed with their saved statuses and masked CNICs.

## 5. Edge cases
- Name is only spaces: refused (treated as missing after trimming).
- Name has leading/trailing spaces: spaces are trimmed before saving.
- CNIC with wrong grouping, missing dashes, extra characters, or non-digits: refused.
- Phone with fewer/more than 11 digits, not starting with `03`, or containing non-digits: refused.
- Area is accepted case-insensitively (`Korangi`, `korangi`, `KORANGI`); areas outside the allowed list are refused.
- Members is `0`, `21`, negative, or decimal (for example `4.5`): refused.
- Monthly income is negative or decimal (for example `1000.5`): refused. Income `0` is accepted.
- Income-per-person boundary is calculated exactly with no rounding (`24001 / 3 = 8000.33...` means Review).
- Invalid member count is refused before eligibility is assigned; no invalid family record is saved.
- Duplicate CNIC attempt: refused; original record is not overwritten or changed.
- Full CNIC must never appear in any screen view (including lists, lookup results, and messages); masked CNIC is used for display.
- Missing or unreadable saved data: the page starts with no families instead of failing.
- After a refresh, restored families take part in duplicate-CNIC checks like newly registered families.
- Browser localStorage stores the original CNIC values in plain text. It is not suitable for shared or untrusted browser accounts, and it offers no protection beyond the browser profile.

## 6. Not included
- Editing or deleting registered families.
- SMS or WhatsApp messages.
- Printing.
- Stock management, distribution, or monthly report features (handled in later features).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can monthly income be zero? | Yes. Zero income is allowed. Negative income must be refused. |
| Should income-per-person be rounded before checking eligibility? | No. Calculate it exactly. Do not round. Example: income 24,001 for 3 members = 8,000.33 per person, so the family is Review. |
| How should family head name be handled? | Reject whitespace-only names. Trim leading and trailing spaces before saving. |
| What phone values are valid? | Phone must contain exactly 11 digits and start with `03`. |
| Is area matching case-sensitive? | No. Area matching is case-insensitive (for example, `Korangi` and `korangi` are both accepted). |
| How should an accepted area be stored? | Save the canonical spelling from the allowed areas list. For example, input `korangi` is saved as `Korangi`. |
| Are `review` and `not_eligible` families saved? | Yes. Every valid registration is saved with its status (`eligible`, `review` or `not_eligible`). Invalid input saves nothing. |
| Are decimals allowed for members or monthly income? | No. Members and monthly income must be whole numbers. Reject decimal values. |
| What should error messages look like? | Error messages must be clear, understandable, and user-friendly. Exact wording can be decided during implementation. |
| Can the full CNIC be shown anywhere? | No. Never display the full CNIC anywhere on screen. Keep the original CNIC available internally for duplicate-registration checks. |

## 8. Change log
- v1 (2026-12-12): first draft for Feature 1 (Families, R1–R10) with client clarifications.
- v2 (2026-12-13): clarify canonical area storage (`korangi` saved as `Korangi`), saving of all valid statuses, and that refusals save no family.
- v3 (2026-12-13): add R11 browser-refresh persistence through localStorage, including the plain-text CNIC storage limitation.

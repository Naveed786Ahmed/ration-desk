# Spec: Manage stock

- Feature: 02 Stock
- Status: Draft

> A spec says WHAT and WHY. No code, file names, or libraries.

## 1. Goal
The welfare desk needs a clear record of the ration held in the store before distribution day. Volunteers add stock when it arrives, see every item with its unit, and get a warning before an item runs out, so that families are not refused because the desk did not know its stock was low.

## 2. User stories
- As a volunteer, I want to add arriving stock for each item, so that the desk record matches what is actually in the store.
- As a volunteer, I want to see the current quantity and unit of every item, so that I know what is available without checking the store myself.
- As a volunteer, I want a clear warning when an item is running low, so that the desk can arrange more stock before distribution day.
- As a supervisor, I want the package size to depend only on family size, so that every family receives its ration fairly and predictably.

## 3. Rules

- R11: The desk keeps exactly five stock items: flour, rice, sugar, oil and daal. Their units are flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). Every item starts at 0 when there is no saved stock. Stock is a whole number in its unit; there are no half kilograms or half litres. Items are kept and listed in the fixed order flour, rice, sugar, oil, daal.

  | Item | Unit | Starting stock |
  |---|---|---|
  | Flour | kg | 0 |
  | Rice | kg | 0 |
  | Sugar | kg | 0 |
  | Oil | litres | 0 |
  | Daal | kg | 0 |

- R12: Volunteers add stock when it arrives. A valid addition adds the quantity to the item's current stock; it never replaces the current stock. The quantity must be a positive safe integer: a whole number above 0 that is within JavaScript's safe integer range (1 to 9,007,199,254,740,991). An addition is also refused if the resulting stock would exceed that range, so every stored quantity stays a safe integer. Zero, negative numbers, decimal numbers, non-numeric values and values above the safe integer range are refused. The item must be one of the five stock items. Item names are matched case-insensitively and saved using the canonical lowercase name (for example, input `Flour` is saved as `flour`). Any other item is unknown and is refused. A refused addition saves nothing: every item keeps its previous quantity, and the volunteer sees a clear, understandable, user-friendly message. Exact message wording can be decided during implementation. Apart from the safe integer limit, no business maximum for a single addition is defined in this version; case-insensitive item matching and the absence of a business maximum are draft decisions awaiting client confirmation.

- R13: Feature 2 defines and records a fixed ration package for each family size, using the member count recorded in Feature 1. Feature 3 uses this definition when it distributes ration.

  | Package | Family size | Flour (kg) | Rice (kg) | Sugar (kg) | Oil (litres) | Daal (kg) |
  |---|---|---|---|---|---|---|
  | Small | 1 to 4 members | 10 | 5 | 2 | 2 | 2 |
  | Large | 5 or more members | 20 | 10 | 4 | 4 | 4 |

  Package quantities are fixed: they do not change with income, eligibility, stock or area. The package defined for 1 to 4 members is Small, and the package defined for 5 or more members is Large; there is no other package size. Feature 1 limits family members to 1-20, so in practice the Large package covers 5 to 20 members. Feature 2 records these quantities as reference data and keeps the stock they will come from. Actual distribution, applying a package to a family and deducting stock happen exclusively in Feature 3. Feature 2 does not give ration, apply a package during a distribution, or reduce stock, and introduces no distribution functionality.

- R14: An item is low when its current stock is strictly below its low-stock threshold. Stock exactly at the threshold is not low. The thresholds are:

  | Item | Unit | Low when stock is below |
  |---|---|---|
  | Flour | kg | 20 kg |
  | Rice | kg | 10 kg |
  | Sugar | kg | 4 kg |
  | Oil | litres | 4 litres |
  | Daal | kg | 4 kg |

  Zero is below every threshold, so all five items are low when their stock is 0. The stock view shows a warning naming every low item, with its unit; when no item is low, no low-stock warning is shown. The check uses current stock after every successful addition, so a warning can appear or disappear as stock changes. Low items are reported in the fixed item order: flour, rice, sugar, oil, daal.

- R15: Stock can never go below 0. In this feature stock only increases: a valid addition raises one item, a refused addition changes nothing, and no action in this feature reduces stock. When Feature 3 gives ration, it must refuse any distribution that would take an item below 0 (Feature 3 R19). A negative quantity is never saved, shown or restored. If saved data contains a negative or malformed stock value, that item is restored at 0 while valid family records and the other valid stock values are kept; one malformed stock value never replaces the whole desk with empty data.

- P1: Stock must survive a browser refresh in the same browser, using the same project-wide browser localStorage persistence required for all desk data (Feature 1 R11). After every successful stock addition the page saves the desk data in browser localStorage, and it restores that data when the page is opened again. Restored stock is used immediately for display, low-stock checks and later additions, so adding stock after a refresh adds to the restored quantity. Saved data is restored item by item: a missing, negative, non-numeric or otherwise invalid stock value for one item is restored as 0 for that item, while every valid family record and the other valid stock values are kept. One malformed stock value must not replace the whole saved desk with empty data; only saved data that is absent, unreadable or not a usable desk record as a whole starts the page with an empty desk and every item at 0. Browser storage may be unavailable or full, or a save may fail: the volunteer can continue using the desk for the current session with all families and stock kept in memory, a failed save must not corrupt, reset or unexpectedly change the stock currently displayed, and the volunteer sees a clear message. A failed save affects only persistence after a refresh; it never discards in-memory family or stock data. Storage is per browser and device; stock is not shared between browsers, devices or volunteer accounts. The saved data still holds the Feature 1 family details, including original CNICs in plain text, and the Feature 1 storage limitation and warning stay unchanged.

- P2: All Feature 1 rules (R1-R10) and its browser-refresh persistence decision (Feature 1 R11) remain in force exactly as written. Stock actions never create, change, remove or reorder family records. Family registration, duplicate-CNIC refusal, eligibility status and CNIC masking behave exactly as before. The same saved desk data holds both families and stock: saving stock must not drop families, and saving families must not drop stock. A stock addition is not a family registration and never changes eligibility or family status.

## 4. Acceptance criteria

### R11 - Five items, units and starting stock
- R11-a: Given a new desk with no saved data, when stock is checked, then all five items are present with quantity 0: flour 0 kg, rice 0 kg, sugar 0 kg, oil 0 litres and daal 0 kg.
- R11-b: Given a new desk, when the stock view is shown, then flour, rice, sugar and daal are shown in kg and oil is shown in litres.
- R11-c: Given any desk, when stock is checked, then exactly the five items are present in the order flour, rice, sugar, oil, daal, and no other item exists.
- R11-d: Given a new desk, when stock is checked before any addition, then every item is exactly 0.

### R12 - Adding stock
- R12-a: Given flour is 0 kg, when the volunteer adds 25 kg, then the addition succeeds and flour is 25 kg.
- R12-b: Given flour is 25 kg, when the volunteer adds 5 kg, then the addition succeeds and flour is 30 kg.
- R12-c: Given rice is 8 kg, when the volunteer adds 0 kg, then the addition is refused with a clear message and rice is still 8 kg.
- R12-d: Given rice is 8 kg, when the volunteer adds -5 kg, then the addition is refused with a clear message and rice is still 8 kg.
- R12-e: Given sugar is 3 kg, when the volunteer adds 2.5 kg, then the addition is refused with a clear message and sugar is still 3 kg.
- R12-f: Given daal is 0 kg, when the volunteer adds 1 kg, then the addition succeeds and daal is 1 kg.
- R12-g: Given oil is 5 litres, when the volunteer adds 10 litres, then oil is 15 litres, and flour, rice, sugar and daal are unchanged.
- R12-h: Given flour is 0 kg, when the volunteer adds 10 using the item name `Flour`, then the addition succeeds, flour is 10 kg, and the item is saved under its canonical name `flour`.
- R12-i: Given the item is `ghee`, when the volunteer adds 10, then the addition is refused with a clear message and all five stock quantities are unchanged.
- R12-j: Given the quantity is blank, empty or not a number, when the volunteer tries to add stock, then the addition is refused with a clear message and all stock is unchanged.
- R12-k: Given a refused addition for one item, when all stock is checked, then every item, including the refused item, has the quantity it had before the attempt.
- R12-l: Given flour is 10 kg, when the volunteer adds 9,007,199,254,740,992 kg (one more than the largest safe integer), then the addition is refused with a clear message and flour is still 10 kg.
- R12-m: Given flour is 9,007,199,254,740,990 kg, when the volunteer adds 2 kg so the result would exceed the safe integer range, then the addition is refused with a clear message and flour is still 9,007,199,254,740,990 kg.
- R12-n: Given flour is 0 kg, when the volunteer adds 9,007,199,254,740,991 kg (the largest safe integer), then the addition succeeds and flour is 9,007,199,254,740,991 kg.

### R13 - Package quantities by family size
- R13-a: Given a family with 1 member, when Feature 3 chooses its package during distribution, then it is the Small package: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg.
- R13-b: Given a family with 4 members, when Feature 3 chooses its package during distribution, then it is the Small package: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg.
- R13-c: Given a family with 5 members, when Feature 3 chooses its package during distribution, then it is the Large package: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg.
- R13-d: Given a family with 20 members, when Feature 3 chooses its package during distribution, then it is the Large package: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg.
- R13-e: Given stock has been added, when the volunteer only views stock or the package reference, then no stock is used and every quantity stays the same; stock is reduced only by a Feature 3 distribution.

### R14 - Low-stock warning
- R14-a: Given flour is 19 kg and every other item is at or above its threshold, when low stock is checked, then flour is reported as low.
- R14-b: Given flour is 20 kg, when low stock is checked, then flour is not reported as low.
- R14-c: Given rice is 9 kg, when low stock is checked, then rice is reported as low.
- R14-d: Given rice is 10 kg, when low stock is checked, then rice is not reported as low.
- R14-e: Given sugar is 3 kg, when low stock is checked, then sugar is reported as low.
- R14-f: Given sugar is 4 kg, when low stock is checked, then sugar is not reported as low.
- R14-g: Given oil is 3 litres, when low stock is checked, then oil is reported as low.
- R14-h: Given oil is 4 litres, when low stock is checked, then oil is not reported as low.
- R14-i: Given daal is 3 kg, when low stock is checked, then daal is reported as low.
- R14-j: Given daal is 4 kg, when low stock is checked, then daal is not reported as low.
- R14-k: Given a new desk where all five items are 0, when low stock is checked, then all five items are reported as low.
- R14-l: Given flour is 19 kg, rice is 9 kg, sugar is 4 kg, oil is 4 litres and daal is 4 kg, when low stock is checked, then the low items are exactly flour and rice, in that order.
- R14-m: Given flour is 19 kg, when the volunteer adds 1 kg so flour becomes 20 kg, then flour is no longer reported as low.
- R14-n: Given flour is 18 kg, when the volunteer adds 1 kg so flour becomes 19 kg, then flour is still reported as low.
- R14-o: Given at least one item is low, when the stock view is shown, then it displays a low-stock warning naming each low item with its unit.
- R14-p: Given no item is below its threshold, when the stock view is shown, then no low-stock warning is displayed.

### R15 - Stock never below zero
- R15-a: Given any stock state, when an addition is refused, then every quantity is unchanged and no quantity is below 0.
- R15-b: Given flour is 0 kg, when 0 kg or a negative quantity is added, then flour remains 0 kg and never becomes negative.
- R15-c: Given rice is 4 kg, when 7 kg is added, then rice is 11 kg and no other item is reduced.
- R15-d: Given saved data contains a quantity of -3 for an item, when the desk is restored, then that item is 0, the remaining stock restores normally, and every valid family record is kept.
- R15-e: Given any sequence of valid and refused additions, when stock is checked, then every item is 0 or more.

### P1 - Stock survives a browser refresh
- P1-a: Given flour 30 kg and rice 10 kg were added, when the browser is refreshed, then flour is still 30 kg, rice is still 10 kg, and the other three items are unchanged.
- P1-b: Given families are registered and stock is added, when the browser is refreshed, then both the families and the stock are still present.
- P1-c: Given flour 19 kg was saved, when the page is opened again, then flour is 19 kg and is shown as low.
- P1-d: Given there is no saved data, when the page opens, then every item is 0.
- P1-e: Given saved data is absent or unreadable as a whole, when the page opens, then the desk starts with no families and every item is 0, the page is usable, and a new stock addition still succeeds.
- P1-f: Given saved data has families but no stock information, when the page opens, then the families are restored and every item starts at 0.
- P1-g: Given flour 30 kg was restored after a refresh, when 5 kg is added, then flour is 35 kg.
- P1-h: Given browser storage is unavailable, when the volunteer adds 5 kg to flour, then the addition succeeds for the current session, flour shows the new quantity, all existing families and stock remain in memory, the displayed stock is not reset or corrupted, and a clear message explains that the stock could not be saved for the next visit.
- P1-i: Given browser storage is full and the save fails, when the volunteer adds stock, then the new stock and all existing family and stock data remain available for the current session, the displayed stock is not reset or corrupted, and a clear message explains that saving for the next visit failed.
- P1-j: Given saved data has valid family records and a malformed stock value for one item, when the page opens, then every valid family is restored, the malformed item is 0, the other four stock values are restored, and the desk is not replaced with empty data.
- P1-k: Given saved data has more than one invalid stock value, when the page opens, then each invalid item is 0, every valid stock value is kept, and every valid family record is restored.

### P2 - Feature 1 stays unchanged
- P2-a: Given a registered family, when stock is added, the page is refreshed and the data is restored, then the family's details and status are unchanged and the family is still found by its CNIC.
- P2-b: Given saved data with families and stock, when the same CNIC is registered again after a refresh, then the duplicate is still refused and the original family record is unchanged.
- P2-c: Given a family is shown after any stock action, then only the masked CNIC is displayed and the full CNIC is never shown.
- P2-d: Given stock has been added, when any family's eligibility is checked, then monthly income, members and status are exactly as before the stock action.

## 5. Edge cases
- New desk: all five items are 0, so all five are low; the warning appears before any stock arrives.
- Threshold boundary: 20 kg flour is not low and 19 kg is; 10 kg rice is not low and 9 kg is; 4 kg sugar is not low and 3 kg is; 4 litres oil is not low and 3 litres is; 4 kg daal is not low and 3 kg is.
- Zero is below every threshold and counts as low.
- Stock is always whole: decimals such as 2.5 kg or 1.5 litres are refused; there is no rounding.
- Valid additions accumulate: adding 5 kg to 25 kg gives 30 kg; adding again after a refresh adds to the restored quantity.
- A refused addition (0, negative, decimal, blank, non-numeric, out-of-range or unknown item) leaves every item's stock unchanged.
- A quantity above 9,007,199,254,740,991 (JavaScript's safe integer range) is refused, and an addition is also refused when it would push the stored stock above that limit; in both cases all stock stays unchanged.
- Unknown items such as `ghee` or `salt` are refused. Item names are matched case-insensitively, so `Flour` is accepted and saved as `flour`.
- Adding to one item never changes another item.
- A low-stock warning can appear and disappear as stock changes; adding stock that reaches the threshold exactly removes the warning.
- Apart from the safe integer limit, no business maximum addition is defined; any positive safe integer that keeps the stored stock within range is accepted.
- Stock is only reduced by Feature 3 distribution, which must refuse any distribution that would take an item below 0; Feature 2 itself never reduces stock.
- Saved data with a negative, non-numeric or otherwise invalid quantity for one item restores that item as 0 while keeping valid families and the other valid stock values; a single malformed value never empties the whole desk. If the saved data as a whole is absent or unreadable, the desk starts with no families and every item at 0, and saved item names outside the five are ignored.
- Saved data from before this feature has no stock information: families still restore and every item starts at 0.
- Adding stock never changes or removes families, and family operations never change stock.
- Browser localStorage is per browser and device; stock is not shared between browsers, devices or volunteer accounts.
- Saved data still contains original CNICs in plain text; the Feature 1 storage limitation is unchanged.
- If browser storage is unavailable or full, the page must stay usable for the session, with all family and stock data kept in memory. A failed save must not corrupt, reset or unexpectedly change the stock already shown, and a refresh may lose only changes that could not be saved.
- A family with 4 members gets the Small package and a family with 5 members gets the Large package during Feature 3 distribution; members are always 1-20 because Feature 1 refuses other values.
- Viewing stock or the package reference never uses stock. Feature 2 only defines and records the Small and Large package quantities; no package is applied to a family and no stock is deducted until Feature 3 distribution.

## 6. Not included
- Giving ration, applying the Small or Large package to a family or reducing stock in Feature 2; all of these happen exclusively in Feature 3.
- The monthly report (Feature 4).
- Editing, correcting, removing, transferring or recounting stock.
- A history of stock additions (date, volunteer, supplier or invoice).
- Expiry dates, batch numbers or separate store locations.
- Decimal quantities and unit conversion between kg and litres.
- Configurable low-stock thresholds; the confirmed thresholds are fixed.
- Changing any Feature 1 rule or decision.
- SMS or WhatsApp messages and printing.

## 7. Questions and client answers
Rows marked **Draft decision to confirm** are proposed decisions, not confirmed client answers.

| Question | Client's answer or draft decision |
|---|---|
| What are the low-stock thresholds? | Confirmed: flour below 20 kg, rice below 10 kg, sugar below 4 kg, oil below 4 litres and daal below 4 kg. |
| Is an item exactly at its threshold low? | No. Low means strictly below the threshold. Exactly at the threshold is not low. |
| What stock does a new desk start with? | Every item starts at 0. |
| Are decimal quantities allowed? | No. Stock is added in whole numbers only; oil is measured in whole litres. |
| Are zero, negative or non-numeric quantities allowed? | No. The quantity must be a positive safe integer within JavaScript's safe integer range, and a refused addition changes nothing. |
| What happens when the item is not one of the five? | The item is unknown and is refused with a clear message; no stock changes. |
| Should the low-stock warning appear when stock is 0? | Yes. 0 is below every threshold, so all five items are low until stock arrives. |
| Must stock survive a browser refresh? | Yes. Stock is saved with the rest of the desk data in browser localStorage, in the same browser. Data that is absent or unreadable as a whole starts the desk empty; one malformed stock value only resets that item to 0 and keeps valid families and stock. |
| Should item names be matched case-insensitively? | Draft decision to confirm (not a client answer): yes, following the Feature 1 area rule. `Flour` is accepted and saved as `flour`; names outside the five are refused. |
| Is there a maximum quantity for one addition? | Draft decision to confirm (not a client answer): no business maximum is set. An addition must still be a positive safe integer, and the resulting stock must stay within 9,007,199,254,740,991. |
| Should every stock addition be recorded with a date, volunteer or supplier? | Draft decision to confirm (not a client answer): no. This version keeps current quantities only; a stock-addition history is not requested. |

## 8. Change log
- v1 (2026-12-13): first draft for Feature 2 (Stock, R11-R15) with the five items and units, zero starting stock, package quantities, confirmed low-stock thresholds, the zero floor, browser-refresh persistence (P1) and preservation of Feature 1 (P2).
- v2 (2026-12-13): require positive safe integers and reject additions beyond JavaScript's safe integer range without changing stock; add storage-failure behaviour that keeps the session usable and preserves in-memory family and stock data; restore only invalid stock items as 0 without losing valid families or other stock; clarify that Feature 2 defines and records package quantities while distribution and stock deduction remain exclusively in Feature 3; keep case-insensitive item matching, the absence of a business maximum and the lack of addition history as draft decisions.

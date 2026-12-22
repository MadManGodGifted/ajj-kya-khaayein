# QA Checklist

Run this against the integrated game. Record bugs with steps to reproduce.

## Start and progression
- [ ] Start button opens the first customer.
- [ ] Correct customer name, dialogue, targets, and budget appear.
- [ ] Continue advances only after a successful meal result.
- [ ] All five customers appear in the intended order.
- [ ] Final results show total score out of 500.
- [ ] Restart returns to customer one and clears old results.

## Pantry and meal editing
- [ ] Pantry shows all expected ingredients.
- [ ] Add increases quantity by one.
- [ ] Remove decreases quantity by one.
- [ ] Quantity never goes below zero or above five.
- [ ] Setting quantity to zero removes the ingredient from the meal.
- [ ] Unknown ingredient IDs are rejected safely.
- [ ] Invalid quantities are rejected safely.

## Live calculations
- [ ] Calories update correctly.
- [ ] Protein, carbs, and fat update correctly.
- [ ] Cost and remaining budget update correctly.
- [ ] Satiety, satisfaction, and bloat update correctly.
- [ ] Weighted averages are used for satiety, satisfaction, and bloat.
- [ ] Displayed values match engine values.

## Submission and scoring
- [ ] Empty meal cannot be submitted.
- [ ] Over-budget meal cannot be submitted.
- [ ] Meal exactly at budget can be submitted.
- [ ] A valid meal can be submitted even when nutrition targets are missed.
- [ ] Score breakdown contains all five categories.
- [ ] Total score is within 0–100 for each customer.
- [ ] Feedback gives a reaction, positive note, and improvement hint.
- [ ] Double submission does not create duplicate results.

## Customer balancing
- [ ] Each customer has at least one under-budget meal using the pantry.
- [ ] Customer challenges feel meaningfully different.
- [ ] Same meal is not obviously optimal for every customer.
- [ ] Customer targets and dialogue match the game mechanics.

## UI and deployment
- [ ] No blocking browser console errors.
- [ ] Buttons and labels are readable.
- [ ] Layout works at laptop width.
- [ ] Layout works at mobile width.
- [ ] Public deployment URL loads on another device/browser.

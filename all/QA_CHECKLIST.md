# QA Checklist

Run this against the integrated game. Record bugs with steps to reproduce, expected result, actual result, browser, and commit/branch.

## Start and run reset
- [ ] Start button opens Day 1, Customer 1.
- [ ] Initial reputation matches the configured starting value.
- [ ] Day number and maximum day count are correct.
- [ ] Correct customer name, dialogue, effective targets, preferences, and budget appear.
- [ ] Restart resets day, reputation, cumulative score, day history, customer results, and meal selections.

## Pantry and meal editing
- [ ] Pantry shows all expected ingredients.
- [ ] Add increases quantity by one.
- [ ] Remove decreases quantity by one.
- [ ] Quantity never goes below zero or above five.
- [ ] Setting quantity to zero removes the ingredient from the meal.
- [ ] Unknown ingredient IDs are rejected safely.
- [ ] Invalid quantities are rejected safely.
- [ ] Editing is blocked after a run has ended.

## Live calculations
- [ ] Calories update correctly.
- [ ] Protein, carbs, and fat update correctly.
- [ ] Cost and remaining effective budget update correctly.
- [ ] Satiety, satisfaction, and bloat update correctly.
- [ ] Weighted averages are used for satiety, satisfaction, and bloat.
- [ ] Displayed values match engine values.
- [ ] Day-adjusted budget and targets come from the engine, not frontend calculations.

## Submission and customer scoring
- [ ] Empty meal cannot be submitted.
- [ ] Over-effective-budget meal cannot be submitted.
- [ ] Meal exactly at effective budget can be submitted.
- [ ] A valid meal can be submitted even when nutrition targets are missed.
- [ ] Score breakdown contains all five categories.
- [ ] Total score is within 0–100 for each customer.
- [ ] Feedback gives a reaction, positive note, and improvement hint.
- [ ] Double submission does not create duplicate results.
- [ ] Failed submission does not advance customer or change scores.

## Day progression and reputation
- [ ] All five customers appear in the intended order each day.
- [ ] Continue advances only after a successful customer result.
- [ ] After Customer 5, daily score is the sum of all five customer scores.
- [ ] Daily average is daily score divided by five.
- [ ] Reputation changes exactly once at day end using the documented bands.
- [ ] Reputation is clamped between 0 and 100.
- [ ] Reputation persists when the next day starts.
- [ ] Next day resets customer index, meal, and current-day results only.
- [ ] Effective budgets decrease as days advance, down to the configured floor.
- [ ] Nutrition target ranges narrow as days advance, without collapsing.
- [ ] Preference requirements become stricter as days advance.
- [ ] Day 1 uses the base customer budgets, targets, and preferences.

## End conditions
- [ ] Reputation reaching 0 produces the loss ending.
- [ ] Reputation reaching 100 produces the win ending.
- [ ] Maximum day produces the completed ending if no reputation ending happened first.
- [ ] Terminal states prevent starting another day.
- [ ] Final screen shows final reputation, day reached, cumulative score, and day history.
- [ ] Play Again starts a completely fresh run.

## Customer balancing
- [ ] Each customer has at least one under-budget meal on Day 1.
- [ ] Later-day constraints remain challenging but are not unintentionally impossible too early.
- [ ] Customer challenges feel meaningfully different.
- [ ] Same meal is not obviously optimal for every customer.
- [ ] Customer targets and dialogue match the game mechanics.

## UI, accessibility, and deployment
- [ ] Pixel-art style is consistent across all screens.
- [ ] Pixel sprites and icons remain crisp and are not blurry from scaling.
- [ ] Buttons and labels are readable.
- [ ] Keyboard focus is visible and controls are usable by keyboard.
- [ ] Status is not communicated by colour alone.
- [ ] Layout works at laptop width.
- [ ] Layout works at mobile width.
- [ ] No blocking browser console errors.
- [ ] Public deployment URL loads on another device/browser.

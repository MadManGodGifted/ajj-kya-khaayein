# UI Guidelines

## 1. Visual direction

Create a playful, warm, hostel-inspired indie game interface.

**Mood:** Indian hostel life, friendly chaos, food experimentation, light humour.

Avoid making it look like a hospital nutrition dashboard or generic admin panel. It should feel like a game first.

## 2. Main layout

Desktop-first, responsive on smaller screens.

### Left — Customer panel
Show:
- Customer name and archetype.
- Avatar or simple illustration.
- Short dialogue/request.
- Budget limit.
- Nutrition target ranges.
- Minimum satiety and satisfaction, maximum bloat.

### Centre — Meal builder
Show:
- Selected ingredients and quantities.
- Add/remove or quantity controls.
- Empty-state message.
- Submit Meal button.

A simple plate/container with ingredient chips is enough. Do not spend time on complex food physics or animations.

### Right — Pantry
Show:
- Ingredient cards in a responsive grid.
- Food name and serving label.
- Cost per serving.
- Calories, protein, carbs, and fat.
- Satiety, satisfaction, and bloat game scores.
- Add button or quantity control.

## 3. Live summary

Keep a visible summary that updates after every ingredient change.

Show:
- Total cost and remaining budget.
- Calories, protein, carbs, fat.
- Satiety, satisfaction, and bloat.

Use compact meters or labels to show whether nutrition values are below, inside, or above the customer's target range. Do not imply that game targets are medically safe or clinically recommended.

## 4. Screens

### Start screen
- Title: `Aaj Kya Khaayein?`
- Short tagline.
- Start Planning button.
- One-line objective.

### Meal-planning screen
- Customer, meal builder, pantry, and live summary.
- Submit is disabled when the meal is empty or over budget, or may show the engine's validation error.
- Engine remains authoritative.

### Customer result screen
- Customer name.
- Score out of 100.
- Five-category score breakdown.
- Customer reaction.
- One positive observation and one improvement hint.
- Continue button.

### Final results screen
- Total score out of 500.
- Performance title.
- Per-customer scores.
- Play Again button.

## 5. Visual system

Suggested palette:
- Warm cream background.
- Deep brown or charcoal text.
- Muted green for good/within-range values.
- Amber for caution or near-limit values.
- Muted red for over-budget or poor values.

Use colour with text or icons; never rely on colour alone.

Typography:
- Bold, playful display style for title and headings.
- Clean, readable sans-serif for stats and body.
- Keep nutrition numbers legible.

Components:
- Rounded ingredient cards.
- Clear selected states.
- Compact stat chips.
- Consistent spacing and button styles.
- Visible hover and focus states.

## 6. Interaction rules

- Add increases quantity by one.
- Remove/decrease reduces quantity by one.
- Maximum quantity is five per ingredient.
- Totals refresh immediately after edits.
- Show a clear over-budget message.
- Prevent repeated/double submission.
- Continue only after a result.
- Play Again resets the full run.

## 7. Accessibility and responsiveness

- Use semantic buttons with readable labels.
- Maintain sufficient text/control contrast.
- Make the layout usable at laptop and mobile widths.
- On narrow screens, stack customer, meal, pantry, and summary sections vertically.
- Avoid tiny nutrition text.
- Ensure keyboard focus is visible.

## 8. Build priorities for Person 2

Build in this order:
1. Working screen structure and navigation.
2. Readable customer request.
3. Functional pantry cards and quantity controls.
4. Live meal and budget summary.
5. Result and final screens.
6. Decorative illustrations, animations, and sound.

Do not delay core gameplay for visual polish.

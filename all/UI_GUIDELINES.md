# UI Guidelines

## 1. Visual direction

Create a playful, warm **pixel-art hostel survival game** interface.

**Mood:** Indian hostel life, friendly chaos, food experimentation, low-budget jugaad, light humour.

The pixelated look is a core art direction, not an optional decoration. Use crisp pixel-art sprites, pixel-style icons, chunky borders, limited colour palettes, and deliberate 1x/2x/3x scaling. Avoid blurry upscaling and smooth gradients that fight the pixel aesthetic.

Do not make it look like a hospital nutrition dashboard or generic admin panel. It should feel like a game first.

## 2. Main layout

Desktop-first, responsive on smaller screens.

### Header / HUD
Keep these visible during the meal-planning loop:
- Current day and maximum day.
- Reputation meter from 0–100.
- Current customer progress, e.g. `Customer 2/5`.
- Current effective budget.

The HUD must render values supplied by the engine.

### Left — Customer panel
Show:
- Customer name and archetype.
- Pixel-art avatar or portrait.
- Short dialogue/request.
- Effective budget limit.
- Effective nutrition target ranges.
- Effective minimum satiety and satisfaction, maximum bloat.

### Centre — Meal builder
Show:
- Selected ingredients and quantities.
- Add/remove or quantity controls.
- Empty-state message.
- Submit Meal button.

A simple pixel-art plate/tray or container is enough. Do not spend time on complex food physics or animations.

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
- Total cost and remaining effective budget.
- Calories, protein, carbs, fat.
- Satiety, satisfaction, and bloat.

Use compact meters or labels to show whether nutrition values are below, inside, or above the customer's effective target range. Do not imply that game targets are medically safe or clinically recommended.

## 4. Screens

### Start screen
- Title: `Aaj Kya Khaayein?`
- Pixel-art hostel/food scene.
- Short tagline.
- Start Planning button.
- One-line objective explaining the multi-day reputation challenge.

### Meal-planning screen
- Day/reputation HUD, customer panel, meal builder, pantry, and live summary.
- Submit is disabled when the meal is empty or over effective budget, or may show the engine's validation error.
- Engine remains authoritative.

### Customer result screen
- Customer name.
- Score out of 100.
- Five-category score breakdown.
- Customer reaction.
- One positive observation and one improvement hint.
- Continue button.

### Daily summary screen
- Day number.
- Total daily score out of 500 and average out of 100.
- Reputation before and after the day.
- Reputation gained/lost, clearly signed.
- Short day recap and a clear next step.
- If a terminal condition has been reached, transition to the ending screen instead of offering another day.

### Ending screen
- Win/loss/completed state.
- Final reputation.
- Current day / days survived.
- Cumulative score and day-by-day score history.
- Play Again button.

## 5. Visual system

Use a limited pixel-art palette. Suggested colours:
- Warm cream or paper-like background.
- Deep brown / near-black outlines and text.
- Muted green for positive states.
- Amber for warnings and tight budgets.
- Muted red for failed/negative states.
- A small accent colour for important game elements.

Use colour with text or icons; never rely on colour alone.

Typography:
- Use a readable pixel font for headings, labels, and short UI copy.
- Use a clean readable sans-serif for longer descriptions if necessary.
- Keep nutrition numbers legible.
- Avoid using a decorative pixel font for dense paragraphs.

Components:
- Chunky pixel borders and hard-edged panels.
- Pixel-art ingredient icons and customer portraits.
- Clear selected states.
- Compact stat chips.
- Consistent spacing and button styles.
- Visible hover and keyboard focus states.
- Avoid excessive rounded cards if they weaken the pixel-art style.

## 6. Interaction rules

- Add increases quantity by one.
- Remove/decrease reduces quantity by one.
- Maximum quantity is five per ingredient.
- Totals refresh immediately after edits.
- Show a clear over-budget message using the effective budget.
- Prevent repeated/double submission.
- Continue only after a result.
- Start next day only after the daily summary and only when the run is not over.
- Play Again resets day, reputation, score history, and all meal selections.

## 7. Accessibility and responsiveness

- Use semantic buttons with readable labels.
- Maintain sufficient text/control contrast.
- Make the layout usable at laptop and mobile widths.
- On narrow screens, stack customer, meal, pantry, and summary sections vertically.
- Avoid tiny nutrition text.
- Ensure keyboard focus is visible.
- Do not communicate reputation or target status by colour alone.

## 8. Build priorities for Person 2

Build in this order:
1. Working screen structure and navigation.
2. Pixel-art HUD with day and reputation.
3. Readable customer request and effective constraints.
4. Functional pantry cards and quantity controls.
5. Live meal and budget summary.
6. Customer result and daily summary screens.
7. Ending screen.
8. Decorative illustrations, animations, and sound.

Do not delay core gameplay for visual polish.

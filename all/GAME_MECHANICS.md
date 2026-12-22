# Game Mechanics

## 1. Core objective

Keep the hostel meal service running across multiple days. Serve five students each day, satisfy as many of their requests as possible, and protect the service's reputation while budgets tighten and requirements become harder.

Each customer meal is scored out of 100. A day contains five meals, so the daily score is out of 500.

## 2. Ingredient model

Each ingredient contains:
- `id`: unique string.
- `name`: display name.
- `servingLabel`: e.g. `100g`, `2 eggs`, or `1 bowl`.
- `calories`: kcal per game serving.
- `protein`: grams per game serving.
- `carbs`: grams per game serving.
- `fat`: grams per game serving.
- `cost`: rupees per game serving.
- `satiety`: game score from 1–10.
- `satisfaction`: game score from 1–10.
- `bloat`: game score from 0–10.

Values are illustrative game data, not medical or dietetic recommendations.

## 3. Quantity rules

- Quantity is a whole number from 0 to 5 servings per ingredient.
- 0 means the ingredient is not selected.
- Player can add, remove, or set a quantity.
- Totals are recalculated from quantity × per-serving values.
- Nutrition totals must not be independently editable.

## 4. Meal totals

For each ingredient:

`ingredient total = per-serving value × quantity`

Sum nutrition and cost across all selected ingredients.

For satiety, satisfaction, and bloat, use a weighted average by serving quantity:

`score = sum(item score × quantity) / total servings`

If the meal is empty, these three scores are 0. Keep full precision internally; display nutrition to one decimal place if useful.

## 5. Customer requirements

Each customer has:
- `budget`: base maximum spend in rupees.
- `targets`: base min/max ranges for calories, protein, carbs, and fat.
- `preferences.minSatiety`: desired minimum game score.
- `preferences.minSatisfaction`: desired minimum game score.
- `preferences.maxBloat`: maximum acceptable game score.
- `dialogue`: short request shown to the player.

The engine creates **effective customer requirements** for the current day from these base values and the day difficulty configuration. Customer definitions remain unchanged; do not overwrite base values.

## 6. Five starter customer challenges

These are Day 1 starting targets. Person 1 and Person 3 must test and tune them together against the actual pantry before calling the game balanced.

### Gym Bro — Cutting
- Budget: ₹100
- Calories: 400–550
- Protein: 30–40g
- Carbs: 20–40g
- Fat: 10–20g
- Minimum satiety: 6
- Minimum satisfaction: 5
- Maximum bloat: 5

### Broke Student
- Budget: ₹40
- Calories: 400–650
- Protein: 10–25g
- Carbs: 45–90g
- Fat: 5–25g
- Minimum satiety: 7
- Minimum satisfaction: 4
- Maximum bloat: 6

### Foodie
- Budget: ₹120
- Calories: 450–750
- Protein: 10–35g
- Carbs: 40–100g
- Fat: 10–35g
- Minimum satiety: 5
- Minimum satisfaction: 8
- Maximum bloat: 7

### Bulking Student
- Budget: ₹110
- Calories: 650–900
- Protein: 25–45g
- Carbs: 65–120g
- Fat: 15–35g
- Minimum satiety: 7
- Minimum satisfaction: 5
- Maximum bloat: 7

### Mixed Challenge
- Budget: ₹80
- Calories: 450–700
- Protein: 20–35g
- Carbs: 40–85g
- Fat: 10–25g
- Minimum satiety: 6
- Minimum satisfaction: 6
- Maximum bloat: 5

## 7. Day difficulty

Difficulty increases from one day to the next through two pressures:
1. **Budget pressure:** the effective customer budget decreases.
2. **Requirement pressure:** nutrition ranges become narrower and preference thresholds become stricter.

Use the following initial tuning values in `data.js`. Keep them configurable so the team can balance the game without rewriting formulas.

| Setting | Default |
|---|---:|
| Starting reputation | 50 |
| Maximum reputation | 100 |
| Minimum reputation | 0 |
| Maximum days | 7 |
| Budget reduction per day after Day 1 | 5% |
| Minimum budget multiplier | 65% |
| Target range width reduction per day after Day 1 | 4% |
| Preference strictness increase per day | 0.25 points |

### Effective budget

`budgetMultiplier = max(minBudgetMultiplier, 1 - (day - 1) × budgetReductionPerDay)`

`effectiveBudget = floor(baseBudget × budgetMultiplier)`

The displayed budget and the hard submission check must use `effectiveBudget`.

### Effective nutrition ranges

For each metric, preserve the original range midpoint and reduce its width:

`baseMidpoint = (baseMin + baseMax) / 2`

`baseHalfWidth = (baseMax - baseMin) / 2`

`effectiveHalfWidth = baseHalfWidth × max(minTargetWidthMultiplier, 1 - (day - 1) × targetWidthReductionPerDay)`

`effectiveMin = max(0, baseMidpoint - effectiveHalfWidth)`

`effectiveMax = baseMidpoint + effectiveHalfWidth`

Use a configurable `minTargetWidthMultiplier` of 0.60 so ranges never collapse.

### Effective preferences

- `effectiveMinSatiety = min(10, baseMinSatiety + (day - 1) × preferenceStrictnessPerDay)`
- `effectiveMinSatisfaction = min(10, baseMinSatisfaction + (day - 1) × preferenceStrictnessPerDay)`
- `effectiveMaxBloat = max(0, baseMaxBloat - (day - 1) × preferenceStrictnessPerDay)`

The engine returns these effective values to the UI. The UI does not calculate them.

## 8. Submission rules

A meal can be submitted only if:
- At least one ingredient has quantity greater than zero.
- Total cost is less than or equal to the current customer's effective budget.

A meal can be submitted even if it misses nutrition or preference targets. Those misses affect the score; they do not block submission.

## 9. Scoring rules

### Nutrition — 35 points

Split equally across calories, protein, carbs, and fat: **8.75 points each**.

- Inside the effective target range: full 8.75 points.
- Outside the range: score decreases linearly with distance from the nearest boundary.
- Suggested tolerances: calories 150, protein 15g, carbs 30g, fat 15g.

`metric score = max(0, 1 - distanceFromRange / tolerance) × 8.75`

### Budget — 25 points

For a valid meal:

`budget score = 25 × (0.6 + 0.4 × remainingBudget / effectiveBudget)`

This gives at least 15 points for a valid meal and rewards spending less. If effective budget is zero, handle safely; configured starter budgets should remain positive.

### Satiety — 15 points

`satiety score = 15 × clamp(meal.satiety / 10, 0, 1)`

### Satisfaction — 15 points

`satisfaction score = 15 × clamp(meal.satisfaction / 10, 0, 1)`

### Bloat — 10 points

Reward lower bloat relative to the current customer's effective maximum:

`bloat score = 10 × clamp((10 - meal.bloat) / (10 - effectiveMaxBloat), 0, 1)`

If `effectiveMaxBloat` is 10, award 10 points to avoid division by zero.

Round the final customer score to the nearest integer. Keep category values consistent with the final score.

## 10. Daily score and reputation

At the end of the fifth customer:
- `dailyScore` = sum of the five customer scores, from 0 to 500.
- `dailyAverage` = `dailyScore / 5`, from 0 to 100.
- Apply exactly one reputation change for that day.

Default reputation bands:

| Daily average | Reputation change |
|---|---:|
| 85–100 | +10 |
| 70–84.99 | +5 |
| 50–69.99 | 0 |
| 30–49.99 | -5 |
| 0–29.99 | -10 |

`newReputation = clamp(previousReputation + reputationChange, 0, 100)`

Reputation is persistent across days in the current run. It must not reset when a new day begins.

## 11. Run endings and progression

After applying the daily reputation change, evaluate endings in this order:
1. If reputation is 0 or lower, end the run with `status: "lost"`.
2. If reputation is 100 or higher, end the run with `status: "won"`.
3. If the current day is the configured maximum day, end the run with `status: "completed"` and show the final reputation and cumulative score.
4. Otherwise, increment the day, reset the five-customer day score/results, and begin the next day.

A day contains the same five customer archetypes in the same order. A new day resets only the current day's customer index, meal, and daily results. It does not reset reputation or cumulative score.

## 12. Customer feedback

After each submission, show:
- Score out of 100.
- Reaction based on score.
- One positive observation.
- One improvement hint.

Suggested reactions:
- 85–100: “W meal, bhai. Nutritionist material!”
- 70–84: “Not bad. You understood the assignment.”
- 50–69: “Decent attempt, but something is off.”
- 0–49: “Bhai, let's not serve that again.”

Feedback should identify the largest scoring weakness where possible.

## 13. MVP simplifications

- No ingredient inventory depletion.
- No pantry shopping or restocking.
- No time limit.
- No random customer generation.
- No actual health claims.
- No ingredient compatibility or recipe rules.
- No persistent save across browser sessions.

## 14. Balancing checklist for Person 3

For every customer and day band:
1. Confirm at least one meal can be built within the effective budget.
2. Confirm the challenge is not trivially solved by the same meal as every other customer.
3. Check that the score reacts sensibly to obvious improvements and mistakes.
4. Check that a player can submit a mediocre meal and still continue.
5. Check that later-day constraints are harder without becoming impossible too early.
6. If targets are impossible, adjust tuning values or customer targets with Person 1's agreement.

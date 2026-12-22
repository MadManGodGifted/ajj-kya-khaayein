# Game Mechanics

## 1. Objective and scoring

Serve five hostel students by building meals that match their requests while staying within budget.

| Category | Maximum points |
|---|---:|
| Nutritional accuracy | 35 |
| Budget management | 25 |
| Satiety | 15 |
| Satisfaction | 15 |
| Bloat management | 10 |
| **Total per customer** | **100** |

Maximum run score: **500 points**.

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
- `budget`: maximum spend in rupees.
- `targets`: min/max ranges for calories, protein, carbs, and fat.
- `preferences.minSatiety`: desired minimum game score.
- `preferences.minSatisfaction`: desired minimum game score.
- `preferences.maxBloat`: maximum acceptable game score.
- `dialogue`: short request shown to the player.

Person 3 owns customer definitions and is responsible for checking that each challenge is feasible with the pantry defined by Person 1.

## 6. Five starter customer challenges

These are starting targets. Person 1 and Person 3 must test and tune them together against the actual pantry before calling the game balanced.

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

## 7. Submission rules

A meal can be submitted only if:
- At least one ingredient has quantity greater than zero.
- Total cost is less than or equal to the customer's budget.

A meal can be submitted even if it misses nutrition or preference targets. Those misses affect the score; they do not block submission.

## 8. Scoring rules

### Nutrition — 35 points

Split equally across calories, protein, carbs, and fat: **8.75 points each**.

- Inside the target range: full 8.75 points.
- Outside the range: score decreases linearly with distance from the nearest boundary.
- Suggested tolerances: calories 150, protein 15g, carbs 30g, fat 15g.

`metric score = max(0, 1 - distanceFromRange / tolerance) × 8.75`

### Budget — 25 points

For a valid meal:

`budget score = 25 × (0.6 + 0.4 × remainingBudget / budget)`

This gives at least 15 points for a valid meal and rewards spending less. If budget is zero, handle safely; starter customers should have positive budgets.

### Satiety — 15 points

`satiety score = 15 × clamp(meal.satiety / 10, 0, 1)`

### Satisfaction — 15 points

`satisfaction score = 15 × clamp(meal.satisfaction / 10, 0, 1)`

### Bloat — 10 points

Reward lower bloat relative to the customer's maximum:

`bloat score = 10 × clamp((10 - meal.bloat) / (10 - maxBloat), 0, 1)`

If `maxBloat` is 10, award 10 points to avoid division by zero.

Round the final customer score to the nearest integer. Keep category values consistent with the final score.

## 9. Customer feedback

After submission, show:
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

## 10. Run progression

- Customers appear in the fixed order in `customers.js`.
- One meal is submitted per customer.
- Continue advances after the result screen.
- After customer five, show total score out of 500 and a performance title.
- Restart clears all meal selections and run results.

## 11. MVP simplifications

- No ingredient inventory depletion.
- No pantry shopping or restocking.
- No time limit.
- No random customer generation.
- No actual health claims.
- No ingredient compatibility or recipe rules.

## 12. Balancing checklist for Person 3

For every customer:
1. Confirm at least one meal can be built within budget.
2. Confirm the challenge is not trivially solved by the same meal as every other customer.
3. Check whether the score reacts sensibly to obvious improvements and mistakes.
4. Check that a player can submit a mediocre meal and still continue.
5. If targets are impossible, adjust customer targets or pantry values with Person 1's agreement.

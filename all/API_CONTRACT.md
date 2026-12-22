# API Contract

This document defines the interface between the game engine and frontend. All three people and their AI agents must follow it. **This file is the source of truth for shared function names and data shapes.**

## 1. Technical assumptions

- Use vanilla JavaScript and regular script tags for the MVP.
- Load scripts in this order: `data.js`, `customers.js`, `scoring.js`, `game.js`, `ui.js`, `main.js`.
- Use one shared global namespace or clearly named `window` exports. Do not mix module and non-module approaches.
- Engine owns state, calculations, validation, day difficulty, reputation, progression, and scoring.
- Frontend owns DOM rendering, input handling, visual feedback, and screen navigation.
- Customer base content is defined separately in `customers.js`.
- The frontend must never independently calculate nutrition, cost, effective budgets, effective targets, scores, daily average, or reputation changes.

## 2. Ownership boundaries

| File | Owner | Responsibility |
|---|---|---|
| `data.js` | Person 1 | Pantry ingredient data and game constants, including day/reputation tuning |
| `scoring.js` | Person 1 | Customer scoring, daily reputation calculation, and feedback |
| `game.js` | Person 1 | Game state, totals, validation, effective day requirements, progression, public API |
| `customers.js` | Person 3 | Five base customer definitions, targets, dialogue |
| `index.html` | Person 2 | Page structure and screen containers |
| `style.css` | Person 2 | Pixel-art visual styling and responsive layout |
| `ui.js` | Person 2 | DOM rendering functions |
| `main.js` | Person 2 | Event listeners and UI-to-engine wiring |
| `README.md` | Person 3 | Run instructions |
| `QA_CHECKLIST.md` | Person 3 | Test cases and test results |

If a file must be changed by someone other than its owner, coordinate first and get the owner's approval.

## 3. Data structures

### Ingredient

```js
{
  id: "paneer",
  name: "Paneer",
  servingLabel: "100g",
  calories: 265,
  protein: 18,
  carbs: 4,
  fat: 20,
  cost: 40,
  satiety: 6,
  satisfaction: 9,
  bloat: 5
}
```

### Base customer

```js
{
  id: "gym_bro",
  name: "Rahul",
  archetype: "Cutting",
  dialogue: "Bhai, protein high rakhna. Cutting chal rahi hai.",
  budget: 100,
  targets: {
    calories: { min: 400, max: 550 },
    protein: { min: 30, max: 40 },
    carbs: { min: 20, max: 40 },
    fat: { min: 10, max: 20 }
  },
  preferences: {
    minSatiety: 6,
    minSatisfaction: 5,
    maxBloat: 5
  }
}
```

### Effective customer

`getCurrentCustomer()` returns a day-adjusted customer object. It preserves the base identity/dialogue and exposes effective values for the current day:

```js
{
  id: "gym_bro",
  name: "Rahul",
  archetype: "Cutting",
  dialogue: "Bhai, protein high rakhna. Cutting chal rahi hai.",
  baseBudget: 100,
  budget: 95,
  baseTargets: { /* original ranges */ },
  targets: { /* effective day-adjusted ranges */ },
  basePreferences: { /* original preferences */ },
  preferences: { /* effective preferences */ },
  day: 2
}
```

The UI displays `budget`, `targets`, and `preferences` from this returned object. It must not recalculate them.

### Game state

```js
{
  status: "playing",
  // "playing" | "results" | "daySummary" | "won" | "lost" | "completed"
  day: 1,
  maxDays: 7,
  reputation: 50,
  customerIndex: 0,
  currentCustomer: null,
  meal: {
    // ingredientId: quantity
    paneer: 1,
    cucumber: 0
  },
  mealSummary: {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    cost: 0,
    satiety: 0,
    satisfaction: 0,
    bloat: 0,
    servings: 0
  },
  customerResults: [],
  dailyScore: 0,
  dailyAverage: 0,
  reputationChange: 0,
  previousReputation: 50,
  cumulativeScore: 0,
  dayHistory: []
}
```

`meal` stores selected ingredient quantities. `mealSummary` is derived by the engine after every meal edit. `customerResults` contains results for the current day. `dayHistory` contains completed daily summaries.

## 4. Public game-engine API

Expose these exact function names through the agreed global namespace.

### `startGame()`
Resets the entire run, sets day to 1 and reputation to the configured starting value, loads customer zero, clears selections and history, and returns the state.

### `getGameState()`
Returns a safe copy of the current state. The UI must not mutate internal state.

### `getCurrentCustomer()`
Returns the active day-adjusted customer or `null` when no customer is active.

### `getPantry()`
Returns the pantry ingredient list.

### `getDayConfig()`
Returns the current day number, max days, effective difficulty values, and reputation tuning values needed for display. The UI must not calculate these values.

### `addIngredient(ingredientId, quantity = 1)`
Adds a positive integer quantity. Per-ingredient maximum is 5. Reject unknown IDs and invalid quantities. Recalculate summary.

### `removeIngredient(ingredientId, quantity = 1)`
Removes a positive integer quantity. Quantity cannot go below zero. Delete zero-quantity entries. Recalculate summary.

### `setIngredientQuantity(ingredientId, quantity)`
Sets quantity to an integer from 0 to 5. Reject unknown IDs and invalid values. Recalculate summary.

### `getMealSummary()`
Returns derived totals for calories, protein, carbs, fat, cost, satiety, satisfaction, bloat, and servings.

### `submitMeal()`
Rejects an empty or over-effective-budget meal. Otherwise calculates score using the effective current customer, stores result, updates current-day score and cumulative score, changes status to `"results"`, and returns:

```js
{
  success: true,
  score: 87,
  breakdown: {
    nutrition: 32,
    budget: 24,
    satiety: 13,
    satisfaction: 10,
    bloat: 8
  },
  summary: { /* meal summary */ },
  feedback: {
    reaction: "W meal, bhai!",
    positive: "Good protein for the budget.",
    improvement: "Could improve satisfaction."
  },
  customer: { /* effective current customer */ }
}
```

Failure:

```js
{
  success: false,
  error: "Meal exceeds the customer's effective budget."
}
```

A failed submission must not advance the customer or change any score.

### `nextCustomer()`
Only works after a successful submission/result state. Advances to the next customer and clears meal selections. After the fifth customer, calculates the daily summary and reputation change, then changes status to `"daySummary"` or directly to a terminal status if an ending condition is met.

### `getDailySummary()`
Returns the current/completed day's `day`, `dailyScore`, `dailyAverage`, `previousReputation`, `reputationChange`, `reputation`, and five `customerResults`.

### `startNextDay()`
Only works from `"daySummary"` when the run is not terminal. Increments the day, resets the customer index and current-day results/score, preserves reputation and cumulative score, loads the first customer, and returns the state.

### `getFinalResults()`
Returns run status, current day, reputation, cumulative score, day history, and a performance title.

### `restartGame()`
Same behaviour as `startGame()`.

## 5. Return and error conventions

For successful meal-edit calls, return the updated state or a consistent success object containing it. For invalid actions, return:

```js
{ success: false, error: "Clear explanation of the issue." }
```

The engine owner must tell the frontend owner the exact success return shape for each public function before UI wiring begins. Do not silently change the shape later.

Handle safely:
- Unknown ingredient IDs.
- Non-integer, negative, or excessive quantities.
- Empty meal submission.
- Over-effective-budget submission.
- Calling `nextCustomer()` before a result.
- Calling `startNextDay()` outside day summary.
- Editing after a run is complete.
- Double submission.
- Calling next-day progression after a terminal ending.

## 6. Frontend functions

Person 2 implements:
- `renderGame(state)`
- `renderCustomer(customer)`
- `renderDayStatus(dayConfig, state)`
- `renderPantry(ingredients, state)`
- `renderMeal(state)`
- `renderMealSummary(summary, customer)`
- `renderResult(result)`
- `renderDailySummary(summary)`
- `renderFinalResults(results)`
- `showScreen(screenName)`

`main.js` wires user actions to the engine API and calls render functions using fresh state.

## 7. Integration rules

- Person 1 owns engine implementation.
- Person 2 owns frontend implementation.
- Person 3 owns customer content and coordinates integration/testing.
- Do not put scoring formulas in `ui.js`.
- Do not put DOM manipulation in `game.js`.
- Do not mutate game state directly from frontend code.
- Do not duplicate customer definitions in the frontend.
- `customers.js` and `data.js` must expose the structures described above.
- If the contract changes, all three agree and update this document before changing code.

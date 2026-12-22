# API Contract

This document defines the interface between the game engine and frontend. All three people and their AI agents must follow it.

## 1. Technical assumptions

- Use vanilla JavaScript and regular script tags for the MVP.
- Load scripts in this order: `data.js`, `customers.js`, `scoring.js`, `game.js`, `ui.js`, `main.js`.
- Use one shared global namespace or clearly named `window` exports. Do not mix module and non-module approaches.
- Engine owns state, calculations, validation, progression, and scoring.
- Frontend owns DOM rendering, input handling, visual feedback, and screen navigation.
- Customer content is defined separately in `customers.js`.
- The frontend must never independently calculate nutrition, cost, or scores.

## 2. Ownership boundaries

| File | Owner | Responsibility |
|---|---|---|
| `data.js` | Person 1 | Pantry ingredient data and constants |
| `scoring.js` | Person 1 | Scoring formulas and feedback result |
| `game.js` | Person 1 | Game state, totals, validation, progression, public API |
| `customers.js` | Person 3 | Five customer definitions, targets, dialogue |
| `index.html` | Person 2 | Page structure and screen containers |
| `style.css` | Person 2 | Visual styling and responsive layout |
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

### Customer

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

### Game state

```js
{
  status: "playing", // "playing" | "results" | "complete"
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
  totalScore: 0
}
```

`meal` stores selected ingredient quantities. `mealSummary` is derived by the engine after every meal edit.

## 4. Public game-engine API

Expose these exact function names through the agreed global namespace.

### `startGame()`
Resets the run, loads customer zero, clears selections/results, and returns the state.

### `getGameState()`
Returns a safe copy of the current state. The UI must not mutate internal state.

### `getCurrentCustomer()`
Returns the active customer or `null` when complete.

### `getPantry()`
Returns the pantry ingredient list.

### `addIngredient(ingredientId, quantity = 1)`
Adds a positive integer quantity. Per-ingredient maximum is 5. Reject unknown IDs and invalid quantities. Recalculate summary.

### `removeIngredient(ingredientId, quantity = 1)`
Removes a positive integer quantity. Quantity cannot go below zero. Delete zero-quantity entries. Recalculate summary.

### `setIngredientQuantity(ingredientId, quantity)`
Sets quantity to an integer from 0 to 5. Reject unknown IDs and invalid values. Recalculate summary.

### `getMealSummary()`
Returns derived totals for calories, protein, carbs, fat, cost, satiety, satisfaction, bloat, and servings.

### `submitMeal()`
Rejects an empty or over-budget meal. Otherwise calculates score, stores result, updates total score, changes status to `"results"`, and returns:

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
  }
}
```

Failure:

```js
{
  success: false,
  error: "Meal exceeds the customer's budget."
}
```

A failed submission must not advance the customer or change the run score.

### `nextCustomer()`
Only works after a successful submission/result state. Advances to the next customer and clears meal selections. After the last customer, changes status to `"complete"`.

### `getFinalResults()`
Returns `totalScore`, `maxScore` (500), `customerResults`, and `title`.

### `restartGame()`
Same behaviour as `startGame()`.

## 5. Return and error conventions

For successful meal-edit calls, return the updated state or a consistent success object containing it. For invalid actions, return:

```js
{ success: false, error: "Clear explanation of the issue." }
```

The engine owner must tell the frontend owner which exact success return shape is implemented before UI wiring begins. Do not silently change the shape later.

Handle safely:
- Unknown ingredient IDs.
- Non-integer, negative, or excessive quantities.
- Empty meal submission.
- Over-budget submission.
- Calling `nextCustomer()` before a result.
- Editing after the run is complete.
- Double submission.

## 6. Frontend functions

Person 2 implements:
- `renderGame(state)`
- `renderCustomer(customer)`
- `renderPantry(ingredients, state)`
- `renderMeal(state)`
- `renderMealSummary(summary, customer)`
- `renderResult(result)`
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

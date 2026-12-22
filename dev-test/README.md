# Developer Engine Testing Harness (`dev-test/`)

A lightweight, **developer-only** harness for Person 1 to manually and automatically exercise the **Aaj Kya Khaayein?** game engine without touching Person 2's UI or Person 3's `customers.js`.

## How to run

Open `dev-test/engine-harness.html` directly in a browser, or serve the repository root over HTTP:

```bash
npx serve .
# then open http://localhost:3000/dev-test/engine-harness.html
```

(Or with Python: `python -m http.server 8000` → `http://localhost:8000/dev-test/engine-harness.html`.)

## Script load order

`engine-harness.html` loads scripts in the exact order defined in `all/API_CONTRACT.md`:

1. `../data.js`
2. `../customers.js` *(real file owned by Person 3, once present)*
3. `./mock-customers.js` *(dev-only fallback; exports `window.MOCK_CUSTOMERS`)*
4. `../scoring.js`
5. `../game.js`
6. `./engine-harness.js`

## Real vs. mock customer data

- If `../customers.js` exists and defines `window.CUSTOMERS`, the harness automatically uses it and shows a green banner.
- If `../customers.js` is missing, the harness binds `window.CUSTOMERS = window.MOCK_CUSTOMERS` from `dev-test/mock-customers.js` (values from `all/GAME_MECHANICS.md` §6) and shows a yellow banner.
- `mock-customers.js` **never** overwrites a real `window.CUSTOMERS`.

## What it tests

- **Lifecycle:** `startGame()`, `restartGame()`, `startNextDay()`
- **Meal editing:** `addIngredient()`, `removeIngredient()`, `setIngredientQuantity()` across all 12 pantry items
- **Live readouts:** `getGameState()`, `getDayConfig()`, `getCurrentCustomer()`, `getMealSummary()`, `getDailySummary()`, `getFinalResults()`
- **Scoring & progression:** `submitMeal()` (score, 5-category breakdown, reaction/positive/improvement feedback) and `nextCustomer()` (customer flow, daily summary, reputation bands)
- **Quick dev runners (using public API only):**
  - *Auto-Play Day (Balanced)* — serves remaining customers for the current day using preset dev meals
  - *Auto-Play Day (Weak: 1× Cucumber)* — tests low-score feedback and negative reputation bands
  - *Simulate Full 7-Day Run (Balanced)* — steps through Days 1–7 to verify difficulty scaling and terminal endings
  - *Run Validation / Guard Tests* — verifies `{ success: false, error }` for unknown IDs, bad quantities, empty/over-budget/double submissions, and out-of-order calls

## API note for Person 2 & Person 3

There is no root `ENGINE_API.md` in this repo yet; the canonical interface document is [`all/API_CONTRACT.md`](../all/API_CONTRACT.md). All 15 public functions are exported both globally (`window.<fn>`) and on `GameEngine.<fn>`.

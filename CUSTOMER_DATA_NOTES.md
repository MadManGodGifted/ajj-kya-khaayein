# Customer Data & Balancing Notes

## Overview

`customers.js` defines the five `BaseCustomer` entries exposed on `window.CUSTOMERS` in the exact schema required by [game.js](game.js) and [API_CONTRACT.md](all/API_CONTRACT.md). All targets and budgets were balanced against `PANTRY_INGREDIENTS` in [data.js](data.js) and `GAME_CONFIG.difficulty` across Days 1–7.

## Customer Profiles & Balancing Decisions

| Order | `id` | `name` | `archetype` | Base Budget | Day 7 Budget (`0.70x`) | Key Design Focus |
|---|---|---|---|---:|---:|---|
| 1 | `gym_bro` | Rahul | High-Protein Cut | ₹85 | ₹59 | High protein (`32–48g`), controlled calories/carbs/fat, `maxBloat: 5` |
| 2 | `broke_student` | Aman | Budget Survival | ₹50 | ₹35 | Tightest budget, carb/satiety-friendly (`roti`, `dal`, `rice`, `oats`, `banana`) |
| 3 | `balanced_eater` | Priya | Balanced Meal | ₹80 | ₹56 | Moderate macros across the board, balanced `6/6/5` preferences |
| 4 | `picky_eater` | Rohan | Taste First | ₹105 | ₹73 | High satisfaction (`minSatisfaction: 7.5`), wider fat/budget room for `paneer`/`peanuts` |
| 5 | `light_eater` | Ananya | Light & Clean | ₹75 | ₹52 | Lower calories (`320–460`), controlled fat (`5–18g`), strict bloat (`maxBloat: 4`) |

### Key Tuning Rationale

1. **`broke_student` base budget set to ₹50 (Day 7: ₹35)**:
   At ₹40 (the illustrative starter value in `GAME_MECHANICS.md`), Day 7 drops to `₹28`, leaving very few multi-item combinations that hit both calories and macros. At ₹50, Day 7 (`₹35`) supports affordable combinations such as `roti` (2x, ₹24), `roti + oats` (₹26), `rice + dal` (₹30), and `roti + dal + banana` (₹35).
2. **Distinct optimal meals across all 5 customers**:
   Validation across 1,663 candidate combinations (1–4 servings) confirms all 5 customers have distinct optimal Day-1 solutions (`banana + soya_chunks + peanuts`, `roti x2`, `roti x2 + peanuts`, `roti + peanuts x2`, `roti + peanuts`), preventing a single universal meal from dominating.
3. **Day 7 solvability**:
   - Every customer has at least 2 candidate meals hitting all 4 macro targets simultaneously on Day 7 (`gym_bro`: 7, `broke_student`: 2, `balanced_eater`: 44, `picky_eater`: 88, `light_eater`: 33).
   - Best achievable Day 7 scores remain in the `82–87` range, preserving challenge without making +5/+10 reputation days unreachable.

## Assumptions & Known Engine Interactions

- **No dietary tags**: `PANTRY_INGREDIENTS` and `BaseCustomer` do not model vegetarian, dairy-free, or allergen tags. Customer `dialogue` avoids promising unsupported dietary restrictions.
- **`minSatiety` and `minSatisfaction` in `scoring.js`**: `game.js` scales `effectiveMinSatiety` and `effectiveMinSatisfaction` by `+0.25/day`, and `customers.js` provides meaningful values for UI display. However, `Scoring.scoreMeal()` in `scoring.js` currently scores satiety (`15 * clamp(satiety / 10, 0, 1)`) and satisfaction (`15 * clamp(satisfaction / 10, 0, 1)`) without comparing against those thresholds.
- **No engine files modified**: `data.js`, `scoring.js`, and `game.js` remain untouched.

## Validation

Run `node validate_customers.js` to verify:
- Exact count (`5`), required fields, types, and numerical ranges.
- Ingredient references against `PANTRY_INGREDIENTS`.
- Day 1–7 effective budget and macro target feasibility across 1,663 candidate meals.
- End-to-end 5-customer day loop through `GameEngine`.

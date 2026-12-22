# Aaj Kya Khaayein? — Project Specification

## 1. Product summary

**Aaj Kya Khaayein?** is a hostel-themed meal-planning puzzle game.

The player acts as a meal planner for hostel students. Each customer arrives with a budget, nutrition target ranges, and game preferences for fullness, taste, and bloat. The player builds a meal from a pantry and gets scored on how well it matches the request.

**Core fantasy:** make the best possible meal for each student without blowing their budget.

All nutrition and preference values are fictional game values for a puzzle. They are not medical or dietetic recommendations.

## 2. MVP objective

Deliver a complete browser game in which the player serves five customers in one run.

The player must be able to:
1. Start a run.
2. Read the current customer's request.
3. Browse the pantry.
4. Add, remove, and adjust ingredient quantities.
5. See nutrition, cost, satiety, satisfaction, and bloat update live.
6. Submit a meal within budget.
7. Receive a score and customer reaction.
8. Continue through all five customers.
9. See final results and restart.

## 3. Technology

- HTML, CSS, and vanilla JavaScript.
- Static browser app; no backend, database, authentication, or external API.
- Use regular script tags in this order for the MVP: `data.js`, `customers.js`, `scoring.js`, `game.js`, `ui.js`, `main.js`.
- Keep one consistent script-loading approach. Do not mix ES modules and global scripts.
- The game must run locally and be deployable as a static website.

## 4. Core game loop

`Start → Read request → Build meal → Review totals → Submit → View feedback → Continue → Final results`

There is one meal per customer and five fixed customers in a predictable order.

## 5. MVP content

### Customer challenges

1. **Gym Bro — Cutting:** prioritises protein and controlled calories/carbs/fat.
2. **Broke Student:** prioritises low cost and satiety.
3. **Foodie:** prioritises satisfaction.
4. **Bulking Student:** prioritises higher calories and protein.
5. **Mixed Challenge:** combines several constraints.

### Pantry

Use approximately 10–12 ingredients, for example:
- Cucumber
- Paneer
- Eggs
- Cooked rice
- Dal
- Curd
- Banana
- Soya chunks
- Roti
- Oats
- Milk
- Peanuts

Each ingredient has per-serving nutrition, cost, and game scores.

## 6. Out of scope

Do not build these unless the complete core game is already working:
- AI-generated meal plans.
- Medical-grade nutrition guidance.
- User accounts or cloud saves.
- Real-time market prices.
- Ingredient stock depletion or restocking.
- Multi-day tracking.
- Multiplayer.
- Complex cooking or recipe crafting.
- Backend services.

## 7. Design principles

- Every customer should create a different optimisation problem.
- There should not be one obvious best meal for everyone.
- Budget is a hard constraint: over-budget meals cannot be submitted.
- Nutrition targets are ranges, not exact numbers.
- Satiety and satisfaction are separate game scores.
- Bloat is a fictional game mechanic, not a medical measurement.
- Feedback should explain the biggest strength and weakness of a meal.

## 8. Definition of done

- All five customers can be served in sequence.
- Ingredient quantity changes update totals correctly.
- Empty and over-budget meals cannot be submitted.
- All five score categories work.
- Invalid quantities are handled safely.
- Restart clears the run.
- No blocking console errors.
- The deployed URL works on another device.

## 9. Three-person ownership

### Person 1 — Game engine and scoring

Owns:
- `data.js` — ingredient definitions and game constants.
- `scoring.js` — score calculations and feedback selection.
- `game.js` — state, meal calculations, validation, progression, public API.

Deliverable: a working engine that can be tested without the visual interface.

### Person 2 — Frontend and experience

Owns:
- `index.html`
- `style.css`
- `ui.js`
- `main.js`
- `assets/`

Responsibilities:
- Build the start, meal-building, customer-result, and final-result screens.
- Render data received from the engine.
- Wire buttons and controls to the public engine API.
- Make the interface responsive and readable.

Deliverable: a complete interface wired to the agreed API. Use temporary mock data only while waiting for the engine, then replace it with real API calls.

### Person 3 — Game content, QA, integration and deployment

Owns:
- `customers.js` — the five customer definitions and their dialogue/targets.
- `README.md` — setup and run instructions.
- `QA_CHECKLIST.md` — test cases and results.
- Deployment setup/configuration if needed.

Responsibilities:
- Balance customer targets against the ingredient pantry.
- Check that each customer has at least one reasonable under-budget solution.
- Review the game flow against the spec.
- Test edge cases and report reproducible bugs.
- Coordinate integration and resolve merge conflicts with the relevant owner.
- Deploy the finished static app and verify the public URL.

Deliverable: balanced customer content, tested integrated game, and working deployment.

### Shared responsibilities

- Everyone reads all files in `docs/`.
- Everyone reviews the API contract before coding.
- Everyone tests the integrated game, not just their own files.
- Person 3 coordinates integration; this does not mean Person 3 can silently rewrite another person's code.
- File owners approve changes to their files.

## 10. Working agreement

- `API_CONTRACT.md` is the source of truth for engine/frontend communication.
- Do not rename shared functions or state fields without agreement from all three people.
- Do not edit another person's owned files without coordinating first.
- Use separate feature branches and small commits.
- Merge the shared foundation first, then integrate early.
- Never leave integration until the final minutes.
- If a feature threatens the deadline, cut the feature, not the working core game.

# Aaj Kya Khaayein? — Project Specification

## 1. Product summary

**Aaj Kya Khaayein?** is a pixel-art, hostel-themed meal-planning survival game.

The player runs a chaotic hostel meal service. Students arrive with food requests, nutrition target ranges, and game preferences. The player builds each meal from a limited pantry while staying inside the available budget.

The game is played across multiple **days**. Each day becomes harder: customer requirements become more demanding while the effective budget becomes tighter. The player's daily performance changes their **reputation**. The run ends when reputation reaches a terminal threshold or the configured final day is completed.

**Core fantasy:** keep the hostel fed, make smart trade-offs, survive the tightening budget, and protect your reputation.

All nutrition and preference values are fictional game values for a puzzle. They are not medical or dietetic recommendations.

## 2. MVP objective

Deliver a complete browser game in which the player:
1. Starts a new run with an initial reputation value.
2. Serves the day's five hostel customers in the defined order.
3. Reads each customer's request and current-day constraints.
4. Builds meals from the pantry using ingredient quantities.
5. Sees cost and meal stats update live.
6. Submits each meal and receives a score and customer reaction.
7. Finishes the day and receives a daily performance score.
8. Gains or loses reputation based on that daily score.
9. Starts the next, harder day if the run has not ended.
10. Reaches a win, loss, or final-day result and can restart.

## 3. Technology

- HTML, CSS, and vanilla JavaScript.
- Static browser app; no backend, database, authentication, or external API.
- Use regular script tags in this exact MVP order: `data.js`, `customers.js`, `scoring.js`, `game.js`, `ui.js`, `main.js`.
- Keep one consistent script-loading approach. Do not mix ES modules and global scripts.
- Keep the game engine independent of the DOM.
- The game must run locally and be deployable as a static website.

## 4. Core game loop

`Start Run → Day Begins → Read Customer Request → Build Meal → Review Totals → Submit → Customer Result → Repeat for 5 Customers → Daily Summary → Reputation Update → Next Day / End Screen`

There are five fixed customer archetypes in a predictable order. They recur each day with day-adjusted constraints. Customer dialogue may vary by day, but the customer identity and base challenge remain recognisable.

## 5. Day and reputation system

- A new run starts at the configured initial reputation.
- Each day contains five customer meals.
- Each meal is scored out of 100 using the five categories in `GAME_MECHANICS.md`.
- Daily score is the sum of the five customer scores, out of 500. Daily average is `dailyScore / 5`, out of 100.
- At the end of the day, daily average determines the reputation change.
- Reputation is clamped between 0 and 100.
- If reputation reaches 0, the run ends in failure.
- If reputation reaches 100, the run ends in success.
- If neither threshold is reached, the player advances to the next day.
- A configurable maximum day count provides a final ending if neither reputation threshold is reached. See the default tuning values in `GAME_MECHANICS.md`.
- Day difficulty is derived by the engine from the day number. The frontend must display the effective budget and adjusted targets returned by the engine; it must not calculate difficulty itself.

## 6. MVP content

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

## 7. Out of scope

Do not build these unless the complete core game is already working:
- AI-generated meal plans.
- Medical-grade nutrition guidance.
- User accounts or cloud saves.
- Real-time market prices.
- Ingredient stock depletion or restocking.
- Multiplayer.
- Complex cooking or recipe crafting.
- Backend services.
- Random customer generation.

## 8. Design principles

- Pixel-art visual identity is mandatory across all screens and game assets.
- The game should feel like a hostel survival game, not a nutrition dashboard.
- Every customer should create a different optimisation problem.
- There should not be one obvious best meal for everyone.
- Budget is a hard constraint: over-budget meals cannot be submitted.
- Nutrition targets are ranges, not exact numbers.
- Satiety and satisfaction are separate game scores.
- Bloat is a fictional game mechanic, not a medical measurement.
- Day progression must be visible and understandable.
- Reputation is the long-term consequence of daily performance.
- Feedback should explain the biggest strength and weakness of a meal.

## 9. Definition of done

- All five customers can be served in order on each day.
- Ingredient quantity changes update totals correctly.
- Empty and over-budget meals cannot be submitted.
- All five score categories work.
- Daily score and reputation update correctly.
- Day difficulty increases according to the agreed configuration.
- Win, loss, and maximum-day endings work.
- Restart clears the complete run.
- No blocking console errors.
- The deployed URL works on another device.

## 10. Three-person ownership

### Person 1 — Game engine and scoring

Owns:
- `data.js` — ingredient definitions and game constants, including day/reputation tuning.
- `scoring.js` — meal score, daily score, reputation change, and feedback calculations.
- `game.js` — state, meal calculations, validation, day progression, public API.

Deliverable: a working engine that can be tested without the visual interface.

### Person 2 — Frontend and experience

Owns:
- `index.html`
- `style.css`
- `ui.js`
- `main.js`
- `assets/`

Responsibilities:
- Build the start, meal-building, customer-result, daily-summary, and ending screens.
- Render day number, reputation, effective budget, and adjusted customer targets from engine data.
- Wire buttons and controls to the public engine API.
- Maintain the pixel-art visual direction and responsive layout.

Deliverable: a complete interface wired to the agreed API.

### Person 3 — Game content, QA, integration and deployment

Owns:
- `customers.js` — five customer definitions and their dialogue/targets.
- `README.md` — setup and run instructions.
- `QA_CHECKLIST.md` — test cases and results.
- Deployment setup/configuration if needed.

Responsibilities:
- Balance customer targets against the ingredient pantry.
- Check that each customer has at least one reasonable solution on Day 1.
- Check that later-day difficulty remains challenging but not mathematically impossible.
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

## 11. Working agreement

- `API_CONTRACT.md` is the source of truth for engine/frontend communication.
- Do not rename shared functions or state fields without agreement from all three people.
- Do not edit another person's owned files without coordinating first.
- Use separate feature branches and small commits.
- Merge the shared foundation first, then integrate early.
- Never leave integration until the final minutes.
- If a feature threatens the deadline, cut decorative extras before cutting core gameplay.

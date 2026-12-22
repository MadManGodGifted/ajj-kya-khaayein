# Three-Person Team Workflow

## 1. Roles at a glance

| Person | Main role | Owns |
|---|---|---|
| Person 1 | Engine + scoring | `data.js`, `scoring.js`, `game.js` |
| Person 2 | Frontend | `index.html`, `style.css`, `ui.js`, `main.js`, `assets/` |
| Person 3 | Content + QA + deployment | `customers.js`, `README.md`, `QA_CHECKLIST.md`, deployment |

Person 3 coordinates integration but does not take over the other two people's files.

## 2. Before coding

One person creates the GitHub repository and adds the other two as collaborators.

All three:
1. Clone the same repository.
2. Pull the latest `main`.
3. Read every file in `docs/`.
4. Agree that `API_CONTRACT.md` is the interface.
5. Create separate branches from the same updated `main`.

Example branches:
- `feature/game-engine`
- `feature/frontend`
- `feature/content-qa`

Commands:

```bash
git clone <repo-url>
cd <repo-folder>
git switch main
git pull origin main
git switch -c feature/your-task
```

Each person uses their own branch. Do not all code directly on `main`.

## 3. AI agent context

Each person should give their AI agent:
- The full `docs/` folder.
- Their assigned role and file ownership.
- The API contract.
- A strict instruction not to edit files owned by the other people.

### Prompt for Person 1's agent

```text
You are implementing the game engine for Aaj Kya Khaayein?
Read all files in docs/, especially API_CONTRACT.md and GAME_MECHANICS.md.
You own only data.js, scoring.js, and game.js.
Implement the exact public API and data structures in API_CONTRACT.md.
Do not edit HTML, CSS, UI, main.js, or customers.js.
Do not invent new mechanics or rename shared functions/fields.
Keep the engine independent of the DOM.
Add clear validation and safe error returns.
Tell me the exact success return shape for each public function.
```

### Prompt for Person 2's agent

```text
You are implementing the frontend for Aaj Kya Khaayein?
Read all files in docs/, especially API_CONTRACT.md and UI_GUIDELINES.md.
You own only index.html, style.css, ui.js, main.js, and assets/.
Use the exact public engine API and state shape from API_CONTRACT.md.
Do not implement nutrition, budget, or scoring calculations in the frontend.
Do not edit data.js, customers.js, scoring.js, or game.js.
If the engine is not ready, use clearly marked temporary mock data and replace it with API calls during integration.
Build the core playable screens before decorative features.
```

### Prompt for Person 3's agent

```text
You are responsible for customer content, balancing, QA, integration support, and deployment for Aaj Kya Khaayein?
Read all files in docs/, especially PROJECT_SPEC.md, GAME_MECHANICS.md, and API_CONTRACT.md.
You own customers.js, README.md, and QA_CHECKLIST.md.
Create the five customer definitions exactly in the agreed schema.
Check that each customer has at least one reasonable under-budget meal using the pantry in data.js.
Coordinate target changes with Person 1; do not silently alter engine mechanics.
Do not edit Person 1's or Person 2's implementation files.
Prepare a practical manual QA checklist and deployment instructions.
```

## 4. Recommended work order

### Phase A — Shared foundation
All three agree on:
- File names and script loading order.
- Ingredient schema.
- Customer schema.
- Engine function names and return shapes.
- Screen flow.

Commit the docs to `main` first. Everyone pulls that commit before creating feature branches.

### Phase B — Parallel implementation
- Person 1 builds engine and scoring using temporary customer data if needed.
- Person 2 builds the screens and UI using temporary mock state if needed.
- Person 3 builds the real customer definitions, balances targets against pantry values, and writes the QA checklist/README.

Do not wait for every file to be perfect before sharing progress.

### Phase C — Early integration
As soon as the engine API and basic UI exist:
1. Person 1 pushes their branch and opens a pull request.
2. Person 2 pushes their branch and opens a pull request.
3. Person 3 reviews the shared contract, helps resolve conflicts, and integrates the branches.
4. Replace mock data with the real `customers.js`.
5. Test the complete customer flow.

Merge in this order where possible:
1. Shared docs/foundation on `main`.
2. Engine (`data.js`, `scoring.js`, `game.js`).
3. Customer content (`customers.js`).
4. Frontend (`index.html`, `style.css`, `ui.js`, `main.js`).

If dependencies require another order, coordinate rather than force-merging.

### Phase D — QA and deployment
Person 3 leads the checklist, but all three test:
- Start and restart.
- Add/remove/change quantity.
- Quantity limits.
- Live totals.
- Empty meal rejection.
- Over-budget rejection.
- Successful submission and score.
- Continue through all five customers.
- Final results.
- Mobile/laptop layout.
- No console errors.

Deploy only after the integrated game works locally. Verify the public URL on another device or browser.

## 5. Git rules

After making changes:

```bash
git status
git add <your-files>
git commit -m "Describe the change"
git push -u origin feature/your-task
```

Then open a pull request into `main`.

Before starting new work or merging:

```bash
git switch main
git pull origin main
```

To update your feature branch with the latest main:

```bash
git switch feature/your-task
git merge main
```

Resolve conflicts carefully. Do not use `git push --force` on shared branches. Do not delete another person's branch while they are still working.

## 6. Communication rules

- Say which files you are editing before starting.
- If you need another person's file changed, ask that owner.
- Share the API implementation/return shape as soon as it exists.
- Push small commits frequently.
- Tell the team immediately when a feature is blocked.
- If the deadline gets tight, cut animations and extras before cutting core gameplay.
- Keep one person responsible for final deployment and one shared checklist for final verification.

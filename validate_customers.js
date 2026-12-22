import { createRequire } from "module";

const require = createRequire(import.meta.url);
const path = require("path");
const assert = require("assert");
const { fileURLToPath } = require("url");
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load in the exact MVP script order defined in API_CONTRACT.md
require(path.resolve(__dirname, "data.js"));
require(path.resolve(__dirname, "customers.js"));
require(path.resolve(__dirname, "scoring.js"));
require(path.resolve(__dirname, "game.js"));

const config = globalThis.GAME_CONFIG;
const pantry = globalThis.PANTRY_INGREDIENTS;
const customers = globalThis.CUSTOMERS;
const Scoring = globalThis.Scoring;
const GameEngine = globalThis.GameEngine;

let errors = 0;
let warnings = 0;

function fail(msg) {
  errors += 1;
  console.error("FAIL:", msg);
}

function warn(msg) {
  warnings += 1;
  console.warn("WARN:", msg);
}

function pass(msg) {
  console.log("PASS:", msg);
}

// 1 & 2 & 3. Schema, types, count, and numerical ranges
function validateCustomersSchema() {
  if (!Array.isArray(customers)) {
    fail("window.CUSTOMERS must be an array.");
    return;
  }
  if (customers.length !== 5) {
    fail("Expected exactly 5 customers, found " + customers.length);
  } else {
    pass("Exactly 5 customers defined.");
  }

  const seenIds = new Set();
  const expectedMetrics = ["calories", "protein", "carbs", "fat"];
  const expectedPrefKeys = ["minSatiety", "minSatisfaction", "maxBloat"];

  for (const c of customers) {
    const label = c && c.id ? c.id : "(unknown)";
    for (const field of ["id", "name", "archetype", "dialogue"]) {
      if (typeof c[field] !== "string" || c[field].trim().length === 0) {
        fail(`${label}: '${field}' must be a non-empty string.`);
      }
    }
    if (seenIds.has(c.id)) {
      fail(`Duplicate customer id: ${c.id}`);
    }
    seenIds.add(c.id);

    if (typeof c.budget !== "number" || !Number.isFinite(c.budget) || c.budget <= 0) {
      fail(`${label}: 'budget' must be a positive finite number.`);
    }

    if (!c.targets || typeof c.targets !== "object") {
      fail(`${label}: 'targets' object is missing.`);
    } else {
      for (const m of expectedMetrics) {
        const r = c.targets[m];
        if (!r || typeof r.min !== "number" || typeof r.max !== "number") {
          fail(`${label}: targets.${m} must have numeric min and max.`);
        } else if (r.min < 0 || r.max <= r.min) {
          fail(`${label}: targets.${m} invalid range [${r.min}, ${r.max}].`);
        }
      }
    }

    if (!c.preferences || typeof c.preferences !== "object") {
      fail(`${label}: 'preferences' object is missing.`);
    } else {
      for (const p of expectedPrefKeys) {
        const val = c.preferences[p];
        if (typeof val !== "number" || !Number.isFinite(val) || val < 0 || val > 10) {
          fail(`${label}: preferences.${p} must be between 0 and 10 (got ${val}).`);
        }
      }
    }
  }
  pass("Schema, data types, and numerical ranges checked.");
}

// 4. Pantry reference check
const pantryIds = new Set(pantry.map((item) => item.id));
function validateMealReferences(meal) {
  for (const id of Object.keys(meal)) {
    if (!pantryIds.has(id)) {
      fail(`Meal references unknown ingredient ID: ${id}`);
      return false;
    }
  }
  return true;
}

// Generate reasonable candidate meals (1 to 4 servings total, max 2 per ingredient)
function generateCandidateMeals() {
  const candidates = [];
  const n = pantry.length;

  // 1-item (qty 1..2)
  for (let i = 0; i < n; i += 1) {
    for (let q = 1; q <= 2; q += 1) {
      candidates.push({ [pantry[i].id]: q });
    }
  }
  // 2-item combinations (qty 1..2 each, total <= 4)
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      for (let qi = 1; qi <= 2; qi += 1) {
        for (let qj = 1; qj <= 2; qj += 1) {
          if (qi + qj <= 4) {
            candidates.push({ [pantry[i].id]: qi, [pantry[j].id]: qj });
          }
        }
      }
    }
  }
  // 3-item combinations (qty 1 each, or one qty 2 + two qty 1)
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      for (let k = j + 1; k < n; k += 1) {
        candidates.push({ [pantry[i].id]: 1, [pantry[j].id]: 1, [pantry[k].id]: 1 });
        candidates.push({ [pantry[i].id]: 2, [pantry[j].id]: 1, [pantry[k].id]: 1 });
        candidates.push({ [pantry[i].id]: 1, [pantry[j].id]: 2, [pantry[k].id]: 1 });
        candidates.push({ [pantry[i].id]: 1, [pantry[j].id]: 1, [pantry[k].id]: 2 });
      }
    }
  }
  // 4-item combinations (qty 1 each)
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      for (let k = j + 1; k < n; k += 1) {
        for (let l = k + 1; l < n; l += 1) {
          candidates.push({
            [pantry[i].id]: 1,
            [pantry[j].id]: 1,
            [pantry[k].id]: 1,
            [pantry[l].id]: 1
          });
        }
      }
    }
  }
  return candidates;
}

function inRange(val, range) {
  return val >= range.min && val <= range.max;
}

// 5 & 6. Day 1-7 simulation & difficulty feasibility report
function simulateDays1To7() {
  const candidates = generateCandidateMeals().map((meal) => {
    validateMealReferences(meal);
    return {
      meal,
      summary: GameEngine.systems.calculateMealSummary(meal)
    };
  });

  console.log(`\nSimulated ${candidates.length} candidate meals across Days 1–${config.maxDays}:\n`);

  const topMealsDay1 = new Map();

  for (const baseCustomer of customers) {
    console.log(`--- ${baseCustomer.id} (${baseCustomer.name} - ${baseCustomer.archetype}) ---`);
    for (let day = 1; day <= config.maxDays; day += 1) {
      const eff = GameEngine.systems.buildEffectiveCustomer(baseCustomer, day, config);
      const validMeals = candidates.filter((c) => c.summary.cost <= eff.budget);

      if (validMeals.length === 0) {
        fail(`${baseCustomer.id} Day ${day}: NO under-budget meals exist (budget ₹${eff.budget}).`);
        continue;
      }

      let best = null;
      let macroHitCount = 0;

      for (const cand of validMeals) {
        const res = Scoring.scoreMeal(cand.summary, eff, config);
        const hitsAllMacros =
          inRange(cand.summary.calories, eff.targets.calories) &&
          inRange(cand.summary.protein, eff.targets.protein) &&
          inRange(cand.summary.carbs, eff.targets.carbs) &&
          inRange(cand.summary.fat, eff.targets.fat);
        if (hitsAllMacros) {
          macroHitCount += 1;
        }
        if (!best || res.score > best.res.score) {
          best = { cand, res, hitsAllMacros };
        }
      }

      if (day === 1) {
        topMealsDay1.set(baseCustomer.id, JSON.stringify(best.cand.meal));
      }

      if (day === 1 || day === 4 || day === 7) {
        console.log(
          `  Day ${day}: budget ₹${eff.budget} | valid=${validMeals.length} | allMacros=${macroHitCount} | bestScore=${best.res.score} (${JSON.stringify(best.cand.meal)}, cost ₹${best.cand.summary.cost})`
        );
      }

      if (best.res.score < 75) {
        warn(`${baseCustomer.id} Day ${day}: best achievable score is only ${best.res.score}/100.`);
      }
      if (macroHitCount === 0) {
        warn(`${baseCustomer.id} Day ${day}: 0 candidate meals hit all 4 macro ranges simultaneously.`);
      }
    }
  }

  // Check that customers don't all share the exact same optimal meal
  const uniqueTopMeals = new Set(topMealsDay1.values());
  if (uniqueTopMeals.size < 4) {
    warn(`Only ${uniqueTopMeals.size} distinct optimal Day-1 meals across 5 customers.`);
  } else {
    pass(`${uniqueTopMeals.size}/5 customers have distinct optimal Day-1 meals.`);
  }
}

// End-to-end engine smoke test using GameEngine public API
function testEngineIntegration() {
  const initialState = GameEngine.startGame();
  assert.strictEqual(initialState.status, "playing");
  assert.strictEqual(initialState.day, 1);
  assert.strictEqual(initialState.currentCustomer.id, "gym_bro");

  // Serve 1 full day (5 customers) with valid meals
  for (let i = 0; i < 5; i += 1) {
    const cust = GameEngine.getCurrentCustomer();
    assert.ok(cust, "Expected active customer at index " + i);
    const addRes = GameEngine.addIngredient("roti", 1);
    assert.strictEqual(addRes.success, true);
    const subRes = GameEngine.submitMeal();
    assert.strictEqual(subRes.success, true);
    assert.ok(subRes.score >= 0 && subRes.score <= 100);
    const nextRes = GameEngine.nextCustomer();
    assert.strictEqual(nextRes.success, true);
  }

  const summary = GameEngine.getDailySummary();
  assert.strictEqual(summary.customerResults.length, 5);
  pass("End-to-end GameEngine 5-customer day loop succeeded.");
}

validateCustomersSchema();
simulateDays1To7();
testEngineIntegration();

console.log(`\nValidation complete: ${errors} error(s), ${warnings} warning(s).`);
if (errors > 0) {
  process.exit(1);
}

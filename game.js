(function (globalScope) {
  "use strict";

  /**
   * @typedef {{ min: number, max: number }} Range
   * @typedef {{ calories: Range, protein: Range, carbs: Range, fat: Range }} NutritionTargets
   * @typedef {{ minSatiety: number, minSatisfaction: number, maxBloat: number }} CustomerPreferences
   *
   * @typedef {Object} BaseCustomer
   * @property {string} id
   * @property {string} name
   * @property {string} archetype
   * @property {string} dialogue
   * @property {number} budget
   * @property {NutritionTargets} targets
   * @property {CustomerPreferences} preferences
   *
   * @typedef {Object} EffectiveCustomer
   * @property {string} id
   * @property {string} name
   * @property {string} archetype
   * @property {string} dialogue
   * @property {number} baseBudget
   * @property {number} budget
   * @property {NutritionTargets} baseTargets
   * @property {NutritionTargets} targets
   * @property {CustomerPreferences} basePreferences
   * @property {CustomerPreferences} preferences
   * @property {number} day
   *
   * @typedef {Object} MealSummary
   * @property {number} calories
   * @property {number} protein
   * @property {number} carbs
   * @property {number} fat
   * @property {number} cost
   * @property {number} satiety
   * @property {number} satisfaction
   * @property {number} bloat
   * @property {number} servings
   *
   * @typedef {Object} CustomerResult
   * @property {number} score
   * @property {import('./scoring.js').ScoreBreakdown} breakdown
   * @property {MealSummary} summary
   * @property {import('./scoring.js').MealFeedback} feedback
   * @property {EffectiveCustomer} customer
   *
   * @typedef {Object} DailySummary
   * @property {number} day
   * @property {number} dailyScore
   * @property {number} dailyAverage
   * @property {number} previousReputation
   * @property {number} reputationChange
   * @property {number} reputation
   * @property {CustomerResult[]} customerResults
   *
   * @typedef {Object} GameState
   * @property {"playing"|"results"|"daySummary"|"won"|"lost"|"completed"} status
   * @property {number} day
   * @property {number} maxDays
   * @property {number} reputation
   * @property {number} customerIndex
   * @property {EffectiveCustomer|null} currentCustomer
   * @property {Object<string, number>} meal
   * @property {MealSummary} mealSummary
   * @property {CustomerResult[]} customerResults
   * @property {number} dailyScore
   * @property {number} dailyAverage
   * @property {number} reputationChange
   * @property {number} previousReputation
   * @property {number} cumulativeScore
   * @property {DailySummary[]} dayHistory
   *
   * @typedef {{ success: false, error: string }} ApiError
   */

  const TERMINAL_STATUSES = new Set(["won", "lost", "completed"]);

  let state = null;

  function deepClone(value) {
    if (value === null || typeof value !== "object") {
      return value;
    }
    if (Array.isArray(value)) {
      return value.map(deepClone);
    }
    const copy = {};
    for (const key of Object.keys(value)) {
      copy[key] = deepClone(value[key]);
    }
    return copy;
  }

  function getConfig() {
    if (!globalScope.GAME_CONFIG) {
      return null;
    }
    return globalScope.GAME_CONFIG;
  }

  function getIngredientsList() {
    if (!Array.isArray(globalScope.PANTRY_INGREDIENTS)) {
      return null;
    }
    return globalScope.PANTRY_INGREDIENTS;
  }

  function getBaseCustomers() {
    if (!Array.isArray(globalScope.CUSTOMERS)) {
      return null;
    }
    return globalScope.CUSTOMERS;
  }

  function getScoring() {
    if (!globalScope.Scoring) {
      return null;
    }
    return globalScope.Scoring;
  }

  function findIngredientById(ingredientId) {
    const pantry = getIngredientsList();
    if (!pantry || typeof ingredientId !== "string") {
      return null;
    }
    return pantry.find((item) => item.id === ingredientId) || null;
  }

  function createEmptySummary() {
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      cost: 0,
      satiety: 0,
      satisfaction: 0,
      bloat: 0,
      servings: 0
    };
  }

  function calculateDayDifficulty(day, config) {
    const diff = config.difficulty;
    const dayOffset = Math.max(0, day - 1);
    const budgetMultiplier = Math.max(
      diff.minBudgetMultiplier,
      1 - dayOffset * diff.budgetReductionPerDay
    );
    const targetWidthMultiplier = Math.max(
      diff.minTargetWidthMultiplier,
      1 - dayOffset * diff.targetWidthReductionPerDay
    );
    const preferenceStrictnessOffset = dayOffset * diff.preferenceStrictnessPerDay;

    return {
      budgetMultiplier,
      targetWidthMultiplier,
      preferenceStrictnessOffset
    };
  }

  function buildEffectiveCustomer(baseCustomer, day, config) {
    const diff = calculateDayDifficulty(day, config);
    const baseBudget = Number(baseCustomer.budget);
    const effectiveBudget = Math.floor(baseBudget * diff.budgetMultiplier);

    const effectiveTargets = {};
    for (const metric of ["calories", "protein", "carbs", "fat"]) {
      const range = baseCustomer.targets[metric];
      const baseMidpoint = (range.min + range.max) / 2;
      const baseHalfWidth = (range.max - range.min) / 2;
      const effectiveHalfWidth = baseHalfWidth * diff.targetWidthMultiplier;
      effectiveTargets[metric] = {
        min: Math.max(0, baseMidpoint - effectiveHalfWidth),
        max: baseMidpoint + effectiveHalfWidth
      };
    }

    const basePreferences = baseCustomer.preferences;
    const effectivePreferences = {
      minSatiety: Math.min(10, basePreferences.minSatiety + diff.preferenceStrictnessOffset),
      minSatisfaction: Math.min(10, basePreferences.minSatisfaction + diff.preferenceStrictnessOffset),
      maxBloat: Math.max(0, basePreferences.maxBloat - diff.preferenceStrictnessOffset)
    };

    return {
      id: baseCustomer.id,
      name: baseCustomer.name,
      archetype: baseCustomer.archetype,
      dialogue: baseCustomer.dialogue,
      baseBudget,
      budget: effectiveBudget,
      baseTargets: deepClone(baseCustomer.targets),
      targets: effectiveTargets,
      basePreferences: deepClone(basePreferences),
      preferences: effectivePreferences,
      day
    };
  }

  function calculateMealSummary(meal) {
    const summary = createEmptySummary();
    let weightedSatiety = 0;
    let weightedSatisfaction = 0;
    let weightedBloat = 0;

    for (const ingredientId of Object.keys(meal)) {
      const quantity = meal[ingredientId];
      if (!quantity || quantity <= 0) {
        continue;
      }
      const item = findIngredientById(ingredientId);
      if (!item) {
        continue;
      }
      summary.calories += item.calories * quantity;
      summary.protein += item.protein * quantity;
      summary.carbs += item.carbs * quantity;
      summary.fat += item.fat * quantity;
      summary.cost += item.cost * quantity;
      summary.servings += quantity;

      weightedSatiety += item.satiety * quantity;
      weightedSatisfaction += item.satisfaction * quantity;
      weightedBloat += item.bloat * quantity;
    }

    if (summary.servings > 0) {
      summary.satiety = weightedSatiety / summary.servings;
      summary.satisfaction = weightedSatisfaction / summary.servings;
      summary.bloat = weightedBloat / summary.servings;
    }

    return summary;
  }

  function errorResult(message) {
    return { success: false, error: message };
  }

  function ensureDependencies() {
    if (!getConfig()) {
      return "Game configuration (GAME_CONFIG) is not loaded.";
    }
    if (!getIngredientsList()) {
      return "Pantry data (PANTRY_INGREDIENTS) is not loaded.";
    }
    if (!getBaseCustomers() || getBaseCustomers().length === 0) {
      return "Customer definitions (CUSTOMERS) are not loaded.";
    }
    if (!getScoring()) {
      return "Scoring module (Scoring) is not loaded.";
    }
    return null;
  }

  function ensureInitialized() {
    if (!state) {
      return "Game has not been started. Call startGame() first.";
    }
    return null;
  }

  function isPositiveInteger(value) {
    return typeof value === "number" && Number.isInteger(value) && value > 0;
  }

  function isValidQuantityInteger(value, maxQuantity) {
    return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= maxQuantity;
  }

  function validateEditingAllowed() {
    const depError = ensureDependencies();
    if (depError) {
      return depError;
    }
    const initError = ensureInitialized();
    if (initError) {
      return initError;
    }
    if (TERMINAL_STATUSES.has(state.status)) {
      return "Cannot edit meal after the run has ended.";
    }
    if (state.status !== "playing") {
      return "Meal editing is only allowed while playing a customer order.";
    }
    return null;
  }

  function startGame() {
    const depError = ensureDependencies();
    if (depError) {
      return errorResult(depError);
    }

    const config = getConfig();
    const customers = getBaseCustomers();
    const firstCustomer = buildEffectiveCustomer(customers[0], 1, config);

    state = {
      status: "playing",
      day: 1,
      maxDays: config.maxDays,
      reputation: config.startingReputation,
      customerIndex: 0,
      currentCustomer: firstCustomer,
      meal: {},
      mealSummary: createEmptySummary(),
      customerResults: [],
      dailyScore: 0,
      dailyAverage: 0,
      reputationChange: 0,
      previousReputation: config.startingReputation,
      cumulativeScore: 0,
      dayHistory: []
    };

    return deepClone(state);
  }

  function restartGame() {
    return startGame();
  }

  function getGameState() {
    if (!state) {
      return null;
    }
    return deepClone(state);
  }

  function getCurrentCustomer() {
    if (!state || !state.currentCustomer) {
      return null;
    }
    return deepClone(state.currentCustomer);
  }

  function getPantry() {
    const pantry = getIngredientsList();
    if (!pantry) {
      return [];
    }
    return deepClone(pantry);
  }

  function getDayConfig() {
    const config = getConfig();
    if (!config) {
      return null;
    }
    const currentDay = state ? state.day : 1;
    const diff = calculateDayDifficulty(currentDay, config);
    const currentReputation = state ? state.reputation : config.startingReputation;

    return {
      day: currentDay,
      maxDays: config.maxDays,
      customersPerDay: config.customersPerDay,
      budgetMultiplier: diff.budgetMultiplier,
      targetWidthMultiplier: diff.targetWidthMultiplier,
      preferenceStrictnessOffset: diff.preferenceStrictnessOffset,
      difficulty: deepClone(config.difficulty),
      reputation: {
        current: currentReputation,
        start: config.startingReputation,
        min: config.minReputation,
        max: config.maxReputation,
        bands: deepClone(config.reputationBands)
      }
    };
  }

  function setIngredientQuantity(ingredientId, quantity) {
    const editError = validateEditingAllowed();
    if (editError) {
      return errorResult(editError);
    }

    const ingredient = findIngredientById(ingredientId);
    if (!ingredient) {
      return errorResult("Unknown ingredient ID: " + String(ingredientId));
    }

    const config = getConfig();
    const maxQty = config.maxQuantityPerIngredient;
    if (!isValidQuantityInteger(quantity, maxQty)) {
      return errorResult("Quantity must be an integer between 0 and " + maxQty + ".");
    }

    if (quantity === 0) {
      delete state.meal[ingredientId];
    } else {
      state.meal[ingredientId] = quantity;
    }

    state.mealSummary = calculateMealSummary(state.meal);
    return { success: true, state: deepClone(state) };
  }

  function addIngredient(ingredientId, quantity = 1) {
    const editError = validateEditingAllowed();
    if (editError) {
      return errorResult(editError);
    }

    const ingredient = findIngredientById(ingredientId);
    if (!ingredient) {
      return errorResult("Unknown ingredient ID: " + String(ingredientId));
    }

    if (!isPositiveInteger(quantity)) {
      return errorResult("Quantity to add must be a positive integer.");
    }

    const config = getConfig();
    const maxQty = config.maxQuantityPerIngredient;
    const currentQty = state.meal[ingredientId] || 0;
    const nextQty = currentQty + quantity;

    if (nextQty > maxQty) {
      return errorResult(
        "Cannot exceed maximum quantity of " + maxQty + " servings for " + ingredient.name + "."
      );
    }

    state.meal[ingredientId] = nextQty;
    state.mealSummary = calculateMealSummary(state.meal);
    return { success: true, state: deepClone(state) };
  }

  function removeIngredient(ingredientId, quantity = 1) {
    const editError = validateEditingAllowed();
    if (editError) {
      return errorResult(editError);
    }

    const ingredient = findIngredientById(ingredientId);
    if (!ingredient) {
      return errorResult("Unknown ingredient ID: " + String(ingredientId));
    }

    if (!isPositiveInteger(quantity)) {
      return errorResult("Quantity to remove must be a positive integer.");
    }

    const currentQty = state.meal[ingredientId] || 0;
    if (quantity > currentQty) {
      return errorResult(
        "Cannot remove " + quantity + " servings of " + ingredient.name + "; only " + currentQty + " selected."
      );
    }

    const nextQty = currentQty - quantity;
    if (nextQty === 0) {
      delete state.meal[ingredientId];
    } else {
      state.meal[ingredientId] = nextQty;
    }

    state.mealSummary = calculateMealSummary(state.meal);
    return { success: true, state: deepClone(state) };
  }

  function getMealSummary() {
    if (!state) {
      return createEmptySummary();
    }
    return deepClone(state.mealSummary);
  }

  function submitMeal() {
    const depError = ensureDependencies();
    if (depError) {
      return errorResult(depError);
    }
    const initError = ensureInitialized();
    if (initError) {
      return errorResult(initError);
    }
    if (TERMINAL_STATUSES.has(state.status)) {
      return errorResult("Cannot submit a meal after the run has ended.");
    }
    if (state.status !== "playing") {
      return errorResult("Cannot submit a meal right now; continue to the next step first.");
    }
    if (!state.currentCustomer) {
      return errorResult("No active customer to serve.");
    }

    const summary = calculateMealSummary(state.meal);
    if (summary.servings <= 0) {
      return errorResult("Cannot submit an empty meal. Add at least one ingredient.");
    }

    if (summary.cost > state.currentCustomer.budget) {
      return errorResult("Meal exceeds the customer's effective budget.");
    }

    const config = getConfig();
    const scoring = getScoring();
    const effectiveCustomer = deepClone(state.currentCustomer);
    const { score, breakdown, feedback } = scoring.scoreMeal(summary, effectiveCustomer, config);

    const resultRecord = {
      score,
      breakdown: deepClone(breakdown),
      summary: deepClone(summary),
      feedback: deepClone(feedback),
      customer: deepClone(effectiveCustomer)
    };

    state.mealSummary = deepClone(summary);
    state.customerResults.push(resultRecord);
    state.dailyScore = state.customerResults.reduce((sum, entry) => sum + entry.score, 0);
    state.cumulativeScore += score;
    state.status = "results";

    return {
      success: true,
      score,
      breakdown: deepClone(breakdown),
      summary: deepClone(summary),
      feedback: deepClone(feedback),
      customer: effectiveCustomer
    };
  }

  function nextCustomer() {
    const depError = ensureDependencies();
    if (depError) {
      return errorResult(depError);
    }
    const initError = ensureInitialized();
    if (initError) {
      return errorResult(initError);
    }
    if (TERMINAL_STATUSES.has(state.status)) {
      return errorResult("Cannot advance after the run has ended.");
    }
    if (state.status !== "results") {
      return errorResult("Cannot advance to the next customer before submitting a meal.");
    }

    const config = getConfig();
    const customers = getBaseCustomers();
    const scoring = getScoring();

    state.meal = {};
    state.mealSummary = createEmptySummary();

    const isLastCustomerOfDay = state.customerIndex >= customers.length - 1;
    if (!isLastCustomerOfDay) {
      state.customerIndex += 1;
      state.currentCustomer = buildEffectiveCustomer(
        customers[state.customerIndex],
        state.day,
        config
      );
      state.status = "playing";
      return { success: true, state: deepClone(state) };
    }

    const customerCount = customers.length;
    const dailyScore = state.customerResults.reduce((sum, entry) => sum + entry.score, 0);
    const dailyAverage = dailyScore / customerCount;
    const previousReputation = state.reputation;
    const reputationChange = scoring.calculateReputationChange(dailyAverage, config);
    const nextReputation = scoring.clamp(
      previousReputation + reputationChange,
      config.minReputation,
      config.maxReputation
    );

    state.dailyScore = dailyScore;
    state.dailyAverage = dailyAverage;
    state.previousReputation = previousReputation;
    state.reputationChange = reputationChange;
    state.reputation = nextReputation;
    state.currentCustomer = null;

    state.dayHistory.push({
      day: state.day,
      dailyScore,
      dailyAverage,
      previousReputation,
      reputationChange,
      reputation: nextReputation,
      customerResults: deepClone(state.customerResults)
    });

    if (nextReputation <= config.minReputation) {
      state.status = "lost";
    } else if (nextReputation >= config.maxReputation) {
      state.status = "won";
    } else if (state.day >= config.maxDays) {
      state.status = "completed";
    } else {
      state.status = "daySummary";
    }

    return { success: true, state: deepClone(state) };
  }

  function getDailySummary() {
    if (!state) {
      return null;
    }
    return {
      day: state.day,
      dailyScore: state.dailyScore,
      dailyAverage: state.dailyAverage,
      previousReputation: state.previousReputation,
      reputationChange: state.reputationChange,
      reputation: state.reputation,
      customerResults: deepClone(state.customerResults)
    };
  }

  function startNextDay() {
    const depError = ensureDependencies();
    if (depError) {
      return errorResult(depError);
    }
    const initError = ensureInitialized();
    if (initError) {
      return errorResult(initError);
    }
    if (TERMINAL_STATUSES.has(state.status)) {
      return errorResult("Cannot start a new day after the run has ended.");
    }
    if (state.status !== "daySummary") {
      return errorResult("Cannot start the next day outside the day summary screen.");
    }

    const config = getConfig();
    const customers = getBaseCustomers();

    state.day += 1;
    state.customerIndex = 0;
    state.customerResults = [];
    state.dailyScore = 0;
    state.dailyAverage = 0;
    state.reputationChange = 0;
    state.previousReputation = state.reputation;
    state.meal = {};
    state.mealSummary = createEmptySummary();
    state.currentCustomer = buildEffectiveCustomer(customers[0], state.day, config);
    state.status = "playing";

    return deepClone(state);
  }

  function getFinalResults() {
    if (!state) {
      return null;
    }
    const config = getConfig();
    const scoring = getScoring();
    const title = scoring
      ? scoring.getPerformanceTitle(state.status, state.reputation, config)
      : "Mess Manager";

    return {
      status: state.status,
      day: state.day,
      maxDays: state.maxDays,
      reputation: state.reputation,
      cumulativeScore: state.cumulativeScore,
      dayHistory: deepClone(state.dayHistory),
      performanceTitle: title
    };
  }

  const GameEngine = {
    startGame,
    getGameState,
    getCurrentCustomer,
    getPantry,
    getDayConfig,
    addIngredient,
    removeIngredient,
    setIngredientQuantity,
    getMealSummary,
    submitMeal,
    nextCustomer,
    getDailySummary,
    startNextDay,
    getFinalResults,
    restartGame
  };

  // Pure calculation helpers exposed for isolated unit testing only.
  // Frontend code should use the 15 public API functions above.
  GameEngine.systems = {
    calculateDayDifficulty,
    buildEffectiveCustomer,
    calculateMealSummary
  };

  globalScope.GameEngine = GameEngine;
  for (const name of Object.keys(GameEngine)) {
    if (name !== "systems") {
      globalScope[name] = GameEngine[name];
    }
  }
})(typeof window !== "undefined" ? window : globalThis);

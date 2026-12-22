(function (globalScope) {
  "use strict";

  /**
   * @typedef {Object} Ingredient
   * @property {string} id - Unique ingredient identifier.
   * @property {string} name - Display name.
   * @property {string} servingLabel - Portion description (e.g. "100g", "2 eggs").
   * @property {number} calories - kcal per serving.
   * @property {number} protein - grams per serving.
   * @property {number} carbs - grams per serving.
   * @property {number} fat - grams per serving.
   * @property {number} cost - rupees per serving.
   * @property {number} satiety - game score (1-10).
   * @property {number} satisfaction - game score (1-10).
   * @property {number} bloat - game score (0-10).
   */

  /**
   * @typedef {Object} GameConfig
   * @property {number} maxQuantityPerIngredient
   * @property {number} customersPerDay
   * @property {number} startingReputation
   * @property {number} maxReputation
   * @property {number} minReputation
   * @property {number} maxDays
   * @property {{ budgetReductionPerDay: number, minBudgetMultiplier: number, targetWidthReductionPerDay: number, minTargetWidthMultiplier: number, preferenceStrictnessPerDay: number }} difficulty
   * @property {Object} scoring
   * @property {Array<{ minAverage: number, change: number }>} reputationBands
   * @property {Array<{ status?: string, minReputation?: number, title: string }>} performanceTitles
   */

  /** @type {GameConfig} */
  const GAME_CONFIG = {
    maxQuantityPerIngredient: 5,
    customersPerDay: 5,
    startingReputation: 50,
    maxReputation: 100,
    minReputation: 0,
    maxDays: 7,
    difficulty: {
      budgetReductionPerDay: 0.05,
      minBudgetMultiplier: 0.65,
      targetWidthReductionPerDay: 0.04,
      minTargetWidthMultiplier: 0.6,
      preferenceStrictnessPerDay: 0.25
    },
    scoring: {
      maxCustomerScore: 100,
      maxDailyScore: 500,
      nutritionMax: 35,
      nutritionPerMetric: 8.75,
      budgetMax: 25,
      budgetBaseFactor: 0.6,
      budgetRemainingFactor: 0.4,
      satietyMax: 15,
      satisfactionMax: 15,
      bloatMax: 10,
      tolerances: {
        calories: 150,
        protein: 15,
        carbs: 30,
        fat: 15
      }
    },
    reputationBands: [
      { minAverage: 85, change: 10 },
      { minAverage: 70, change: 5 },
      { minAverage: 50, change: 0 },
      { minAverage: 30, change: -5 },
      { minAverage: 0, change: -10 }
    ],
    performanceTitles: [
      { status: "won", title: "Hostel Mess Legend" },
      { status: "lost", title: "Mess Shut Down" },
      { minReputation: 80, title: "Campus Favorite" },
      { minReputation: 60, title: "Reliable Mess Bhaiya" },
      { minReputation: 40, title: "Survival Specialist" },
      { minReputation: 0, title: "Barely Hanging On" }
    ]
  };

  const PANTRY_INGREDIENTS = [
    {
      id: "cucumber",
      name: "Cucumber",
      servingLabel: "1 bowl",
      calories: 25,
      protein: 1,
      carbs: 5,
      fat: 0.2,
      cost: 10,
      satiety: 4,
      satisfaction: 4,
      bloat: 1
    },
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
    },
    {
      id: "eggs",
      name: "Eggs",
      servingLabel: "2 eggs",
      calories: 155,
      protein: 13,
      carbs: 1,
      fat: 11,
      cost: 18,
      satiety: 7,
      satisfaction: 7,
      bloat: 2
    },
    {
      id: "rice",
      name: "Cooked Rice",
      servingLabel: "1 bowl",
      calories: 205,
      protein: 4,
      carbs: 45,
      fat: 0.5,
      cost: 15,
      satiety: 7,
      satisfaction: 7,
      bloat: 5
    },
    {
      id: "dal",
      name: "Dal",
      servingLabel: "1 bowl",
      calories: 180,
      protein: 10,
      carbs: 28,
      fat: 3,
      cost: 15,
      satiety: 8,
      satisfaction: 6,
      bloat: 6
    },
    {
      id: "curd",
      name: "Curd",
      servingLabel: "1 bowl",
      calories: 100,
      protein: 5,
      carbs: 7,
      fat: 5,
      cost: 15,
      satiety: 5,
      satisfaction: 7,
      bloat: 2
    },
    {
      id: "banana",
      name: "Banana",
      servingLabel: "1 banana",
      calories: 105,
      protein: 1.3,
      carbs: 27,
      fat: 0.4,
      cost: 8,
      satiety: 5,
      satisfaction: 7,
      bloat: 2
    },
    {
      id: "soya_chunks",
      name: "Soya Chunks",
      servingLabel: "50g dry",
      calories: 170,
      protein: 26,
      carbs: 16,
      fat: 0.5,
      cost: 15,
      satiety: 8,
      satisfaction: 5,
      bloat: 7
    },
    {
      id: "roti",
      name: "Roti",
      servingLabel: "2 rotis",
      calories: 210,
      protein: 6,
      carbs: 42,
      fat: 2,
      cost: 12,
      satiety: 8,
      satisfaction: 6,
      bloat: 4
    },
    {
      id: "oats",
      name: "Oats",
      servingLabel: "50g",
      calories: 190,
      protein: 6.5,
      carbs: 34,
      fat: 3.5,
      cost: 14,
      satiety: 9,
      satisfaction: 5,
      bloat: 3
    },
    {
      id: "milk",
      name: "Milk",
      servingLabel: "1 glass",
      calories: 150,
      protein: 8,
      carbs: 12,
      fat: 8,
      cost: 18,
      satiety: 6,
      satisfaction: 7,
      bloat: 4
    },
    {
      id: "peanuts",
      name: "Peanuts",
      servingLabel: "30g",
      calories: 170,
      protein: 8,
      carbs: 5,
      fat: 14,
      cost: 12,
      satiety: 7,
      satisfaction: 8,
      bloat: 4
    }
  ];

  globalScope.GAME_CONFIG = GAME_CONFIG;
  globalScope.PANTRY_INGREDIENTS = PANTRY_INGREDIENTS;
})(typeof window !== "undefined" ? window : globalThis);

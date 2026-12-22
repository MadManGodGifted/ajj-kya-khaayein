(function (globalScope) {
  "use strict";

  /**
   * Base customer definitions for Aaj Kya Khaayein?
   * Matches BaseCustomer schema in game.js and API_CONTRACT.md.
   *
   * @type {Array<import('./game.js').BaseCustomer>}
   */
  const CUSTOMERS = [
    {
      id: "gym_bro",
      name: "Rahul",
      archetype: "High-Protein Cut",
      dialogue: "Bhai, protein high rakhna. Cutting chal rahi hai, bloat kam chahiye.",
      budget: 85,
      targets: {
        calories: { min: 400, max: 580 },
        protein: { min: 32, max: 48 },
        carbs: { min: 20, max: 50 },
        fat: { min: 10, max: 24 }
      },
      preferences: {
        minSatiety: 6,
        minSatisfaction: 5,
        maxBloat: 5
      }
    },
    {
      id: "broke_student",
      name: "Aman",
      archetype: "Budget Survival",
      dialogue: "Month-end chal raha hai yaar, sasta aur pet bharne wala kuch de do.",
      budget: 50,
      targets: {
        calories: { min: 380, max: 600 },
        protein: { min: 12, max: 28 },
        carbs: { min: 55, max: 105 },
        fat: { min: 4, max: 20 }
      },
      preferences: {
        minSatiety: 7,
        minSatisfaction: 4,
        maxBloat: 6
      }
    },
    {
      id: "balanced_eater",
      name: "Priya",
      archetype: "Balanced Meal",
      dialogue: "Nothing extreme today, just a balanced hostel thali that keeps me going.",
      budget: 80,
      targets: {
        calories: { min: 450, max: 650 },
        protein: { min: 18, max: 32 },
        carbs: { min: 55, max: 90 },
        fat: { min: 10, max: 24 }
      },
      preferences: {
        minSatiety: 6,
        minSatisfaction: 6,
        maxBloat: 5
      }
    },
    {
      id: "picky_eater",
      name: "Rohan",
      archetype: "Taste First",
      dialogue: "Boring mess food mat dena bhai, taste solid hona chahiye!",
      budget: 105,
      targets: {
        calories: { min: 450, max: 680 },
        protein: { min: 20, max: 35 },
        carbs: { min: 35, max: 80 },
        fat: { min: 18, max: 35 }
      },
      preferences: {
        minSatiety: 5,
        minSatisfaction: 7.5,
        maxBloat: 6
      }
    },
    {
      id: "light_eater",
      name: "Ananya",
      archetype: "Light & Clean",
      dialogue: "Late class hai, kuch light aur easy-to-digest do — zyada oily mat rakhna.",
      budget: 75,
      targets: {
        calories: { min: 320, max: 460 },
        protein: { min: 12, max: 24 },
        carbs: { min: 35, max: 75 },
        fat: { min: 5, max: 18 }
      },
      preferences: {
        minSatiety: 5,
        minSatisfaction: 6,
        maxBloat: 4
      }
    }
  ];

  globalScope.CUSTOMERS = CUSTOMERS;
})(typeof window !== "undefined" ? window : globalThis);

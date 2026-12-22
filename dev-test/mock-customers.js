/*
 * TEMPORARY MOCK CUSTOMERS — FOR DEVELOPER ENGINE HARNESS ONLY.
 * Do NOT commit this as the real customers.js (owned by Person 3).
 * Source values: all/GAME_MECHANICS.md Section 6.
 *
 * This file intentionally exports window.MOCK_CUSTOMERS instead of
 * overwriting window.CUSTOMERS so real ../customers.js always wins.
 */
(function (globalScope) {
  "use strict";

  globalScope.MOCK_CUSTOMERS = [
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
      preferences: { minSatiety: 6, minSatisfaction: 5, maxBloat: 5 }
    },
    {
      id: "broke_student",
      name: "Aman",
      archetype: "Broke Student",
      dialogue: "Bhai, pocket money khatam hai. Pet bhar de saste mein.",
      budget: 40,
      targets: {
        calories: { min: 400, max: 650 },
        protein: { min: 10, max: 25 },
        carbs: { min: 45, max: 90 },
        fat: { min: 5, max: 25 }
      },
      preferences: { minSatiety: 7, minSatisfaction: 4, maxBloat: 6 }
    },
    {
      id: "foodie",
      name: "Priya",
      archetype: "Foodie",
      dialogue: "Boring mess food nahi chahiye, taste mast hona chahiye.",
      budget: 120,
      targets: {
        calories: { min: 450, max: 750 },
        protein: { min: 10, max: 35 },
        carbs: { min: 40, max: 100 },
        fat: { min: 10, max: 35 }
      },
      preferences: { minSatiety: 5, minSatisfaction: 8, maxBloat: 7 }
    },
    {
      id: "bulking_student",
      name: "Vikram",
      archetype: "Bulking Student",
      dialogue: "Mass gain chal raha hai, calories aur protein dono de.",
      budget: 110,
      targets: {
        calories: { min: 650, max: 900 },
        protein: { min: 25, max: 45 },
        carbs: { min: 65, max: 120 },
        fat: { min: 15, max: 35 }
      },
      preferences: { minSatiety: 7, minSatisfaction: 5, maxBloat: 7 }
    },
    {
      id: "mixed_challenge",
      name: "Sneha",
      archetype: "Mixed Challenge",
      dialogue: "Balanced rakho yaar — na heavy, na mehenga.",
      budget: 80,
      targets: {
        calories: { min: 450, max: 700 },
        protein: { min: 20, max: 35 },
        carbs: { min: 40, max: 85 },
        fat: { min: 10, max: 25 }
      },
      preferences: { minSatiety: 6, minSatisfaction: 6, maxBloat: 5 }
    }
  ];
})(typeof window !== "undefined" ? window : globalThis);

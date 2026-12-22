(function (globalScope) {
  "use strict";

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function getRangeDistance(value, range) {
    if (value < range.min) {
      return range.min - value;
    }
    if (value > range.max) {
      return value - range.max;
    }
    return 0;
  }

  function getNutritionMetricScore(value, range, tolerance, maxPoints) {
    const distance = getRangeDistance(value, range);
    if (distance === 0) {
      return maxPoints;
    }
    if (tolerance <= 0) {
      return 0;
    }
    return Math.max(0, 1 - distance / tolerance) * maxPoints;
  }

  function roundBreakdownToTotal(rawBreakdown, maxScore) {
    const keys = ["nutrition", "budget", "satiety", "satisfaction", "bloat"];
    const rawTotal = keys.reduce((sum, key) => sum + rawBreakdown[key], 0);
    const targetTotal = clamp(Math.round(rawTotal), 0, maxScore);

    const floored = {};
    const remainders = [];
    let flooredSum = 0;

    for (const key of keys) {
      const value = Math.max(0, rawBreakdown[key]);
      const base = Math.floor(value);
      floored[key] = base;
      flooredSum += base;
      remainders.push({ key, remainder: value - base });
    }

    let delta = targetTotal - flooredSum;
    if (delta > 0) {
      remainders.sort((a, b) => b.remainder - a.remainder);
      for (let i = 0; i < delta && i < remainders.length; i += 1) {
        floored[remainders[i].key] += 1;
      }
    } else if (delta < 0) {
      remainders.sort((a, b) => a.remainder - b.remainder);
      let idx = 0;
      while (delta < 0 && idx < remainders.length) {
        const key = remainders[idx].key;
        if (floored[key] > 0) {
          floored[key] -= 1;
          delta += 1;
        }
        idx += 1;
      }
    }

    return { total: targetTotal, breakdown: floored };
  }

  function getReaction(score) {
    if (score >= 85) {
      return "W meal, bhai. Nutritionist material!";
    }
    if (score >= 70) {
      return "Not bad. You understood the assignment.";
    }
    if (score >= 50) {
      return "Decent attempt, but something is off.";
    }
    return "Bhai, let's not serve that again.";
  }

  function buildPositiveFeedback(ratios, nutritionDetails, summary, customer) {
    const ordered = [
      { key: "nutrition", ratio: ratios.nutrition },
      { key: "budget", ratio: ratios.budget },
      { key: "satiety", ratio: ratios.satiety },
      { key: "satisfaction", ratio: ratios.satisfaction },
      { key: "bloat", ratio: ratios.bloat }
    ].sort((a, b) => b.ratio - a.ratio);

    const best = ordered[0].key;

    if (best === "nutrition") {
      const perfectMetrics = nutritionDetails
        .filter((item) => item.distance === 0)
        .map((item) => item.metric);
      if (perfectMetrics.length === 4) {
        return "All nutrition targets hit the sweet spot.";
      }
      if (perfectMetrics.length > 0) {
        return "Hit the target range on " + perfectMetrics.join(", ") + ".";
      }
      return "Nutrition numbers stayed reasonably close to target.";
    }

    if (best === "budget") {
      const remaining = Math.max(0, customer.budget - summary.cost);
      return "Smart spending with ₹" + remaining + " left in the budget.";
    }

    if (best === "satiety") {
      return "Solid fullness score — won't leave them hungry.";
    }

    if (best === "satisfaction") {
      return "Taste and satisfaction really landed well.";
    }

    return "Kept bloat comfortably low for this order.";
  }

  function buildImprovementFeedback(gaps, nutritionDetails) {
    const ordered = [
      { key: "nutrition", lost: gaps.nutrition },
      { key: "budget", lost: gaps.budget },
      { key: "satiety", lost: gaps.satiety },
      { key: "satisfaction", lost: gaps.satisfaction },
      { key: "bloat", lost: gaps.bloat }
    ].sort((a, b) => b.lost - a.lost);

    const worst = ordered[0];
    if (worst.lost <= 0.5) {
      return "Barely a flaw — keep juggling tighter days like this.";
    }

    if (worst.key === "nutrition") {
      const worstMetric = nutritionDetails
        .slice()
        .sort((a, b) => b.lostPoints - a.lostPoints)[0];
      if (worstMetric && worstMetric.lostPoints > 0) {
        const direction = worstMetric.value < worstMetric.range.min ? "too low" : "too high";
        return "Adjust " + worstMetric.metric + " — it was " + direction + " for the target range.";
      }
      return "Bring the meal closer to the customer's nutrition ranges.";
    }

    if (worst.key === "budget") {
      return "Leave more room in the budget for a stronger cost score.";
    }

    if (worst.key === "satiety") {
      return "Add more filling items to raise satiety.";
    }

    if (worst.key === "satisfaction") {
      return "Pick tastier options to boost satisfaction.";
    }

    return "Lower the bloat score with lighter ingredients.";
  }

  /**
   * @typedef {Object} ScoreBreakdown
   * @property {number} nutrition - 0..35 integer points
   * @property {number} budget - 0..25 integer points
   * @property {number} satiety - 0..15 integer points
   * @property {number} satisfaction - 0..15 integer points
   * @property {number} bloat - 0..10 integer points
   */

  /**
   * @typedef {Object} MealFeedback
   * @property {string} reaction
   * @property {string} positive
   * @property {string} improvement
   */

  /**
   * Pure customer meal scoring function.
   * @param {Object} summary - Derived MealSummary from game.js
   * @param {Object} customer - EffectiveCustomer for the current day
   * @param {Object} [config] - Optional GAME_CONFIG override for testing
   * @returns {{ score: number, breakdown: ScoreBreakdown, feedback: MealFeedback }}
   */
  function scoreMeal(summary, customer, config) {
    const cfg = config || globalScope.GAME_CONFIG;
    if (!cfg || !cfg.scoring) {
      throw new Error("Scoring configuration is missing.");
    }
    const sc = cfg.scoring;
    const tolerances = sc.tolerances;

    const metrics = ["calories", "protein", "carbs", "fat"];
    let nutritionRaw = 0;
    const nutritionDetails = metrics.map((metric) => {
      const value = Number(summary[metric] || 0);
      const range = customer.targets[metric];
      const tolerance = tolerances[metric];
      const distance = getRangeDistance(value, range);
      const points = getNutritionMetricScore(value, range, tolerance, sc.nutritionPerMetric);
      nutritionRaw += points;
      return {
        metric,
        value,
        range,
        distance,
        points,
        lostPoints: sc.nutritionPerMetric - points
      };
    });

    const effectiveBudget = Number(customer.budget);
    const cost = Number(summary.cost || 0);
    let budgetRaw = 0;
    if (effectiveBudget <= 0) {
      budgetRaw = cost <= 0 ? sc.budgetMax : 0;
    } else {
      const remainingBudget = effectiveBudget - cost;
      const budgetRatio = clamp(remainingBudget / effectiveBudget, 0, 1);
      budgetRaw = sc.budgetMax * (sc.budgetBaseFactor + sc.budgetRemainingFactor * budgetRatio);
    }

    const satietyRaw = sc.satietyMax * clamp(Number(summary.satiety || 0) / 10, 0, 1);
    const satisfactionRaw = sc.satisfactionMax * clamp(Number(summary.satisfaction || 0) / 10, 0, 1);

    const maxBloat = Number(customer.preferences.maxBloat);
    let bloatRaw = 0;
    if (maxBloat >= 10) {
      bloatRaw = sc.bloatMax;
    } else {
      bloatRaw = sc.bloatMax * clamp((10 - Number(summary.bloat || 0)) / (10 - maxBloat), 0, 1);
    }

    const rawBreakdown = {
      nutrition: nutritionRaw,
      budget: budgetRaw,
      satiety: satietyRaw,
      satisfaction: satisfactionRaw,
      bloat: bloatRaw
    };

    const { total: score, breakdown } = roundBreakdownToTotal(rawBreakdown, sc.maxCustomerScore);

    const ratios = {
      nutrition: nutritionRaw / sc.nutritionMax,
      budget: budgetRaw / sc.budgetMax,
      satiety: satietyRaw / sc.satietyMax,
      satisfaction: satisfactionRaw / sc.satisfactionMax,
      bloat: bloatRaw / sc.bloatMax
    };

    const gaps = {
      nutrition: sc.nutritionMax - nutritionRaw,
      budget: sc.budgetMax - budgetRaw,
      satiety: sc.satietyMax - satietyRaw,
      satisfaction: sc.satisfactionMax - satisfactionRaw,
      bloat: sc.bloatMax - bloatRaw
    };

    const feedback = {
      reaction: getReaction(score),
      positive: buildPositiveFeedback(ratios, nutritionDetails, summary, customer),
      improvement: buildImprovementFeedback(gaps, nutritionDetails)
    };

    return { score, breakdown, feedback };
  }

  function calculateReputationChange(dailyAverage, config) {
    const cfg = config || globalScope.GAME_CONFIG;
    if (!cfg || !Array.isArray(cfg.reputationBands)) {
      throw new Error("Reputation bands configuration is missing.");
    }
    const avg = Number(dailyAverage);
    const sorted = cfg.reputationBands.slice().sort((a, b) => b.minAverage - a.minAverage);
    for (const band of sorted) {
      if (avg >= band.minAverage) {
        return band.change;
      }
    }
    return sorted.length > 0 ? sorted[sorted.length - 1].change : 0;
  }

  function getPerformanceTitle(status, reputation, config) {
    const cfg = config || globalScope.GAME_CONFIG;
    if (!cfg || !Array.isArray(cfg.performanceTitles)) {
      return status === "won" ? "Hostel Mess Legend" : "Mess Manager";
    }
    for (const entry of cfg.performanceTitles) {
      if (entry.status && entry.status === status) {
        return entry.title;
      }
    }
    const repBands = cfg.performanceTitles
      .filter((entry) => typeof entry.minReputation === "number")
      .sort((a, b) => b.minReputation - a.minReputation);
    for (const entry of repBands) {
      if (reputation >= entry.minReputation) {
        return entry.title;
      }
    }
    return "Mess Manager";
  }

  const Scoring = {
    clamp,
    scoreMeal,
    calculateReputationChange,
    getPerformanceTitle
  };

  globalScope.Scoring = Scoring;
})(typeof window !== "undefined" ? window : globalThis);

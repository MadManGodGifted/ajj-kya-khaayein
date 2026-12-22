/*
 * Developer-only engine harness controller.
 * Uses ONLY the public GameEngine API (window.* / GameEngine.*).
 * Contains ZERO nutrition, budget, difficulty, scoring, or reputation calculations.
 */
(function () {
  "use strict";

  const logs = [];
  let lastSubmitResult = null;
  let usingMockCustomers = false;

  // Bind temporary mock dataset ONLY if Person 3's ../customers.js did not load window.CUSTOMERS.
  if (!Array.isArray(window.CUSTOMERS) || window.CUSTOMERS.length === 0) {
    if (Array.isArray(window.MOCK_CUSTOMERS) && window.MOCK_CUSTOMERS.length > 0) {
      window.CUSTOMERS = window.MOCK_CUSTOMERS;
      usingMockCustomers = true;
    }
  }

  function log(message, isError) {
    const stamp = new Date().toLocaleTimeString();
    logs.unshift((isError ? "[ERR] " : "[OK]  ") + stamp + " " + message);
    if (logs.length > 40) {
      logs.length = 40;
    }
    const lastEl = document.getElementById("last-action");
    lastEl.textContent = "Last action: " + message;
    lastEl.className = isError ? "log-err" : "log-ok";
    document.getElementById("log-output").textContent = logs.join("\n");
  }

  function fmt(n) {
    return typeof n === "number" ? Number(n.toFixed(2)) : String(n);
  }

  function isApiError(result) {
    return result && typeof result === "object" && result.success === false;
  }

  function renderBanner() {
    const el = document.getElementById("data-source-banner");
    if (usingMockCustomers) {
      el.className = "banner";
      el.textContent =
        "DATA SOURCE: Temporary dev-test/mock-customers.js (../customers.js not found). Real customers.js will automatically take precedence once Person 3 adds it.";
    } else if (Array.isArray(window.CUSTOMERS) && window.CUSTOMERS.length > 0) {
      el.className = "banner real";
      el.textContent =
        "DATA SOURCE: Real ../customers.js loaded (" + window.CUSTOMERS.length + " customers).";
    } else {
      el.className = "banner";
      el.textContent = "DATA SOURCE: Missing! Neither ../customers.js nor mock-customers.js loaded.";
    }
  }

  function renderState() {
    const state = GameEngine.getGameState();
    const dayCfg = GameEngine.getDayConfig();
    const el = document.getElementById("state-panel");

    if (!state) {
      el.innerHTML = "<p class='muted'>Not started. Click <strong>startGame()</strong>.</p>";
      document.getElementById("raw-state").textContent = "null";
      return;
    }

    const finalInfo =
      state.status === "won" || state.status === "lost" || state.status === "completed"
        ? GameEngine.getFinalResults()
        : null;

    el.innerHTML =
      "<table>" +
      "<tr><th>status</th><td><strong>" + state.status + "</strong></td></tr>" +
      "<tr><th>day</th><td>" + state.day + " / " + state.maxDays + "</td></tr>" +
      "<tr><th>reputation</th><td>" + state.reputation + " (prev: " + state.previousReputation + ", delta: " + (state.reputationChange >= 0 ? "+" : "") + state.reputationChange + ")</td></tr>" +
      "<tr><th>customerIndex</th><td>" + state.customerIndex + " (" + (state.customerIndex + 1) + "/5)</td></tr>" +
      "<tr><th>dailyScore / avg</th><td>" + state.dailyScore + " / 500 (avg: " + fmt(state.dailyAverage) + ")</td></tr>" +
      "<tr><th>cumulativeScore</th><td>" + state.cumulativeScore + "</td></tr>" +
      (dayCfg
        ? "<tr><th>difficulty</th><td>budget ×" + fmt(dayCfg.budgetMultiplier) + ", width ×" + fmt(dayCfg.targetWidthMultiplier) + ", strict +" + fmt(dayCfg.preferenceStrictnessOffset) + "</td></tr>"
        : "") +
      (finalInfo
        ? "<tr><th>performanceTitle</th><td><strong>" + finalInfo.performanceTitle + "</strong></td></tr>"
        : "") +
      "</table>";

    document.getElementById("raw-state").textContent = JSON.stringify(state, null, 2);
  }

  function renderCustomer() {
    const c = GameEngine.getCurrentCustomer();
    const el = document.getElementById("customer-panel");
    if (!c) {
      el.innerHTML = "<p class='muted'>No active customer (status is daySummary or terminal).</p>";
      return;
    }
    el.innerHTML =
      "<p style='margin:0 0 6px;'><strong>" + c.name + "</strong> (" + c.archetype + ", id: <code>" + c.id + "</code>, Day " + c.day + ")</p>" +
      "<p class='muted' style='margin:0 0 6px;'>\"" + c.dialogue + "\"</p>" +
      "<table>" +
      "<tr><th>Budget</th><td>₹" + c.budget + " <span class='muted'>(base ₹" + c.baseBudget + ")</span></td></tr>" +
      "<tr><th>Calories</th><td>" + fmt(c.targets.calories.min) + "–" + fmt(c.targets.calories.max) + " <span class='muted'>(base " + c.baseTargets.calories.min + "–" + c.baseTargets.calories.max + ")</span></td></tr>" +
      "<tr><th>Protein</th><td>" + fmt(c.targets.protein.min) + "–" + fmt(c.targets.protein.max) + "g</td></tr>" +
      "<tr><th>Carbs</th><td>" + fmt(c.targets.carbs.min) + "–" + fmt(c.targets.carbs.max) + "g</td></tr>" +
      "<tr><th>Fat</th><td>" + fmt(c.targets.fat.min) + "–" + fmt(c.targets.fat.max) + "g</td></tr>" +
      "<tr><th>Prefs</th><td>minSat " + fmt(c.preferences.minSatiety) + ", minTaste " + fmt(c.preferences.minSatisfaction) + ", maxBloat " + fmt(c.preferences.maxBloat) + "</td></tr>" +
      "</table>";
  }

  function renderSummary() {
    const s = GameEngine.getMealSummary();
    const el = document.getElementById("summary-panel");
    let html =
      "<table>" +
      "<tr><th>Servings</th><td>" + s.servings + "</td><th>Cost</th><td>₹" + s.cost + "</td></tr>" +
      "<tr><th>Calories</th><td>" + fmt(s.calories) + "</td><th>Protein</th><td>" + fmt(s.protein) + "g</td></tr>" +
      "<tr><th>Carbs</th><td>" + fmt(s.carbs) + "g</td><th>Fat</th><td>" + fmt(s.fat) + "g</td></tr>" +
      "<tr><th>Satiety</th><td>" + fmt(s.satiety) + "</td><th>Satisfaction</th><td>" + fmt(s.satisfaction) + "</td></tr>" +
      "<tr><th>Bloat</th><td colspan='3'>" + fmt(s.bloat) + "</td></tr>" +
      "</table>";

    if (lastSubmitResult) {
      const b = lastSubmitResult.breakdown;
      const f = lastSubmitResult.feedback;
      html +=
        "<div style='margin-top:8px;padding-top:6px;border-top:1px solid #ddd;'>" +
        "<strong>Last Score: " + lastSubmitResult.score + " / 100</strong><br/>" +
        "Breakdown: N=" + b.nutrition + ", B=" + b.budget + ", Sat=" + b.satiety + ", Tas=" + b.satisfaction + ", Bl=" + b.bloat + "<br/>" +
        "Reaction: \"" + f.reaction + "\"<br/>" +
        "<span class='log-ok'>+ " + f.positive + "</span><br/>" +
        "<span class='muted'>→ " + f.improvement + "</span>" +
        "</div>";
    }

    el.innerHTML = html;
  }

  function renderPantry() {
    const pantry = GameEngine.getPantry();
    const state = GameEngine.getGameState();
    const meal = state ? state.meal : {};
    const el = document.getElementById("pantry-panel");

    if (!pantry.length) {
      el.innerHTML = "<p class='muted'>Pantry is empty.</p>";
      return;
    }

    let html =
      "<table><thead><tr>" +
      "<th>Ingredient</th><th>Serving</th><th>Cost</th><th>Cal / P / C / F</th><th>Sat / Tas / Bl</th><th>Qty</th><th>Actions</th>" +
      "</tr></thead><tbody>";

    for (const item of pantry) {
      const qty = meal[item.id] || 0;
      html +=
        "<tr>" +
        "<td><strong>" + item.name + "</strong> <span class='muted'>(" + item.id + ")</span></td>" +
        "<td>" + item.servingLabel + "</td>" +
        "<td>₹" + item.cost + "</td>" +
        "<td>" + item.calories + " / " + item.protein + " / " + item.carbs + " / " + item.fat + "</td>" +
        "<td>" + item.satiety + " / " + item.satisfaction + " / " + item.bloat + "</td>" +
        "<td><strong>" + qty + "</strong></td>" +
        "<td>" +
        "<button data-op='add' data-id='" + item.id + "'>+1</button> " +
        "<button data-op='rem' data-id='" + item.id + "'>−1</button> " +
        "<button data-op='zero' data-id='" + item.id + "'>0</button>" +
        "</td>" +
        "</tr>";
    }
    html += "</tbody></table>";
    el.innerHTML = html;
  }

  function renderHistory() {
    const state = GameEngine.getGameState();
    const el = document.getElementById("history-panel");
    if (!state) {
      el.innerHTML = "<p class='muted'>No run started.</p>";
      return;
    }
    const daily = GameEngine.getDailySummary();
    let html = "";
    if (daily && daily.customerResults.length > 0 && state.status !== "daySummary") {
      html +=
        "<p style='margin:0 0 6px;'><strong>Current Day " + daily.day + ":</strong> " +
        daily.customerResults.length + " served, running score " + daily.dailyScore + "</p>";
    }
    if (!state.dayHistory.length) {
      html += "<p class='muted'>No completed days yet.</p>";
      el.innerHTML = html;
      return;
    }
    html +=
      "<table><thead><tr><th>Day</th><th>Score</th><th>Avg</th><th>Rep Change</th><th>Rep After</th></tr></thead><tbody>";
    for (const d of state.dayHistory) {
      html +=
        "<tr><td>" + d.day + "</td><td>" + d.dailyScore + "/500</td><td>" + fmt(d.dailyAverage) +
        "</td><td>" + (d.reputationChange >= 0 ? "+" : "") + d.reputationChange +
        "</td><td>" + d.reputation + "</td></tr>";
    }
    html += "</tbody></table>";
    el.innerHTML = html;
  }

  function renderAll() {
    renderBanner();
    renderState();
    renderCustomer();
    renderSummary();
    renderPantry();
    renderHistory();
  }

  // Simple preset meal choices for quick dev harness auto-play (uses only public setIngredientQuantity).
  const DEV_PRESET_MEALS = {
    gym_bro: { eggs: 2, roti: 1, cucumber: 1 },
    broke_student: { roti: 2, cucumber: 1 },
    foodie: { paneer: 1, rice: 1, curd: 1, banana: 1 },
    bulking_student: { roti: 2, dal: 1, eggs: 1, peanuts: 1 },
    mixed_challenge: { eggs: 1, roti: 1, curd: 1, banana: 1, cucumber: 1 }
  };

  function autoPlayCurrentDay(mode) {
    let state = GameEngine.getGameState();
    if (!state) {
      const started = GameEngine.startGame();
      if (isApiError(started)) {
        log(started.error, true);
        renderAll();
        return;
      }
      state = started;
    }

    let served = 0;
    while (state && (state.status === "playing" || state.status === "results")) {
      if (state.status === "playing") {
        const cust = GameEngine.getCurrentCustomer();
        if (!cust) break;
        const preset =
          mode === "weak"
            ? { cucumber: 1 }
            : DEV_PRESET_MEALS[cust.id] || { banana: 1 };

        // Clear any partial selections first
        for (const id of Object.keys(state.meal)) {
          GameEngine.setIngredientQuantity(id, 0);
        }
        for (const [id, qty] of Object.entries(preset)) {
          const r = GameEngine.setIngredientQuantity(id, qty);
          if (isApiError(r)) {
            log("Preset failed for " + cust.id + ": " + r.error, true);
            break;
          }
        }
        const sub = GameEngine.submitMeal();
        if (isApiError(sub)) {
          // Fallback to single cheap item if tighter day budget blocks preset
          const current = GameEngine.getGameState();
          for (const id of Object.keys(current.meal)) {
            GameEngine.setIngredientQuantity(id, 0);
          }
          GameEngine.setIngredientQuantity("banana", 1);
          const retry = GameEngine.submitMeal();
          if (isApiError(retry)) {
            log("Submit failed for " + cust.id + ": " + retry.error, true);
            break;
          }
          lastSubmitResult = retry;
          log("Day " + current.day + " " + cust.name + " (fallback 1× banana): " + retry.score + "/100", false);
        } else {
          lastSubmitResult = sub;
          log("Day " + state.day + " " + cust.name + ": " + sub.score + "/100", false);
        }
        served += 1;
      }

      const next = GameEngine.nextCustomer();
      if (isApiError(next)) {
        log("nextCustomer() error: " + next.error, true);
        break;
      }
      state = next.state;
    }

    log("Auto-played " + served + " customer(s). Status is now: " + (state ? state.status : "null"), false);
    renderAll();
  }

  function simulateFull7Days() {
    const start = GameEngine.startGame();
    if (isApiError(start)) {
      log(start.error, true);
      renderAll();
      return;
    }
    lastSubmitResult = null;
    for (let guard = 0; guard < 10; guard += 1) {
      autoPlayCurrentDay("balanced");
      const st = GameEngine.getGameState();
      if (!st || st.status !== "daySummary") {
        const fin = GameEngine.getFinalResults();
        log(
          "Simulation ended: status=" + fin.status +
            ", day=" + fin.day +
            ", rep=" + fin.reputation +
            ", total=" + fin.cumulativeScore +
            ", title=\"" + fin.performanceTitle + "\"",
          false
        );
        break;
      }
      const nextDay = GameEngine.startNextDay();
      if (isApiError(nextDay)) {
        log("startNextDay() error: " + nextDay.error, true);
        break;
      }
    }
    renderAll();
  }

  function runGuardTests() {
    const checks = [];
    const expectErr = (label, res) => {
      const ok = isApiError(res);
      checks.push((ok ? "PASS " : "FAIL ") + label + " -> " + (ok ? res.error : JSON.stringify(res)));
    };

    const start = GameEngine.startGame();
    if (isApiError(start)) {
      log("Guard tests aborted: " + start.error, true);
      return;
    }
    expectErr("unknown ingredient", GameEngine.addIngredient("pizza", 1));
    expectErr("zero add", GameEngine.addIngredient("eggs", 0));
    expectErr("negative set", GameEngine.setIngredientQuantity("eggs", -1));
    expectErr("excessive qty (>5)", GameEngine.setIngredientQuantity("eggs", 6));
    expectErr("non-integer qty", GameEngine.addIngredient("eggs", 1.5));
    expectErr("remove from empty", GameEngine.removeIngredient("eggs", 1));
    expectErr("submit empty meal", GameEngine.submitMeal());
    expectErr("nextCustomer before submit", GameEngine.nextCustomer());
    expectErr("startNextDay outside summary", GameEngine.startNextDay());

    GameEngine.setIngredientQuantity("paneer", 3); // ₹120 > ₹100 Rahul Day 1 budget
    expectErr("over-budget submit", GameEngine.submitMeal());

    GameEngine.setIngredientQuantity("paneer", 1);
    const okSub = GameEngine.submitMeal();
    lastSubmitResult = isApiError(okSub) ? null : okSub;
    expectErr("double submit", GameEngine.submitMeal());
    expectErr("edit during results", GameEngine.addIngredient("eggs", 1));

    const summary = checks.join("\n");
    log("Executed " + checks.length + " guard tests (see log below).", checks.some((c) => c.startsWith("FAIL")));
    document.getElementById("log-output").textContent = summary + "\n---\n" + logs.join("\n");
    renderAll();
  }

  function bindEvents() {
    document.getElementById("btn-start").addEventListener("click", () => {
      lastSubmitResult = null;
      const res = GameEngine.startGame();
      if (isApiError(res)) log("startGame(): " + res.error, true);
      else log("startGame() -> Day " + res.day + ", status=" + res.status, false);
      renderAll();
    });

    document.getElementById("btn-restart").addEventListener("click", () => {
      lastSubmitResult = null;
      const res = GameEngine.restartGame();
      if (isApiError(res)) log("restartGame(): " + res.error, true);
      else log("restartGame() -> Day " + res.day + ", rep=" + res.reputation, false);
      renderAll();
    });

    document.getElementById("btn-submit").addEventListener("click", () => {
      const res = GameEngine.submitMeal();
      if (isApiError(res)) {
        log("submitMeal(): " + res.error, true);
      } else {
        lastSubmitResult = res;
        log("submitMeal() -> score " + res.score + "/100", false);
      }
      renderAll();
    });

    document.getElementById("btn-next-customer").addEventListener("click", () => {
      const res = GameEngine.nextCustomer();
      if (isApiError(res)) {
        log("nextCustomer(): " + res.error, true);
      } else {
        log("nextCustomer() -> status=" + res.state.status + ", customerIndex=" + res.state.customerIndex, false);
      }
      renderAll();
    });

    document.getElementById("btn-next-day").addEventListener("click", () => {
      const res = GameEngine.startNextDay();
      if (isApiError(res)) {
        log("startNextDay(): " + res.error, true);
      } else {
        lastSubmitResult = null;
        log("startNextDay() -> Day " + res.day + ", rep=" + res.reputation, false);
      }
      renderAll();
    });

    document.getElementById("btn-auto-day-good").addEventListener("click", () => autoPlayCurrentDay("balanced"));
    document.getElementById("btn-auto-day-weak").addEventListener("click", () => autoPlayCurrentDay("weak"));
    document.getElementById("btn-sim-7-days").addEventListener("click", simulateFull7Days);
    document.getElementById("btn-run-guards").addEventListener("click", runGuardTests);

    document.getElementById("pantry-panel").addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-op]");
      if (!btn) return;
      const op = btn.getAttribute("data-op");
      const id = btn.getAttribute("data-id");
      let res;
      if (op === "add") res = GameEngine.addIngredient(id, 1);
      else if (op === "rem") res = GameEngine.removeIngredient(id, 1);
      else res = GameEngine.setIngredientQuantity(id, 0);

      if (isApiError(res)) log(op + "(" + id + "): " + res.error, true);
      else log(op + "(" + id + ") ok -> servings=" + res.state.mealSummary.servings + ", cost=₹" + res.state.mealSummary.cost, false);
      renderAll();
    });
  }

  bindEvents();
  renderAll();
})();

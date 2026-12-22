import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AmbientEffects } from './components/AmbientEffects';
import { CustomerQueue } from './components/CustomerQueue';
import { CustomerSpeechBubble } from './components/CustomerSpeechBubble';
import { CustomerStats } from './components/CustomerStats';
import { DaySummaryOverlay } from './components/DaySummaryOverlay';
import { EndingOverlay } from './components/EndingOverlay';
import { DayBannerOverlay, TutorialOverlay } from './components/GameOverlays';
import { NutritionMeters } from './components/NutritionMeters';
import { PantryDrawer } from './components/PantryDrawer';
import { PantryToggleButton } from './components/PantryToggleButton';
import type { ReactionMood } from './components/PixelEmoji';
import { CounterForegroundPlant, RestaurantBackground } from './components/RestaurantBackground';
import { StartMenu } from './components/StartMenu';
import { Thali } from './components/Thali';
import { TitleSign } from './components/TitleSign';
import {
  getPantryWithSprites,
  scoreToMood,
  THALI_DROP_SLOTS,
  UI_CONFIG,
} from './data/gameData';
import {
  engine,
  getEngineConfig,
  getRemainingQueueForDay,
  restoreDefaultCustomers,
  setActiveDayCustomers,
} from './engine/engineBridge';
import {
  clearStoredSessionId,
  loadSupabaseDayQueue,
} from './services/gameSessionService';
import type {
  GameState,
  Ingredient,
  MealFeedback,
  PlacedFoodItem,
  ScoreBreakdown,
} from './types/game';

export const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [placedItems, setPlacedItems] = useState<PlacedFoodItem[]>([]);
  const [isPantryOpen, setIsPantryOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isLoadingTransition, setIsLoadingTransition] = useState(false);
  const [supabaseSessionId, setSupabaseSessionId] = useState<string | null>(null);
  const [dataSourceLabel, setDataSourceLabel] = useState<'local' | 'supabase'>('local');

  // Pure UI intro overlays (does not own gameplay state or progression)
  const [introPhase, setIntroPhase] = useState<'banner' | 'tutorial' | 'none'>('none');
  const [bannerFading, setBannerFading] = useState(false);
  const [tutorialSeen, setTutorialSeen] = useState(false);

  // Post-serve customer reaction beat (thank-you message + pixel emoji + leave animation)
  const [reactionMessage, setReactionMessage] = useState<string | null>(null);
  const [reactionMood, setReactionMood] = useState<ReactionMood | null>(null);
  const [reactionScore, setReactionScore] = useState<number | null>(null);
  const [reactionFeedback, setReactionFeedback] = useState<MealFeedback | null>(null);
  const [reactionBreakdown, setReactionBreakdown] = useState<ScoreBreakdown | null>(null);
  const [isActiveLeaving, setIsActiveLeaving] = useState(false);

  const instanceCounterRef = useRef(0);
  const slotCounterRef = useRef(0);
  const zCounterRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  const pantryIngredients = useMemo(() => getPantryWithSprites(), []);
  const ingredientsById = useMemo(
    () => new Map(pantryIngredients.map((item) => [item.id, item])),
    [pantryIngredients]
  );

  const isBusyServing =
    reactionMessage !== null || isActiveLeaving || introPhase !== 'none';

  // Day banner intro -> fade out -> Day 1 tutorial (if unseen) -> active play
  const currentDay = gameState?.day ?? null;
  useEffect(() => {
    if (!hasStarted || introPhase !== 'banner' || currentDay === null) return undefined;
    setBannerFading(false);

    const fadeTimer = window.setTimeout(() => {
      setBannerFading(true);
    }, 1250);

    const doneTimer = window.setTimeout(() => {
      if (currentDay === 1 && !tutorialSeen) {
        setIntroPhase('tutorial');
      } else {
        setIntroPhase('none');
      }
    }, 1750);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [currentDay, hasStarted, introPhase, tutorialSeen]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearReactionAndTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setReactionMessage(null);
    setReactionMood(null);
    setReactionScore(null);
    setReactionFeedback(null);
    setReactionBreakdown(null);
    setIsActiveLeaving(false);
  }, []);

  const showTransientMessage = useCallback((msg: string) => {
    setStatusMessage(msg);
    const id = window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
    timersRef.current.push(id);
  }, []);

  const startFreshRun = useCallback(
    async (isRestart: boolean) => {
      clearReactionAndTimers();
      setIsPantryOpen(false);
      setPlacedItems([]);
      slotCounterRef.current = 0;
      setIsLoadingTransition(true);

      try {
        if (isRestart) {
          clearStoredSessionId();
        }
        const remote = await loadSupabaseDayQueue(
          1,
          isRestart ? null : supabaseSessionId,
          isRestart
        );

        if (remote.connected && remote.customers) {
          setActiveDayCustomers(remote.customers);
          setSupabaseSessionId(remote.sessionId);
          setDataSourceLabel('supabase');
        } else {
          restoreDefaultCustomers();
          setDataSourceLabel('local');
          if (remote.connected && remote.error) {
            showTransientMessage(`Supabase fallback to local: ${remote.error}`);
          }
        }

        const started = isRestart ? engine.restartGame() : engine.startGame();
        if ('success' in started && started.success === false) {
          showTransientMessage(started.error);
          return;
        }
        setGameState(started as GameState);
        setIntroPhase('banner');
        setHasStarted(true);
      } finally {
        setIsLoadingTransition(false);
      }
    },
    [clearReactionAndTimers, showTransientMessage, supabaseSessionId]
  );

  const handleStartNextDay = useCallback(async () => {
    if (!gameState || gameState.status !== 'daySummary' || isLoadingTransition) return;
    clearReactionAndTimers();
    setIsPantryOpen(false);
    setPlacedItems([]);
    slotCounterRef.current = 0;
    setIsLoadingTransition(true);

    try {
      const targetDay = gameState.day + 1;
      if (dataSourceLabel === 'supabase' && supabaseSessionId) {
        const remote = await loadSupabaseDayQueue(targetDay, supabaseSessionId, false);
        if (remote.customers) {
          setActiveDayCustomers(remote.customers);
        } else if (remote.error) {
          showTransientMessage(`Day ${targetDay} queue error: ${remote.error}`);
          return;
        }
      }

      const next = engine.startNextDay();
      if ('success' in next && next.success === false) {
        showTransientMessage(next.error);
        return;
      }
      setGameState(next as GameState);
      setIntroPhase('banner');
    } finally {
      setIsLoadingTransition(false);
    }
  }, [clearReactionAndTimers, dataSourceLabel, gameState, isLoadingTransition, showTransientMessage, supabaseSessionId]);

  const queue = useMemo(
    () => (gameState ? getRemainingQueueForDay(gameState) : []),
    [gameState]
  );
  const activeCustomer = queue[0] ?? null;

  const quantityById = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of placedItems) {
      counts.set(item.ingredientId, (counts.get(item.ingredientId) ?? 0) + 1);
    }
    return counts;
  }, [placedItems]);

  const mealSummary = useMemo(
    () => gameState?.mealSummary ?? engine.getMealSummary(),
    [gameState]
  );

  const handleAddIngredient = useCallback(
    (ingredient: Ingredient) => {
      if (isBusyServing || !activeCustomer || gameState?.status !== 'playing') return;
      if (placedItems.length >= UI_CONFIG.maxItemsOnThali) return;

      const res = engine.addIngredient(ingredient.id, 1);
      if (!res.success) {
        showTransientMessage(res.error);
        return;
      }

      setGameState(res.state);

      const slot = THALI_DROP_SLOTS[slotCounterRef.current % THALI_DROP_SLOTS.length];
      slotCounterRef.current += 1;
      instanceCounterRef.current += 1;
      zCounterRef.current += 1;

      const jitterX = ((instanceCounterRef.current * 7) % 5) - 2;
      const jitterY = ((instanceCounterRef.current * 11) % 5) - 2;

      setPlacedItems((prev) => [
        ...prev,
        {
          instanceId: `${ingredient.id}-${instanceCounterRef.current}`,
          ingredientId: ingredient.id,
          xPct: slot.xPct + jitterX,
          yPct: slot.yPct + jitterY,
          zIndex: zCounterRef.current,
        },
      ]);
    },
    [activeCustomer, gameState?.status, isBusyServing, placedItems.length, showTransientMessage]
  );

  const handleMoveItem = useCallback((instanceId: string, xPct: number, yPct: number) => {
    setPlacedItems((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId ? { ...item, xPct, yPct } : item
      )
    );
  }, []);

  const handleRemoveItem = useCallback(
    (instanceId: string) => {
      if (isBusyServing || gameState?.status !== 'playing') return;
      const target = placedItems.find((item) => item.instanceId === instanceId);
      if (!target) return;

      const res = engine.removeIngredient(target.ingredientId, 1);
      if (!res.success) {
        showTransientMessage(res.error);
        return;
      }

      setGameState(res.state);
      setPlacedItems((prev) => prev.filter((item) => item.instanceId !== instanceId));
    },
    [gameState?.status, isBusyServing, placedItems, showTransientMessage]
  );

  const handleRemoveLastIngredient = useCallback(
    (ingredientId: string) => {
      if (isBusyServing || gameState?.status !== 'playing') return;
      const res = engine.removeIngredient(ingredientId, 1);
      if (!res.success) {
        showTransientMessage(res.error);
        return;
      }

      setGameState(res.state);
      setPlacedItems((prev) => {
        const idx = [...prev].reverse().findIndex((p) => p.ingredientId === ingredientId);
        if (idx === -1) return prev;
        const actualIdx = prev.length - 1 - idx;
        return prev.filter((_, i) => i !== actualIdx);
      });
    },
    [gameState?.status, isBusyServing, showTransientMessage]
  );

  const handleClearThali = useCallback(() => {
    if (isBusyServing || gameState?.status !== 'playing') return;
    const ids = Array.from(quantityById.keys());
    let latestState = gameState;
    for (const id of ids) {
      const res = engine.setIngredientQuantity(id, 0);
      if (res.success) {
        latestState = res.state;
      }
    }
    setGameState(latestState);
    setPlacedItems([]);
    slotCounterRef.current = 0;
  }, [gameState, isBusyServing, quantityById]);

  const handleServe = useCallback(() => {
    if (!activeCustomer || isBusyServing || !gameState || gameState.status !== 'playing') return;

    const result = engine.submitMeal();
    if (!result.success) {
      showTransientMessage(result.error);
      return;
    }

    const updated = engine.getGameState();
    if (updated) {
      setGameState(updated);
    }

    setIsPantryOpen(false);
    setReactionMessage(result.feedback.reaction);
    setReactionMood(scoreToMood(result.score));
    setReactionScore(result.score);
    setReactionFeedback(result.feedback);
    setReactionBreakdown(result.breakdown);

    // Clear served thali visually
    setPlacedItems([]);
    slotCounterRef.current = 0;

    // Step 1: Give player time to read score breakdown + feedback, then fade customer out
    const leaveTimer = window.setTimeout(() => {
      setIsActiveLeaving(true);
    }, 2400);

    // Step 2: Advance engine via `nextCustomer()` (handles next order, daySummary, won/lost/completed)
    const nextTimer = window.setTimeout(() => {
      const nextRes = engine.nextCustomer();
      if (nextRes.success) {
        setGameState(nextRes.state);
      } else {
        showTransientMessage(nextRes.error);
      }
      setReactionMessage(null);
      setReactionMood(null);
      setReactionScore(null);
      setReactionFeedback(null);
      setReactionBreakdown(null);
      setIsActiveLeaving(false);
    }, 2950);

    timersRef.current.push(leaveTimer, nextTimer);
  }, [activeCustomer, gameState, isBusyServing, showTransientMessage]);

  const handleRestart = useCallback(() => {
    void startFreshRun(true);
  }, [startFreshRun]);

  if (!hasStarted || !gameState) {
    return <StartMenu onStart={() => void startFreshRun(false)} />;
  }

  const maxDays = gameState.maxDays;
  const customersPerDay = getEngineConfig().customersPerDay;
  const dailySummary =
    gameState.status === 'daySummary' ? engine.getDailySummary() : null;
  const isTerminal =
    gameState.status === 'won' ||
    gameState.status === 'lost' ||
    gameState.status === 'completed';
  const finalResults = isTerminal ? engine.getFinalResults() : null;

  return (
    <main className="game-viewport">
      <div className="game-stage">
        {/* Layer 1: Warm pixel-art canteen environment & hanging flickering lamps */}
        <RestaurantBackground />

        {/* Layer 2: Ambient steam wisps & sparkle pixels */}
        <AmbientEffects />

        {/* Layer 3: Upper title sign */}
        <TitleSign />

        {/* Compact Day / Data-source badge */}
        <div className="day-hud-pill" aria-live="polite">
          <span>DAY {gameState.day}/{maxDays}</span>
          <span className="day-hud-sep">·</span>
          <span>{dataSourceLabel === 'supabase' ? 'LIVE DB' : 'LOCAL'}</span>
        </div>

        {/* Transient error/status toast */}
        {statusMessage && (
          <div className="engine-status-toast" role="alert">
            {statusMessage}
          </div>
        )}

        {/* Layer 4: Upper section — Speech Bubble + FIFO Queue */}
        <div className="upper-section">
          {activeCustomer && (
            <CustomerSpeechBubble
              customer={activeCustomer}
              customerNumber={gameState.customerIndex + 1}
              totalCustomers={customersPerDay}
              day={gameState.day}
              maxDays={maxDays}
              reactionMessage={reactionMessage}
              reactionMood={reactionMood}
              reactionScore={reactionScore}
              reactionFeedback={reactionFeedback}
              reactionBreakdown={reactionBreakdown}
            />
          )}
          <CustomerQueue
            customers={queue}
            activeReactionMood={reactionMood}
            isActiveLeaving={isActiveLeaving}
            onRestartQueue={handleRestart}
          />
        </div>

        {/* Layer 5: Middle section — Wooden Serving Counter */}
        <section className="serving-counter" aria-label="Main serving table">
          <div className="counter-top-surface">
            <div className="counter-plank-line counter-plank-line--1" />
            <div className="counter-plank-line counter-plank-line--2" />
            <div className="counter-edge-highlight" />
          </div>

          <CounterForegroundPlant />

          {/* Left: Dynamic horizontal nutritional meters (Carbs, Protein, Calories, Fat) */}
          {activeCustomer && (
            <NutritionMeters customer={activeCustomer} summary={mealSummary} />
          )}

          {/* Center: Empty circular Indian thali + separate food item layer */}
          <Thali
            placedItems={placedItems}
            ingredientsById={ingredientsById}
            onMoveItem={handleMoveItem}
            onRemoveItem={handleRemoveItem}
          />

          {/* Lower wooden cabinet fascia */}
          <div className="counter-cabinet-front">
            <div className="cabinet-shadow-strip" />
            <div className="cabinet-door cabinet-door--left">
              <span className="cabinet-rivet cabinet-rivet--l" />
              <span className="cabinet-handle cabinet-handle--l" />
            </div>
            <div className="cabinet-center-panel" />
            <div className="cabinet-door cabinet-door--right">
              <span className="cabinet-rivet cabinet-rivet--r" />
              <span className="cabinet-handle cabinet-handle--r" />
            </div>

            <PantryToggleButton
              isOpen={isPantryOpen}
              itemCount={placedItems.length}
              onToggle={() => setIsPantryOpen((open) => !open)}
            />
          </div>
        </section>

        {/* Layer 6: Right-side vertical indicators + Ornate Heart Reputation Bar */}
        <CustomerStats
          customer={activeCustomer}
          summary={mealSummary}
          reputation={gameState.reputation}
          reputationDelta={null}
          day={gameState.day}
          maxDays={maxDays}
          isBusyServing={isBusyServing}
          onServe={handleServe}
          onClearThali={handleClearThali}
        />

        {/* Layer 7: Bottom sliding Pantry Drawer */}
        <div
          className={`pantry-backdrop ${isPantryOpen ? 'pantry-backdrop--visible' : ''}`}
          onClick={() => setIsPantryOpen(false)}
          aria-hidden="true"
        />
        <PantryDrawer
          isOpen={isPantryOpen}
          ingredients={pantryIngredients}
          quantityById={quantityById}
          totalItemsOnThali={placedItems.length}
          onAddIngredient={handleAddIngredient}
          onRemoveLastIngredient={handleRemoveLastIngredient}
          onClose={() => setIsPantryOpen(false)}
        />

        {/* Day Intro Banner (pure presentation overlay) */}
        {introPhase === 'banner' && (
          <DayBannerOverlay day={gameState.day} fadingOut={bannerFading} />
        )}

        {/* Day 1 Skippable Tutorial Overlay */}
        {introPhase === 'tutorial' && (
          <TutorialOverlay
            onFinish={() => {
              setTutorialSeen(true);
              setIntroPhase('none');
            }}
          />
        )}

        {/* Day Summary Overlay */}
        {dailySummary && (
          <DaySummaryOverlay
            summary={dailySummary}
            maxDays={maxDays}
            isLoadingNextDay={isLoadingTransition}
            onStartNextDay={() => void handleStartNextDay()}
          />
        )}

        {/* Final Ending Overlay (won / lost / completed) */}
        {finalResults && (
          <EndingOverlay
            results={finalResults}
            isLoadingRestart={isLoadingTransition}
            onRestart={handleRestart}
          />
        )}
      </div>
    </main>
  );
};

export default App;

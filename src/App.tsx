import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AmbientEffects } from './components/AmbientEffects';
import { CustomerQueue } from './components/CustomerQueue';
import { CustomerSpeechBubble } from './components/CustomerSpeechBubble';
import { CustomerStats } from './components/CustomerStats';
import {
  DayBannerOverlay,
  DaySummaryOverlay,
  GameOverOverlay,
  TutorialOverlay,
} from './components/GameOverlays';
import { NutritionMeters } from './components/NutritionMeters';
import { PantryDrawer } from './components/PantryDrawer';
import { PantryToggleButton } from './components/PantryToggleButton';
import type { ReactionMood } from './components/PixelEmoji';
import { CounterForegroundPlant, RestaurantBackground } from './components/RestaurantBackground';
import { StartMenu } from './components/StartMenu';
import { Thali } from './components/Thali';
import { TitleSign } from './components/TitleSign';
import {
  calculateMealSummary,
  evaluateServing,
  GAME_CONFIG,
  generateCustomersForDay,
  INITIAL_CUSTOMERS,
  PANTRY_INGREDIENTS,
  THALI_DROP_SLOTS,
} from './data/gameData';
import type { Customer, Ingredient, PlacedFoodItem } from './types/game';

type DayPhase = 'banner' | 'tutorial' | 'playing' | 'dayOver' | 'gameOver';

export const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [day, setDay] = useState(1);
  const [dayPhase, setDayPhase] = useState<DayPhase>('banner');
  const [bannerFading, setBannerFading] = useState(false);
  const [tutorialSeen, setTutorialSeen] = useState(false);

  const [queue, setQueue] = useState<Customer[]>(() => generateCustomersForDay(1));
  const [servedCount, setServedCount] = useState(0);
  const [totalCustomersServed, setTotalCustomersServed] = useState(0);
  const [dayScores, setDayScores] = useState<number[]>([]);
  const [dayMoneySaved, setDayMoneySaved] = useState(0);
  const [totalMoneySaved, setTotalMoneySaved] = useState(0);

  const [placedItems, setPlacedItems] = useState<PlacedFoodItem[]>([]);
  const [isPantryOpen, setIsPantryOpen] = useState(false);

  // Reputation starts at 100% and changes based on serving performance
  const [reputation, setReputation] = useState(100);
  const [reputationDelta, setReputationDelta] = useState<number | null>(null);

  // Post-serve customer reaction beat (thank-you message + pixel emoji + leave animation)
  const [reactionMessage, setReactionMessage] = useState<string | null>(null);
  const [reactionMood, setReactionMood] = useState<ReactionMood | null>(null);
  const [reactionScore, setReactionScore] = useState<number | null>(null);
  const [isActiveLeaving, setIsActiveLeaving] = useState(false);

  const instanceCounterRef = useRef(0);
  const slotCounterRef = useRef(0);
  const zCounterRef = useRef(1);
  const timersRef = useRef<number[]>([]);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  const autoplayBlockedRef = useRef(false);
  const bgmStartedRef = useRef(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const startBgm = useCallback(() => {
    const bgmEl = bgmRef.current;
    if (!bgmEl || mutedRef.current) return;

    bgmEl.muted = false;
    bgmEl.volume = 0.36;
    const playPromise = bgmEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          bgmStartedRef.current = true;
          autoplayBlockedRef.current = false;
          setAutoplayBlocked(false);
        })
        .catch(() => {
          autoplayBlockedRef.current = true;
          setAutoplayBlocked(true);
          bgmEl.muted = true;
          bgmEl.play().catch(() => {});
        });
    } else {
      bgmStartedRef.current = true;
      autoplayBlockedRef.current = false;
      setAutoplayBlocked(false);
    }
  }, []);

  useEffect(() => {
    startBgm();

    const unlock = () => {
      if (autoplayBlockedRef.current || !bgmStartedRef.current) {
        autoplayBlockedRef.current = false;
        setAutoplayBlocked(false);
        const bgmEl = bgmRef.current;
        if (bgmEl && !mutedRef.current) {
          bgmEl.muted = false;
          bgmEl.volume = 0.36;
          bgmEl
            .play()
            .then(() => {
              bgmStartedRef.current = true;
            })
            .catch(() => {});
        }
      }
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('click', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };

    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('click', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('click', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
  }, [startBgm]);

  const handleToggleSound = useCallback(() => {
    if (autoplayBlockedRef.current && !mutedRef.current) {
      startBgm();
      return;
    }
    const nextMuted = !mutedRef.current;
    setMuted(nextMuted);
    const bgmEl = bgmRef.current;
    if (bgmEl) {
      bgmEl.muted = nextMuted;
      if (!nextMuted && !bgmStartedRef.current) {
        startBgm();
      }
    }
  }, [startBgm]);

  const isBusyServing =
    reactionMessage !== null || isActiveLeaving || dayPhase !== 'playing';
  const activeCustomer = queue[0] ?? null;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Day banner intro -> fade out -> tutorial (Day 1 only) or playing
  useEffect(() => {
    if (!hasStarted || dayPhase !== 'banner') return undefined;
    setBannerFading(false);

    const fadeTimer = window.setTimeout(() => {
      setBannerFading(true);
    }, 1250);

    const doneTimer = window.setTimeout(() => {
      if (day === 1 && !tutorialSeen) {
        setDayPhase('tutorial');
      } else {
        setDayPhase('playing');
      }
    }, 1750);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [day, dayPhase, hasStarted, tutorialSeen]);

  const ingredientsById = useMemo(
    () => new Map(PANTRY_INGREDIENTS.map((item) => [item.id, item])),
    []
  );

  const quantityById = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of placedItems) {
      counts.set(item.ingredientId, (counts.get(item.ingredientId) ?? 0) + 1);
    }
    return counts;
  }, [placedItems]);

  const mealSummary = useMemo(
    () => calculateMealSummary(placedItems, PANTRY_INGREDIENTS),
    [placedItems]
  );

  const handleAddIngredient = useCallback(
    (ingredient: Ingredient) => {
      if (isBusyServing || !activeCustomer) return;
      setPlacedItems((prev) => {
        if (prev.length >= GAME_CONFIG.maxItemsOnThali) return prev;
        const currentQty = prev.filter((p) => p.ingredientId === ingredient.id).length;
        if (currentQty >= GAME_CONFIG.maxQuantityPerIngredient) return prev;

        const slot = THALI_DROP_SLOTS[slotCounterRef.current % THALI_DROP_SLOTS.length];
        slotCounterRef.current += 1;
        instanceCounterRef.current += 1;
        zCounterRef.current += 1;

        const jitterX = ((instanceCounterRef.current * 7) % 5) - 2;
        const jitterY = ((instanceCounterRef.current * 11) % 5) - 2;

        return [
          ...prev,
          {
            instanceId: `${ingredient.id}-${instanceCounterRef.current}`,
            ingredientId: ingredient.id,
            xPct: slot.xPct + jitterX,
            yPct: slot.yPct + jitterY,
            zIndex: zCounterRef.current,
          },
        ];
      });
    },
    [activeCustomer, isBusyServing]
  );

  const handleMoveItem = useCallback((instanceId: string, xPct: number, yPct: number) => {
    setPlacedItems((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId ? { ...item, xPct, yPct } : item
      )
    );
  }, []);

  const handleRemoveItem = useCallback((instanceId: string) => {
    setPlacedItems((prev) => prev.filter((item) => item.instanceId !== instanceId));
  }, []);

  const handleRemoveLastIngredient = useCallback((ingredientId: string) => {
    setPlacedItems((prev) => {
      const idx = [...prev].reverse().findIndex((p) => p.ingredientId === ingredientId);
      if (idx === -1) return prev;
      const actualIdx = prev.length - 1 - idx;
      return prev.filter((_, i) => i !== actualIdx);
    });
  }, []);

  const handleClearThali = useCallback(() => {
    setPlacedItems([]);
    slotCounterRef.current = 0;
  }, []);

  const handleServe = useCallback(() => {
    if (!activeCustomer || isBusyServing || mealSummary.servings === 0) return;
    if (mealSummary.cost > activeCustomer.budget) return;

    const reaction = evaluateServing(mealSummary, activeCustomer);
    const saved = Math.max(0, activeCustomer.budget - mealSummary.cost);
    const nextReputation = Math.max(0, Math.min(100, reputation + reaction.reputationDelta));
    const isLastCustomerOfDay = queue.length <= 1;

    setIsPantryOpen(false);
    setReactionMessage(reaction.message);
    setReactionMood(reaction.mood);
    setReactionScore(reaction.score);
    setReputation(nextReputation);
    setReputationDelta(reaction.reputationDelta);
    setDayScores((prev) => [...prev, reaction.score]);
    setDayMoneySaved((prev) => prev + saved);
    setTotalMoneySaved((prev) => prev + saved);
    setTotalCustomersServed((prev) => prev + 1);

    // Clear the served thali immediately
    setPlacedItems([]);
    slotCounterRef.current = 0;

    // Step 1: After customer finishes thanking & showing emoji, fade them out
    const leaveTimer = window.setTimeout(() => {
      setIsActiveLeaving(true);
    }, 1850);

    // Step 2: Remove served customer and check Day Over / Game Over
    const removeTimer = window.setTimeout(() => {
      setQueue((prev) => prev.slice(1));
      setServedCount((prev) => prev + 1);
      setReactionMessage(null);
      setReactionMood(null);
      setReactionScore(null);
      setIsActiveLeaving(false);
      setReputationDelta(null);

      if (nextReputation <= 0) {
        setDayPhase('gameOver');
      } else if (isLastCustomerOfDay) {
        setDayPhase('dayOver');
      }
    }, 2400);

    timersRef.current.push(leaveTimer, removeTimer);
  }, [activeCustomer, isBusyServing, mealSummary, queue.length, reputation]);

  const handleNextDay = useCallback(() => {
    const nextDay = day + 1;
    setDay(nextDay);
    setQueue(generateCustomersForDay(nextDay));
    setServedCount(0);
    setDayScores([]);
    setDayMoneySaved(0);
    setPlacedItems([]);
    slotCounterRef.current = 0;
    setDayPhase('banner');
  }, [day]);

  const handleRestartQueue = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setDay(1);
    setQueue(generateCustomersForDay(1));
    setServedCount(0);
    setTotalCustomersServed(0);
    setDayScores([]);
    setDayMoneySaved(0);
    setTotalMoneySaved(0);
    setPlacedItems([]);
    slotCounterRef.current = 0;
    setReputation(100);
    setReputationDelta(null);
    setReactionMessage(null);
    setReactionMood(null);
    setReactionScore(null);
    setIsActiveLeaving(false);
    setDayPhase('banner');
  }, []);

  return (
    <>
      <audio ref={bgmRef} src="/assets/bgm.mp3" loop preload="auto" />
      {!hasStarted ? (
        <StartMenu
          onStart={() => setHasStarted(true)}
          muted={muted}
          autoplayBlocked={autoplayBlocked}
          onToggleSound={handleToggleSound}
        />
      ) : (
        <main className="game-viewport">
          <div className="game-stage">
        {/* Layer 1: Warm pixel-art canteen environment & hanging flickering lamps */}
        <RestaurantBackground />

        {/* Layer 2: Ambient steam wisps & sparkle pixels */}
        <AmbientEffects />

        {/* Layer 3: Upper title sign */}
        <TitleSign />

        {/* Layer 4: Upper section — Larger Speech Bubble closer to active customer + FIFO Queue */}
        <div className="upper-section">
          {activeCustomer && (
            <CustomerSpeechBubble
              customer={activeCustomer}
              customerNumber={servedCount + 1}
              totalCustomers={INITIAL_CUSTOMERS.length}
              reactionMessage={reactionMessage}
              reactionMood={reactionMood}
              reactionScore={reactionScore}
            />
          )}
          <CustomerQueue
            customers={queue}
            activeReactionMood={reactionMood}
            isActiveLeaving={isActiveLeaving}
            onRestartQueue={handleRestartQueue}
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

          {/* Left: Three dynamic horizontal nutritional meters */}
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
          reputation={reputation}
          reputationDelta={reputationDelta}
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
          ingredients={PANTRY_INGREDIENTS}
          quantityById={quantityById}
          totalItemsOnThali={placedItems.length}
          onAddIngredient={handleAddIngredient}
          onRemoveLastIngredient={handleRemoveLastIngredient}
          onClose={() => setIsPantryOpen(false)}
        />

        {/* Day Badge HUD & Music Toggle */}
        <div className="day-hud-pill" aria-label={`Day ${day}`}>
          DAY {day}
        </div>
        <button
          type="button"
          className={`game-sound-btn ${muted ? 'game-sound-btn--muted' : ''}`}
          onClick={handleToggleSound}
          aria-label="Toggle music"
          aria-pressed={muted}
        >
          <span aria-hidden="true">&#9835;</span>
          <span>{muted ? 'MUTED' : 'BGM ON'}</span>
        </button>

        {/* Day Intro Banner */}
        {dayPhase === 'banner' && (
          <DayBannerOverlay day={day} fadingOut={bannerFading} />
        )}

        {/* Day 1 Skippable Tutorial */}
        {dayPhase === 'tutorial' && (
          <TutorialOverlay
            onFinish={() => {
              setTutorialSeen(true);
              setDayPhase('playing');
            }}
          />
        )}

        {/* Day Over Summary */}
        {dayPhase === 'dayOver' && (
          <DaySummaryOverlay
            day={day}
            dayScores={dayScores}
            dayMoneySaved={dayMoneySaved}
            totalMoneySaved={totalMoneySaved}
            reputation={reputation}
            onNextDay={handleNextDay}
          />
        )}

        {/* Game Over (Reputation 0%) */}
        {dayPhase === 'gameOver' && (
          <GameOverOverlay
            day={day}
            totalCustomersServed={totalCustomersServed}
            totalMoneySaved={totalMoneySaved}
            onRestart={handleRestartQueue}
          />
        )}
      </div>
    </main>
      )}
    </>
  );
};

export default App;

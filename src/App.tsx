import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AmbientEffects } from './components/AmbientEffects';
import { CustomerQueue } from './components/CustomerQueue';
import { CustomerSpeechBubble } from './components/CustomerSpeechBubble';
import { CustomerStats } from './components/CustomerStats';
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
  INITIAL_CUSTOMERS,
  PANTRY_INGREDIENTS,
  THALI_DROP_SLOTS,
} from './data/gameData';
import type { Customer, Ingredient, PlacedFoodItem } from './types/game';

export const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [queue, setQueue] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [servedCount, setServedCount] = useState(0);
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

  const isBusyServing = reactionMessage !== null || isActiveLeaving;
  const activeCustomer = queue[0] ?? null;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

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
    setIsPantryOpen(false);
    setReactionMessage(reaction.message);
    setReactionMood(reaction.mood);
    setReactionScore(reaction.score);
    setReputation((prev) => Math.max(0, Math.min(100, prev + reaction.reputationDelta)));
    setReputationDelta(reaction.reputationDelta);

    // Clear the served thali immediately
    setPlacedItems([]);
    slotCounterRef.current = 0;

    // Step 1: After customer finishes thanking & showing emoji, fade them out
    const leaveTimer = window.setTimeout(() => {
      setIsActiveLeaving(true);
    }, 1850);

    // Step 2: Permanently remove the served customer from the queue (do NOT append to end)
    const removeTimer = window.setTimeout(() => {
      setQueue((prev) => prev.slice(1));
      setServedCount((prev) => prev + 1);
      setReactionMessage(null);
      setReactionMood(null);
      setReactionScore(null);
      setIsActiveLeaving(false);
      setReputationDelta(null);
    }, 2400);

    timersRef.current.push(leaveTimer, removeTimer);
  }, [activeCustomer, isBusyServing, mealSummary]);

  const handleRestartQueue = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setQueue(INITIAL_CUSTOMERS);
    setServedCount(0);
    setPlacedItems([]);
    slotCounterRef.current = 0;
    setReputation(100);
    setReputationDelta(null);
    setReactionMessage(null);
    setReactionMood(null);
    setReactionScore(null);
    setIsActiveLeaving(false);
  }, []);

  if (!hasStarted) {
    return <StartMenu onStart={() => setHasStarted(true)} />;
  }

  return (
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
      </div>
    </main>
  );
};

export default App;

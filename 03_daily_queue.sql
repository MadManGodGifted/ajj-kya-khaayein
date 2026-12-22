-- ============================================================================
-- 03_daily_queue.sql
-- Aaj Kya Khaayein? — Atomic Player-Level 50-Customer Rotation & Daily Queue
-- ============================================================================
-- Preserves all existing tables, primary keys, unique constraints, and customer
-- records.
--
-- OPERATIONAL INVARIANT:
--   The active customer pool (public.customers WHERE active IS TRUE) must
--   remain unchanged during an ongoing rotation cycle (multiple of 5, e.g. 50).
--   Deactivated customers are never silently skipped mid-cycle.
--
-- Returns BASE requirements only; game.js buildEffectiveCustomer() applies
-- Day 1-7 difficulty scaling once on the client.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Preflight check & missing uniqueness safeguard
--    Existing schema already provides:
--      - player_rotation (player_id) PK
--      - customer_history (player_id, cycle_number, customer_id) PK
--      - daily_customers (game_session_id, day_number, queue_position) UNIQUE
--    Before adding uq_daily_customers_session_day_customer, verify no duplicate
--    (game_session_id, day_number, customer_id) rows already exist.
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  v_dup_count integer;
BEGIN
  SELECT COUNT(*)
    INTO v_dup_count
  FROM (
    SELECT game_session_id, day_number, customer_id
    FROM public.daily_customers
    GROUP BY game_session_id, day_number, customer_id
    HAVING COUNT(*) > 1
  ) dups;

  IF v_dup_count > 0 THEN
    RAISE EXCEPTION
      'Preflight failed: found % duplicate (game_session_id, day_number, customer_id) group(s) in public.daily_customers. Inspect and resolve duplicates manually before creating uq_daily_customers_session_day_customer.',
      v_dup_count;
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_daily_customers_session_day_customer
  ON public.daily_customers (game_session_id, day_number, customer_id);


-- ----------------------------------------------------------------------------
-- 2. Internal Helper: public.fn_build_base_requirements
--    Callable ONLY internally by public.get_or_create_daily_queue().
--    Reads customers.base_profile strictly (no invented values, no day scaling).
--    Validates numeric min/max and 0 <= min <= max for all four macro targets.
--    - Cycle 1: returns exact base_profile values.
--    - Cycle 2+: applies bounded (+/- 5%) cycle-level variation to budget and
--      macro midpoints (preserving range widths) and small bounded preference
--      variation so returning customers receive fresh, solvable requirements.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_build_base_requirements(
  p_customer_id  uuid,
  p_base_profile jsonb,
  p_cycle_number integer
)
RETURNS TABLE (
  budget           integer,
  calories_min     numeric,
  calories_max     numeric,
  protein_min      numeric,
  protein_max      numeric,
  carbs_min        numeric,
  carbs_max        numeric,
  fat_min          numeric,
  fat_max          numeric,
  min_satiety      numeric,
  min_satisfaction numeric,
  max_bloat        numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_base_budget      numeric;
  v_targets          jsonb;
  v_prefs            jsonb;

  v_metric           text;
  v_range            jsonb;
  v_min              numeric;
  v_max              numeric;

  v_cycle_budget_jit numeric := 1.0;
  v_cycle_macro_jit  numeric := 1.0;
  v_pref_jit         numeric := 0.0;

  v_mid              numeric;
  v_half             numeric;
BEGIN
  IF p_base_profile IS NULL
     OR NOT (p_base_profile ? 'budget')
     OR NOT (p_base_profile ? 'targets')
     OR NOT (p_base_profile ? 'preferences') THEN
    RAISE EXCEPTION
      'Customer % base_profile is missing required keys: budget, targets, preferences.',
      p_customer_id;
  END IF;

  IF jsonb_typeof(p_base_profile->'budget') <> 'number' THEN
    RAISE EXCEPTION 'Customer % base_profile.budget must be a number.', p_customer_id;
  END IF;

  v_base_budget := (p_base_profile->>'budget')::numeric;
  IF v_base_budget IS NULL OR v_base_budget <= 0 THEN
    RAISE EXCEPTION 'Customer % has invalid base_profile.budget.', p_customer_id;
  END IF;

  v_targets := p_base_profile->'targets';
  v_prefs   := p_base_profile->'preferences';

  -- Validate each macro target has numeric min/max with 0 <= min <= max
  FOREACH v_metric IN ARRAY ARRAY['calories', 'protein', 'carbs', 'fat'] LOOP
    IF NOT (v_targets ? v_metric) OR jsonb_typeof(v_targets->v_metric) <> 'object' THEN
      RAISE EXCEPTION 'Customer % base_profile.targets.% must be an object.', p_customer_id, v_metric;
    END IF;

    v_range := v_targets->v_metric;
    IF jsonb_typeof(v_range->'min') <> 'number' OR jsonb_typeof(v_range->'max') <> 'number' THEN
      RAISE EXCEPTION 'Customer % base_profile.targets.% min/max must be numeric.', p_customer_id, v_metric;
    END IF;

    v_min := (v_range->>'min')::numeric;
    v_max := (v_range->>'max')::numeric;
    IF v_min < 0 OR v_min > v_max THEN
      RAISE EXCEPTION 'Customer % base_profile.targets.% has invalid range [%, %].',
        p_customer_id, v_metric, v_min, v_max;
    END IF;
  END LOOP;

  IF NOT (v_prefs ? 'minSatiety' AND v_prefs ? 'minSatisfaction' AND v_prefs ? 'maxBloat')
     OR jsonb_typeof(v_prefs->'minSatiety') <> 'number'
     OR jsonb_typeof(v_prefs->'minSatisfaction') <> 'number'
     OR jsonb_typeof(v_prefs->'maxBloat') <> 'number' THEN
    RAISE EXCEPTION 'Customer % base_profile.preferences must have numeric minSatiety, minSatisfaction, maxBloat.',
      p_customer_id;
  END IF;

  -- Bounded cycle-level variation for returning customers (cycle_number > 1)
  IF COALESCE(p_cycle_number, 1) > 1 THEN
    v_cycle_budget_jit := 0.95 + (pg_catalog.random() * 0.10); -- [0.95, 1.05]
    v_cycle_macro_jit  := 0.95 + (pg_catalog.random() * 0.10); -- [0.95, 1.05]
    v_pref_jit         := -0.5 + (pg_catalog.random() * 1.0);  -- [-0.50, +0.50]
  END IF;

  -- Base budget (no day scaling; floor at ₹30 so Day 7 0.65x remains solvable)
  budget := GREATEST(30, ROUND(v_base_budget * v_cycle_budget_jit)::integer);

  -- Calories (base range, no day width narrowing)
  v_mid  := (((v_targets->'calories'->>'min')::numeric + (v_targets->'calories'->>'max')::numeric) / 2.0) * v_cycle_macro_jit;
  v_half := ((v_targets->'calories'->>'max')::numeric - (v_targets->'calories'->>'min')::numeric) / 2.0;
  calories_min := ROUND(GREATEST(0, v_mid - v_half), 1);
  calories_max := ROUND(v_mid + v_half, 1);

  -- Protein (g)
  v_mid  := (((v_targets->'protein'->>'min')::numeric + (v_targets->'protein'->>'max')::numeric) / 2.0) * v_cycle_macro_jit;
  v_half := ((v_targets->'protein'->>'max')::numeric - (v_targets->'protein'->>'min')::numeric) / 2.0;
  protein_min := ROUND(GREATEST(0, v_mid - v_half), 1);
  protein_max := ROUND(v_mid + v_half, 1);

  -- Carbs (g)
  v_mid  := (((v_targets->'carbs'->>'min')::numeric + (v_targets->'carbs'->>'max')::numeric) / 2.0) * v_cycle_macro_jit;
  v_half := ((v_targets->'carbs'->>'max')::numeric - (v_targets->'carbs'->>'min')::numeric) / 2.0;
  carbs_min := ROUND(GREATEST(0, v_mid - v_half), 1);
  carbs_max := ROUND(v_mid + v_half, 1);

  -- Fat (g)
  v_mid  := (((v_targets->'fat'->>'min')::numeric + (v_targets->'fat'->>'max')::numeric) / 2.0) * v_cycle_macro_jit;
  v_half := ((v_targets->'fat'->>'max')::numeric - (v_targets->'fat'->>'min')::numeric) / 2.0;
  fat_min := ROUND(GREATEST(0, v_mid - v_half), 1);
  fat_max := ROUND(v_mid + v_half, 1);

  -- Base preferences (clamped, no day strictness offset)
  min_satiety      := LEAST(10, GREATEST(1, ROUND((v_prefs->>'minSatiety')::numeric + v_pref_jit, 1)));
  min_satisfaction := LEAST(10, GREATEST(1, ROUND((v_prefs->>'minSatisfaction')::numeric + v_pref_jit, 1)));
  max_bloat        := LEAST(10, GREATEST(0, ROUND((v_prefs->>'maxBloat')::numeric - v_pref_jit, 1)));

  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_build_base_requirements(uuid, jsonb, integer) FROM PUBLIC, anon, authenticated;


-- ----------------------------------------------------------------------------
-- 3. Atomic RPC: public.get_or_create_daily_queue(p_game_session_id, p_day_number)
--    - Enforces auth.uid() and game_sessions.player_id ownership.
--    - Validates p_day_number in [1, 7] and sequential day generation.
--    - Locks game_sessions row and player_rotation row (FOR UPDATE).
--    - Returns persisted daily_customers rows if 5 already exist for the day
--      (never advancing rotation or modifying session state).
--    - Raises an exception if a partial queue exists (never auto-deletes).
--    - Advances rotation cycle only when current cycle is completely exhausted
--      (0 unseen active customers remaining), never mixing two cycles in one day
--      and never silently skipping deactivated customers.
--    - Inserts daily_customers and customer_history atomically.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_or_create_daily_queue(
  p_game_session_id uuid,
  p_day_number      integer DEFAULT NULL
)
RETURNS TABLE (
  queue_position   integer,
  day_number       integer,
  cycle_number     integer,
  customer_id      uuid,
  name             text,
  archetype        text,
  dialogue         text,
  image_path       text,
  budget           integer,
  calories_min     numeric,
  calories_max     numeric,
  protein_min      numeric,
  protein_max      numeric,
  carbs_min        numeric,
  carbs_max        numeric,
  fat_min          numeric,
  fat_max          numeric,
  min_satiety      numeric,
  min_satisfaction numeric,
  max_bloat        numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_player_id        uuid;
  v_session_owner    uuid;
  v_session_day      integer;
  v_target_day       integer;
  v_cycle            integer;
  v_existing_count   integer;
  v_prev_day_count   integer;
  v_active_count     integer;
  v_remaining_count  integer;
  v_pos              integer := 0;
  v_cust             record;
  v_req              record;
BEGIN
  -- 1. Authenticate caller
  v_player_id := auth.uid();
  IF v_player_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  -- 2. Lock game_sessions row and enforce ownership
  SELECT gs.player_id, gs.current_day
    INTO v_session_owner, v_session_day
  FROM public.game_sessions gs
  WHERE gs.id = p_game_session_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Game session % not found.', p_game_session_id;
  END IF;

  IF v_session_owner IS DISTINCT FROM v_player_id THEN
    RAISE EXCEPTION 'Unauthorized: session % does not belong to current player.',
      p_game_session_id USING ERRCODE = '42501';
  END IF;

  -- 3. Validate day number is within [1, 7]
  v_target_day := COALESCE(p_day_number, v_session_day, 1);
  IF v_target_day < 1 OR v_target_day > 7 THEN
    RAISE EXCEPTION 'Invalid day_number %: must be between 1 and 7.', v_target_day;
  END IF;

  -- 4. Check existing queue for v_target_day (refresh-safe, no partial auto-delete)
  SELECT COUNT(*)
    INTO v_existing_count
  FROM public.daily_customers dc
  WHERE dc.game_session_id = p_game_session_id
    AND dc.day_number = v_target_day;

  IF v_existing_count = 5 THEN
    RETURN QUERY
    SELECT
      dc.queue_position, dc.day_number, dc.cycle_number,
      c.id AS customer_id, c.name, c.archetype, c.dialogue, c.image_path,
      dc.budget,
      dc.calories_min, dc.calories_max,
      dc.protein_min, dc.protein_max,
      dc.carbs_min, dc.carbs_max,
      dc.fat_min, dc.fat_max,
      dc.min_satiety, dc.min_satisfaction, dc.max_bloat
    FROM public.daily_customers dc
    JOIN public.customers c ON c.id = dc.customer_id
    WHERE dc.game_session_id = p_game_session_id
      AND dc.day_number = v_target_day
    ORDER BY dc.queue_position ASC;
    RETURN;
  ELSIF v_existing_count > 0 THEN
    RAISE EXCEPTION
      'Partial or corrupted queue detected for session %, day % (found % rows, expected 5).',
      p_game_session_id, v_target_day, v_existing_count;
  END IF;

  -- 5. Enforce sequential day generation (preceding day must already exist)
  IF v_target_day > 1 THEN
    SELECT COUNT(*)
      INTO v_prev_day_count
    FROM public.daily_customers dc
    WHERE dc.game_session_id = p_game_session_id
      AND dc.day_number = v_target_day - 1;

    IF v_prev_day_count <> 5 THEN
      RAISE EXCEPTION
        'Cannot generate day % before day % has been generated (found % rows for day %).',
        v_target_day, v_target_day - 1, v_prev_day_count, v_target_day - 1;
    END IF;
  END IF;

  -- 6. Lock player_rotation row (initialize at cycle 1 if new player)
  INSERT INTO public.player_rotation (player_id, current_cycle)
  VALUES (v_player_id, 1)
  ON CONFLICT (player_id) DO NOTHING;

  SELECT pr.current_cycle
    INTO v_cycle
  FROM public.player_rotation pr
  WHERE pr.player_id = v_player_id
  FOR UPDATE;

  -- 7. Verify active customer pool has at least 5 customers
  SELECT COUNT(*)
    INTO v_active_count
  FROM public.customers c
  WHERE c.active IS TRUE;

  IF v_active_count < 5 THEN
    RAISE EXCEPTION 'At least 5 active customers are required (found %).', v_active_count;
  END IF;

  -- 8. Check remaining unseen active customers in v_cycle:
  --    Advance cycle only when current cycle is completely exhausted (0 remaining).
  --    Raise an exception if 1..4 remain so remaining customers are never abandoned
  --    and two cycles are never mixed in one daily queue.
  SELECT COUNT(*)
    INTO v_remaining_count
  FROM public.customers c
  WHERE c.active IS TRUE
    AND NOT EXISTS (
      SELECT 1
      FROM public.customer_history ch
      WHERE ch.player_id = v_player_id
        AND ch.cycle_number = v_cycle
        AND ch.customer_id = c.id
    );

  IF v_remaining_count = 0 THEN
    v_cycle := v_cycle + 1;

    UPDATE public.player_rotation
    SET current_cycle = v_cycle
    WHERE player_id = v_player_id;
  ELSIF v_remaining_count < 5 THEN
    RAISE EXCEPTION
      'Cycle % for player % has % unseen active customers remaining (need 5 or 0 to advance).',
      v_cycle, v_player_id, v_remaining_count;
  END IF;

  -- 9. Update game_sessions.current_day monotonically and sync current_cycle
  UPDATE public.game_sessions
  SET current_day   = GREATEST(COALESCE(current_day, 1), v_target_day),
      current_cycle = v_cycle
  WHERE id = p_game_session_id;

  -- 10. Select 5 unique active customers from v_cycle and persist atomically
  FOR v_cust IN
    SELECT c.id, c.base_profile
    FROM public.customers c
    WHERE c.active IS TRUE
      AND NOT EXISTS (
        SELECT 1
        FROM public.customer_history ch
        WHERE ch.player_id = v_player_id
          AND ch.cycle_number = v_cycle
          AND ch.customer_id = c.id
      )
    ORDER BY pg_catalog.random()
    LIMIT 5
  LOOP
    v_pos := v_pos + 1;

    SELECT * INTO v_req
    FROM public.fn_build_base_requirements(
      v_cust.id, v_cust.base_profile, v_cycle
    );

    INSERT INTO public.daily_customers (
      game_session_id, customer_id, day_number, cycle_number, queue_position,
      budget, calories_min, calories_max, protein_min, protein_max,
      carbs_min, carbs_max, fat_min, fat_max,
      min_satiety, min_satisfaction, max_bloat
    ) VALUES (
      p_game_session_id, v_cust.id, v_target_day, v_cycle, v_pos,
      v_req.budget, v_req.calories_min, v_req.calories_max,
      v_req.protein_min, v_req.protein_max,
      v_req.carbs_min, v_req.carbs_max,
      v_req.fat_min, v_req.fat_max,
      v_req.min_satiety, v_req.min_satisfaction, v_req.max_bloat
    );

    INSERT INTO public.customer_history (
      player_id, cycle_number, customer_id
    ) VALUES (
      v_player_id, v_cycle, v_cust.id
    );
  END LOOP;

  IF v_pos <> 5 THEN
    RAISE EXCEPTION 'Failed to generate 5 unique customers for session %, day % (got %).',
      p_game_session_id, v_target_day, v_pos;
  END IF;

  -- 11. Return persisted 5-customer queue
  RETURN QUERY
  SELECT
    dc.queue_position, dc.day_number, dc.cycle_number,
    c.id AS customer_id, c.name, c.archetype, c.dialogue, c.image_path,
    dc.budget,
    dc.calories_min, dc.calories_max,
    dc.protein_min, dc.protein_max,
    dc.carbs_min, dc.carbs_max,
    dc.fat_min, dc.fat_max,
    dc.min_satiety, dc.min_satisfaction, dc.max_bloat
  FROM public.daily_customers dc
  JOIN public.customers c ON c.id = dc.customer_id
  WHERE dc.game_session_id = p_game_session_id
    AND dc.day_number = v_target_day
  ORDER BY dc.queue_position ASC;
END;
$$;

REVOKE ALL ON FUNCTION public.get_or_create_daily_queue(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_or_create_daily_queue(uuid, integer) TO authenticated;

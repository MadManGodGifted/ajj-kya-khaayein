import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import type { BaseCustomer } from '../types/game';

const ACTIVE_SESSION_STORAGE_KEY = 'akk_active_game_session_id';

/**
 * Exact row shape returned by `public.get_or_create_daily_queue` in `03_daily_queue.sql`.
 */
export interface DailyQueueRpcRow {
  queue_position: number;
  day_number: number;
  cycle_number: number;
  customer_id: string;
  name: string;
  archetype: string;
  dialogue: string;
  image_path: string | null;
  budget: number;
  calories_min: number;
  calories_max: number;
  protein_min: number;
  protein_max: number;
  carbs_min: number;
  carbs_max: number;
  fat_min: number;
  fat_max: number;
  min_satiety: number;
  min_satisfaction: number;
  max_bloat: number;
}

export interface SupabaseSessionBootstrapResult {
  connected: boolean;
  sessionId: string | null;
  dayNumber: number;
  cycleNumber: number | null;
  customers: BaseCustomer[] | null;
  error?: string;
}

/**
 * Maps a row from `get_or_create_daily_queue` into the exact `BaseCustomer`
 * schema expected by `game.js` (no client-side day scaling applied here).
 */
export function mapRpcRowToBaseCustomer(row: DailyQueueRpcRow): BaseCustomer {
  return {
    id: row.customer_id,
    name: row.name,
    archetype: row.archetype,
    dialogue: row.dialogue,
    budget: Number(row.budget),
    targets: {
      calories: { min: Number(row.calories_min), max: Number(row.calories_max) },
      protein: { min: Number(row.protein_min), max: Number(row.protein_max) },
      carbs: { min: Number(row.carbs_min), max: Number(row.carbs_max) },
      fat: { min: Number(row.fat_min), max: Number(row.fat_max) },
    },
    preferences: {
      minSatiety: Number(row.min_satiety),
      minSatisfaction: Number(row.min_satisfaction),
      maxBloat: Number(row.max_bloat),
    },
    spriteUrl: row.image_path || undefined,
  };
}

/**
 * Ensures an authenticated Supabase player exists via standard Supabase Auth.
 * Uses existing session first; attempts anonymous sign-in only if enabled on the project.
 * Never bypasses RLS or `auth.uid()`.
 */
export async function ensureAuthenticatedPlayer(): Promise<{
  userId: string | null;
  error?: string;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { userId: null, error: 'Supabase is not configured.' };
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    return { userId: null, error: sessionError.message };
  }

  if (sessionData.session?.user?.id) {
    return { userId: sessionData.session.user.id };
  }

  const { data: anonData, error: anonError } = await supabase.auth.signInAnonymously();
  if (anonError) {
    return {
      userId: null,
      error: `Authentication required: ${anonError.message}`,
    };
  }

  return { userId: anonData.user?.id ?? null };
}

/**
 * Creates a new `game_sessions` row owned by `auth.uid()` (or resumes an active one
 * belonging to the current player when `resumeExisting` is true).
 */
export async function getOrCreateGameSession(
  userId: string,
  resumeExisting = false
): Promise<{ sessionId: string | null; currentDay: number; error?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { sessionId: null, currentDay: 1, error: 'Supabase is not configured.' };
  }

  if (resumeExisting) {
    const storedId = window.localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (storedId) {
      const { data: existing, error: fetchError } = await supabase
        .from('game_sessions')
        .select('id, current_day, player_id')
        .eq('id', storedId)
        .eq('player_id', userId)
        .maybeSingle();

      if (!fetchError && existing?.id) {
        return {
          sessionId: existing.id as string,
          currentDay: Number(existing.current_day ?? 1),
        };
      }
    }
  }

  const { data: created, error: insertError } = await supabase
    .from('game_sessions')
    .insert({ player_id: userId, current_day: 1 })
    .select('id, current_day')
    .single();

  if (insertError || !created) {
    return {
      sessionId: null,
      currentDay: 1,
      error: insertError?.message ?? 'Failed to create game session.',
    };
  }

  const sessionId = created.id as string;
  window.localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, sessionId);
  return { sessionId, currentDay: Number(created.current_day ?? 1) };
}

/**
 * Calls the atomic `public.get_or_create_daily_queue` RPC defined in `03_daily_queue.sql`.
 */
export async function fetchDailyQueue(
  sessionId: string,
  dayNumber: number
): Promise<{
  customers: BaseCustomer[] | null;
  cycleNumber: number | null;
  error?: string;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      customers: null,
      cycleNumber: null,
      error: 'Supabase is not configured.',
    };
  }

  const { data, error } = await supabase.rpc('get_or_create_daily_queue', {
    p_game_session_id: sessionId,
    p_day_number: dayNumber,
  });

  if (error) {
    return { customers: null, cycleNumber: null, error: error.message };
  }

  const rows = (data ?? []) as DailyQueueRpcRow[];
  if (rows.length !== 5) {
    return {
      customers: null,
      cycleNumber: null,
      error: `Expected 5 customers from daily queue RPC, received ${rows.length}.`,
    };
  }

  rows.sort((a, b) => a.queue_position - b.queue_position);
  return {
    customers: rows.map(mapRpcRowToBaseCustomer),
    cycleNumber: rows[0]?.cycle_number ?? null,
  };
}

export function clearStoredSessionId(): void {
  try {
    window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * High-level bootstrap called when starting a new run or next day.
 * When Supabase env vars are absent, returns `{ connected: false }` so the game
 * cleanly uses Person 3's balanced `customers.js` dataset.
 */
export async function loadSupabaseDayQueue(
  dayNumber: number,
  existingSessionId: string | null,
  startNewSession = false
): Promise<SupabaseSessionBootstrapResult> {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      sessionId: null,
      dayNumber,
      cycleNumber: null,
      customers: null,
    };
  }

  const auth = await ensureAuthenticatedPlayer();
  if (!auth.userId) {
    return {
      connected: true,
      sessionId: null,
      dayNumber,
      cycleNumber: null,
      customers: null,
      error: auth.error ?? 'Not authenticated.',
    };
  }

  let sessionId = startNewSession ? null : existingSessionId;
  if (!sessionId) {
    const session = await getOrCreateGameSession(auth.userId, !startNewSession);
    if (!session.sessionId) {
      return {
        connected: true,
        sessionId: null,
        dayNumber,
        cycleNumber: null,
        customers: null,
        error: session.error ?? 'Could not create game session.',
      };
    }
    sessionId = session.sessionId;
  }

  const queue = await fetchDailyQueue(sessionId, dayNumber);
  if (!queue.customers) {
    return {
      connected: true,
      sessionId,
      dayNumber,
      cycleNumber: null,
      customers: null,
      error: queue.error ?? 'Failed to load daily customer queue.',
    };
  }

  return {
    connected: true,
    sessionId,
    dayNumber,
    cycleNumber: queue.cycleNumber,
    customers: queue.customers,
  };
}

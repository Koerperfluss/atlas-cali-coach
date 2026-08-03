-- ============================================================================
-- ATLAS Cali Coach — Supabase / PostgreSQL 15 Schema
-- Canonical data model, aligned with the React 19 client in this repo.
--
-- Includes:
--   * profiles        (extends Supabase `auth.users` 1:1)
--   * sessions        (a completed/planned training session)
--   * exercise_log    (per-set performance rows)
--   * personal_records (PRs: max hold / max weight / max reps / volume)
--   * themes          (semantic training themes/blocks for curation + search)
--   * pgvector        embedding columns for semantic search
--   * Row Level Security + Supabase Auth (JWT, Apple/Google OAuth) wiring
--
-- Run from the Supabase SQL Editor, or with:
--   psql "$DATABASE_URL" -f schema.sql
--
-- Requires the `vector` (pgvector) extension — enabled by default on Supabase.
-- If your embedding model uses a different dimensionality, adjust the
-- <dim> placeholders below (e.g. 1536 for OpenAI text-embedding-3-small,
-- 768 for many self-hosted/all-MiniLM variants, 384 for bge-small).
-- ============================================================================

BEGIN;

-- ---------------------------------------------------------------------------
-- 0. Extensions
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;      -- gen_random_uuid(), crypt()
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";   -- uuid_generate_v4()
CREATE EXTENSION IF NOT EXISTS vector;        -- pgvector (Supabase default)

-- ---------------------------------------------------------------------------
-- 1. profiles — one row per authenticated user.
--    Mirrors AthleteProfile in src/context/AppTypes.ts.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id                uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name      text,
    bodyweight_kg     numeric(6,2),
    height_cm         numeric(6,2),
    level             text,                          -- 'BEGINNER' | 'INTERMEDIATE' | ...
    experience        text,
    phase             text,                          -- ACCUMULATION|INTENSIFICATION|REALIZATION|DELOAD
    primary_goals     text[],
    injuries          jsonb DEFAULT '[]'::jsonb,     -- Injury[] shape
    max_holds         jsonb DEFAULT '[]'::jsonb,     -- SkillHold[] shape
    avatar_url        text,
    metadata          jsonb DEFAULT '{}'::jsonb,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now()
);

-- New auth.users rows automatically get a profile (standard Supabase pattern).
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, display_name)
    VALUES (new.id, new.raw_user_meta_data ->> 'name')
    ON CONFLICT (id) DO NOTHING;
    RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

COMMENT ON COLUMN public.profiles.metadata IS
    'Free-form: apple_health_synced, preferred_training_time, equipment_access, etc.';
COMMENT ON COLUMN public.profiles.max_holds IS
    'SkillHold[]: {skill, progression, maxTime_seconds, withBand, bandStrength?, estimatedNakedMaxHold?}.';


-- ---------------------------------------------------------------------------
-- 2. sessions — a completed / planned training session.
--    Corresponds to WorkoutSession + SessionState in the client.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sessions (
    id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id              uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    training_day_id      text,
    plan_id              text,
    date                 timestamptz NOT NULL DEFAULT now(),
    title                text,
    duration_minutes     integer,
    duration_seconds     integer,
    overall_rpe          numeric(3,1),
    avg_rpe              numeric(3,1),
    total_tut            numeric(8,1),
    xp_earned            integer DEFAULT 0,
    bodyweight_at_session numeric(6,2),
    gate_check           jsonb,                       -- GateCheck shape
    ai_feedback          text,
    notes                text,
    -- pgvector: semantic embedding of the session (summary, exercises, notes).
    embedding            vector(768),
    created_at           timestamptz NOT NULL DEFAULT now(),
    updated_at           timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_date   ON public.sessions (user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_plan        ON public.sessions (plan_id);


-- ---------------------------------------------------------------------------
-- 3. exercise_log — one row per performed/reported SET.
--    Corresponds to SetLog in AppTypes.ts and ExerciseSet in SessionManager.ts.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exercise_log (
    id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id            uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    session_id         uuid NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
    exercise_id        text,
    exercise_name      text,
    set_number         integer NOT NULL DEFAULT 1,
    reps_or_hold       text,                          -- raw: '8', '10s', '5-8'
    reps               numeric(7,1),
    hold_time_seconds  numeric(8,1),
    weight_kg          numeric(8,2),
    rpe                numeric(3,1),
    target_rpe         numeric(3,1),
    tut                numeric(8,1),                  -- time under tension (s)
    intensity          numeric(5,2),                  -- % intensity (optional)
    pain_level         numeric(3,1),                  -- 0-10 (optional)
    band_id            text,                          -- 'RED'|'BLACK'|'PURPLE'|'GREEN'
    completed          boolean DEFAULT true,
    notes              text,
    -- pgvector: semantic embedding of the set (exercise name + notes).
    embedding          vector(768),
    created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_exercise_log_user_session
    ON public.exercise_log (user_id, session_id);
CREATE INDEX IF NOT EXISTS idx_exercise_log_exercise
    ON public.exercise_log (exercise_id, created_at DESC);


-- ---------------------------------------------------------------------------
-- 4. personal_records — best results per exercise/type.
--    `is_current` marks the latest PR for fast "top PR" lookups.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.personal_records (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    session_id    uuid REFERENCES public.sessions(id) ON DELETE SET NULL,
    exercise_id   text,
    record_type   text NOT NULL CHECK (record_type IN ('max_hold','max_weight','max_reps','volume')),
    value         numeric(12,3) NOT NULL,
    unit          text NOT NULL CHECK (unit IN ('s','kg','reps','sets')),
    achieved_at   timestamptz NOT NULL DEFAULT now(),
    is_current    boolean DEFAULT true,
    metadata      jsonb DEFAULT '{}'::jsonb,
    created_at    timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, exercise_id, record_type, value, achieved_at)
);

CREATE INDEX IF NOT EXISTS idx_pr_user_exercise
    ON public.personal_records (user_id, exercise_id, record_type, is_current);


-- ---------------------------------------------------------------------------
-- 5. themes — semantic training themes used for curation & retrieval.
--    Stores a rich text blob + a pgvector embedding for "semantic search".
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.themes (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    title          text NOT NULL,
    description    text,
    category       text,                              -- 'SKILL'|'STRENGTH'|'MOBILITY'|'RECOVERY'|'FLOW'
    tags           text[],
    content        jsonb,                             -- plan/blocks/exercises payload
    source         text,                              -- 'plan'|'analysis'|'coach'|'manual'
    -- pgvector: semantic embedding of title+description+content text.
    embedding      vector(768),
    created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_themes_user ON public.themes (user_id);
CREATE INDEX IF NOT EXISTS idx_themes_tags ON public.themes USING gin (tags);


-- ---------------------------------------------------------------------------
-- 6. pgvector indexes for semantic search.
--    HNSW is recommended at Supabase scale; ivfflat works for smaller sets.
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_themes_embedding_hnsw
    ON public.themes USING hnsw (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS idx_sessions_embedding_hnsw
    ON public.sessions USING hnsw (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS idx_exercise_log_embedding_hnsw
    ON public.exercise_log USING hnsw (embedding vector_cosine_ops);


-- ---------------------------------------------------------------------------
-- 7. Semantic search helper: returns closest-matching rows for a vector.
--    Example:
--      SELECT * FROM public.match_themes('<embeddings>', 10, 0.4, NULL);
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.match_themes(
    p_query_embedding vector(768),
    p_match_count      int DEFAULT 10,
    p_threshold        float DEFAULT 0.4,
    p_user_id          uuid DEFAULT NULL          -- NULL => any user
)
RETURNS TABLE (id uuid, title text, description text, category text, similarity float)
LANGUAGE sql
STABLE
AS $$
    SELECT
        t.id,
        t.title,
        t.description,
        t.category,
        1 - (t.embedding <=> p_query_embedding) AS similarity
    FROM public.themes t
    WHERE t.embedding IS NOT NULL
      AND (p_user_id IS NULL OR t.user_id = p_user_id)
      AND 1 - (t.embedding <=> p_query_embedding) > p_threshold
    ORDER BY t.embedding <=> p_query_embedding ASC
    LIMIT p_match_count;
$$;


-- ---------------------------------------------------------------------------
-- 8. updated_at maintenance
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    new.updated_at = now();
    RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at  ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at  BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_sessions_updated_at  ON public.sessions;
CREATE TRIGGER trg_sessions_updated_at  BEFORE UPDATE ON public.sessions
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ---------------------------------------------------------------------------
-- 9. Row Level Security.
--    Every table is scoped to the calling user's own rows.
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_log   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personal_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.themes         ENABLE ROW LEVEL SECURITY;

-- Helper: force `user_id` to the calling auth.uid() on insert.
CREATE OR REPLACE FUNCTION public.force_user_id()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    new.user_id = auth.uid();
    RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS trg_sessions_user_id           ON public.sessions;
CREATE TRIGGER trg_sessions_user_id BEFORE INSERT ON public.sessions
    FOR EACH ROW EXECUTE FUNCTION public.force_user_id();
DROP TRIGGER IF EXISTS trg_exercise_log_user_id       ON public.exercise_log;
CREATE TRIGGER trg_exercise_log_user_id BEFORE INSERT ON public.exercise_log
    FOR EACH ROW EXECUTE FUNCTION public.force_user_id();
DROP TRIGGER IF EXISTS trg_pr_user_id                 ON public.personal_records;
CREATE TRIGGER trg_pr_user_id BEFORE INSERT ON public.personal_records
    FOR EACH ROW EXECUTE FUNCTION public.force_user_id();
DROP TRIGGER IF EXISTS trg_themes_user_id             ON public.themes;
CREATE TRIGGER trg_themes_user_id BEFORE INSERT ON public.themes
    FOR EACH ROW EXECUTE FUNCTION public.force_user_id();


-- profiles: users manage their own row; readable by self.
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
    FOR SELECT USING (id = auth.uid());
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
    FOR INSERT WITH CHECK (id = auth.uid());
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());
DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;
CREATE POLICY "profiles_delete_own" ON public.profiles
    FOR DELETE USING (id = auth.uid());

-- sessions / exercise_log / personal_records / themes: own rows only.
DROP POLICY IF EXISTS "sessions_select_own" ON public.sessions;
CREATE POLICY "sessions_select_own" ON public.sessions
    FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS "sessions_insert_own" ON public.sessions;
CREATE POLICY "sessions_insert_own" ON public.sessions
    FOR INSERT WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "sessions_update_own" ON public.sessions;
CREATE POLICY "sessions_update_own" ON public.sessions
    FOR UPDATE USING (user_id = auth.uid());
DROP POLICY IF EXISTS "sessions_delete_own" ON public.sessions;
CREATE POLICY "sessions_delete_own" ON public.sessions
    FOR DELETE USING (user_id = auth.uid());

DROP POLICY IF EXISTS "exercise_log_select_own" ON public.exercise_log;
CREATE POLICY "exercise_log_select_own" ON public.exercise_log
    FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS "exercise_log_insert_own" ON public.exercise_log;
CREATE POLICY "exercise_log_insert_own" ON public.exercise_log
    FOR INSERT WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "exercise_log_update_own" ON public.exercise_log;
CREATE POLICY "exercise_log_update_own" ON public.exercise_log
    FOR UPDATE USING (user_id = auth.uid());
DROP POLICY IF EXISTS "exercise_log_delete_own" ON public.exercise_log;
CREATE POLICY "exercise_log_delete_own" ON public.exercise_log
    FOR DELETE USING (user_id = auth.uid());

DROP POLICY IF EXISTS "pr_select_own" ON public.personal_records;
CREATE POLICY "pr_select_own" ON public.personal_records
    FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS "pr_insert_own" ON public.personal_records;
CREATE POLICY "pr_insert_own" ON public.personal_records
    FOR INSERT WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "pr_update_own" ON public.personal_records;
CREATE POLICY "pr_update_own" ON public.personal_records
    FOR UPDATE USING (user_id = auth.uid());
DROP POLICY IF EXISTS "pr_delete_own" ON public.personal_records;
CREATE POLICY "pr_delete_own" ON public.personal_records
    FOR DELETE USING (user_id = auth.uid());


DROP POLICY IF EXISTS "themes_select_own" ON public.themes;
CREATE POLICY "themes_select_own" ON public.themes
    FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS "themes_insert_own" ON public.themes;
CREATE POLICY "themes_insert_own" ON public.themes
    FOR INSERT WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "themes_update_own" ON public.themes;
CREATE POLICY "themes_update_own" ON public.themes
    FOR UPDATE USING (user_id = auth.uid());
DROP POLICY IF EXISTS "themes_delete_own" ON public.themes;
CREATE POLICY "themes_delete_own" ON public.themes
    FOR DELETE USING (user_id = auth.uid());

COMMIT;

-- ============================================================================
-- SUPABASE AUTH NOTES (JWT / Apple / Google OAuth)
-- ----------------------------------------------------------------------------
-- 1. Supabase Auth issues JWTs signed with your project's JWT secret. The
--    `auth.uid()` used in the RLS policies above resolves from the JWT's
--    `sub` claim automatically — no extra lookup needed.
--
-- 2. Enable social logins in the Supabase Dashboard:
--      Authentication → Sign In / Up → Providers
--        * Apple : create a Sign in with Apple credential (Services ID +
--                  private key) in the Apple Developer portal, then paste the
--                  Services ID, Team ID, Key ID and the .p8 key under your
--                  Supabase project. Callback URL:
--                  https://<project-ref>.supabase.co/auth/v1/callback
--        * Google: create an OAuth 2.0 Client ID (Web) in Google Cloud
--                  Console, add the Supabase callback to authorized
--                  redirect URIs, and paste the Client ID + Secret.
--
-- 3. SQL-editor equivalent to pre-register a user (rarely needed; normally the
--    frontend calls `supabase.auth.signInWithOAuth({ provider: 'apple'|'google' })`):
--      select auth.sign_up(...);            -- or handle via SDK
--
-- 4. The `handle_new_user` trigger above ensures a profile row exists the
--    moment any user (email, Google or Apple) is created.
--
-- 5. NEVER commit real service-role keys / JWT secrets — read them from
--    environment variables or the Supabase Dashboard at deploy time.
-- ============================================================================


-- ============================================================
-- ATLAS Calisthenics App — Datenbankschema (PostgreSQL/Supabase)
-- ============================================================

-- Extension fuer UUID und Vektor-Suche
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email           TEXT UNIQUE NOT NULL,
    name            TEXT NOT NULL,
    rolle           TEXT NOT NULL CHECK (rolle IN ('athlet', 'trainer')),
    profilbild_url  TEXT,
    trainings_streak INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- UEBUNGEN (Uebungsdatenbank — Tab 2)
-- ============================================================
CREATE TABLE uebungen (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name                    TEXT NOT NULL,
    kategorie               TEXT NOT NULL CHECK (kategorie IN ('push', 'pull', 'legs', 'core', 'skill')),
    primaere_muskelgruppen  TEXT[] DEFAULT '{}',
    sekundaere_muskelgruppen TEXT[] DEFAULT '{}',
    schwierigkeit           INTEGER CHECK (schwierigkeit BETWEEN 1 AND 10),
    video_url               TEXT,
    thumbnail_url           TEXT,
    beschreibung            TEXT,
    coaching_cues           TEXT[] DEFAULT '{}',
    equipment               TEXT[] DEFAULT '{}',
    ist_isometrisch         BOOLEAN DEFAULT FALSE,
    progression_von         UUID REFERENCES uebungen(id),
    regression_von          UUID REFERENCES uebungen(id),
    erstellt_von            UUID REFERENCES users(id),
    created_at              TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_uebungen_kategorie ON uebungen(kategorie);
CREATE INDEX idx_uebungen_schwierigkeit ON uebungen(schwierigkeit);

-- ============================================================
-- TRAININGSPLAENE
-- ============================================================
CREATE TABLE trainingsplaene (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            TEXT NOT NULL,
    ziel            TEXT,
    dauer_wochen    INTEGER DEFAULT 4,
    phase           TEXT CHECK (phase IN ('hypertrophie', 'kraft', 'skill', 'deload', 'allgemein')),
    erstellt_von    UUID REFERENCES users(id),
    ist_aktiv       BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TRAININGSTAGE (Wochentags-Zuordnung im Plan)
-- ============================================================
CREATE TABLE trainingstage (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plan_id         UUID REFERENCES trainingsplaene(id) ON DELETE CASCADE,
    wochentag       TEXT NOT NULL CHECK (wochentag IN ('mo', 'di', 'mi', 'do', 'fr', 'sa', 'so')),
    fokus           TEXT,  -- z.B. "Push + Core", "Pull + Legs"
    notizen         TEXT,
    reihenfolge     INTEGER DEFAULT 0,
    UNIQUE(plan_id, wochentag)
);

-- ============================================================
-- TAG_UEBUNGEN (Welche Uebungen an welchem Tag)
-- ============================================================
CREATE TABLE tag_uebungen (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tag_id          UUID REFERENCES trainingstage(id) ON DELETE CASCADE,
    uebung_id       UUID REFERENCES uebungen(id),
    reihenfolge     INTEGER DEFAULT 0
);

-- ============================================================
-- SET_VORLAGEN (Soll-Werte pro Uebung im Plan)
-- ============================================================
CREATE TABLE set_vorlagen (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tag_uebung_id       UUID REFERENCES tag_uebungen(id) ON DELETE CASCADE,
    set_nummer          INTEGER NOT NULL,
    soll_reps           INTEGER,
    soll_haltezeit_sek  INTEGER,  -- fuer isometrische Uebungen (Planche, Front Lever)
    soll_rpe            FLOAT,
    pause_sek           INTEGER DEFAULT 90,
    UNIQUE(tag_uebung_id, set_nummer)
);

-- ============================================================
-- TRAININGS_SESSIONS (Logbuch-Eintraege)
-- ============================================================
CREATE TABLE trainings_sessions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id),
    plan_id         UUID REFERENCES trainingsplaene(id),
    datum           TIMESTAMPTZ DEFAULT NOW(),
    dauer_min       FLOAT,
    gesamtvolumen   FLOAT,  -- Summe aller Reps * Sets (oder Haltezeit)
    durchschnitt_rpe FLOAT,
    notizen         TEXT,
    stimmung        INTEGER CHECK (stimmung BETWEEN 1 AND 5),  -- 1=schlecht, 5=super
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sessions_user ON trainings_sessions(user_id);
CREATE INDEX idx_sessions_datum ON trainings_sessions(datum DESC);

-- ============================================================
-- LOG_EINTRAEGE (Einzelne Sets — Ist-Werte)
-- ============================================================
CREATE TABLE log_eintraege (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id      UUID REFERENCES trainings_sessions(id) ON DELETE CASCADE,
    uebung_id       UUID REFERENCES uebungen(id),
    set_nummer      INTEGER NOT NULL,
    ist_reps        INTEGER,
    ist_haltezeit_sek INTEGER,
    ist_rpe         FLOAT CHECK (ist_rpe BETWEEN 1 AND 10),
    ist_gewicht_kg  FLOAT DEFAULT 0,  -- fuer Weighted Calisthenics
    notizen         TEXT,
    timestamp       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_log_session ON log_eintraege(session_id);
CREATE INDEX idx_log_uebung ON log_eintraege(uebung_id);

-- ============================================================
-- FORM_ANALYSEN (Vision AI Form-Check Ergebnisse)
-- ============================================================
CREATE TABLE form_analysen (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                 UUID REFERENCES users(id),
    uebung_id               UUID REFERENCES uebungen(id),
    video_url               TEXT NOT NULL,
    form_score              FLOAT CHECK (form_score BETWEEN 0 AND 100),
    symmetrie_score         FLOAT CHECK (symmetrie_score BETWEEN 0 AND 100),
    gelenkwinkel            JSONB,  -- {"schulter_l": 87.3, "schulter_r": 85.1, ...}
    verbesserungen          TEXT[] DEFAULT '{}',
    annotiertes_video_url   TEXT,
    created_at              TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- WISSENS_EINTRAEGE (Archiv — Tab 3)
-- ============================================================
CREATE TABLE wissens_eintraege (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id),
    typ             TEXT NOT NULL CHECK (typ IN ('plan', 'studie', 'notiz', 'referenz')),
    titel           TEXT NOT NULL,
    inhalt          TEXT,
    tags            TEXT[] DEFAULT '{}',
    quelle_url      TEXT,
    embedding       vector(1536),  -- OpenAI text-embedding-3-small
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_wissen_typ ON wissens_eintraege(typ);
CREATE INDEX idx_wissen_tags ON wissens_eintraege USING GIN(tags);
CREATE INDEX idx_wissen_embedding ON wissens_eintraege USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- ============================================================
-- KI_CHAT_HISTORY (Atlas KI Gespraechsverlauf)
-- ============================================================
CREATE TABLE ki_chat_history (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id),
    rolle           TEXT NOT NULL CHECK (rolle IN ('user', 'assistant')),
    nachricht       TEXT NOT NULL,
    tokens_used     INTEGER DEFAULT 0,
    context_ids     UUID[] DEFAULT '{}',  -- Referenzen auf wissens_eintraege fuer RAG
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chat_user ON ki_chat_history(user_id, created_at DESC);

-- ============================================================
-- VIEWS fuer haeufige Abfragen
-- ============================================================

-- Letzte Session pro User
CREATE VIEW v_letzte_session AS
SELECT DISTINCT ON (user_id)
    ts.*,
    tp.name AS plan_name
FROM trainings_sessions ts
LEFT JOIN trainingsplaene tp ON ts.plan_id = tp.id
ORDER BY user_id, datum DESC;

-- Progressive Overload: Volumen pro Uebung ueber Zeit
CREATE VIEW v_progressive_overload AS
SELECT
    le.uebung_id,
    u.name AS uebung_name,
    ts.user_id,
    DATE(ts.datum) AS training_datum,
    COUNT(*) AS total_sets,
    SUM(COALESCE(le.ist_reps, 0)) AS total_reps,
    SUM(COALESCE(le.ist_haltezeit_sek, 0)) AS total_haltezeit,
    AVG(le.ist_rpe) AS avg_rpe,
    MAX(le.ist_gewicht_kg) AS max_gewicht
FROM log_eintraege le
JOIN trainings_sessions ts ON le.session_id = ts.id
JOIN uebungen u ON le.uebung_id = u.id
GROUP BY le.uebung_id, u.name, ts.user_id, DATE(ts.datum)
ORDER BY training_datum DESC;

-- ============================================================
-- RLS (Row Level Security) fuer Supabase
-- ============================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE trainingsplaene ENABLE ROW LEVEL SECURITY;
ALTER TABLE trainings_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE log_eintraege ENABLE ROW LEVEL SECURITY;
ALTER TABLE form_analysen ENABLE ROW LEVEL SECURITY;
ALTER TABLE wissens_eintraege ENABLE ROW LEVEL SECURITY;
ALTER TABLE ki_chat_history ENABLE ROW LEVEL SECURITY;

-- User sieht nur eigene Daten
CREATE POLICY "users_own_data" ON users FOR ALL USING (auth.uid() = id);
CREATE POLICY "plans_own_data" ON trainingsplaene FOR ALL USING (auth.uid() = erstellt_von);
CREATE POLICY "sessions_own_data" ON trainings_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "form_own_data" ON form_analysen FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "wissen_own_data" ON wissens_eintraege FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "chat_own_data" ON ki_chat_history FOR ALL USING (auth.uid() = user_id);

-- Uebungen sind fuer alle sichtbar (Public Library)
CREATE POLICY "uebungen_public_read" ON uebungen FOR SELECT USING (true);
CREATE POLICY "uebungen_own_write" ON uebungen FOR INSERT WITH CHECK (auth.uid() = erstellt_von);

-- ============================================================
-- Anime Quiz — Schema Supabase (beta)
-- Eseguire nell'SQL Editor di Supabase su un progetto nuovo.
-- ============================================================

-- Enum difficoltà
CREATE TYPE difficolta AS ENUM ('facile', 'medio', 'difficile', 'estremo');

-- ── FRANCHISES ──────────────────────────────────────────────
CREATE TABLE franchises (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         text UNIQUE NOT NULL,
  nome         text NOT NULL,
  descrizione  text,
  immagine_url text,
  attivo       boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- ── CHARACTERS ──────────────────────────────────────────────
CREATE TABLE characters (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  franchise_id   uuid NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
  nome_it        text NOT NULL,
  nome_originale text,
  immagine_url   text NOT NULL,
  tipo           text,
  difficolta     difficolta NOT NULL DEFAULT 'medio',
  numero_ordine  int,
  attivo         boolean NOT NULL DEFAULT true
);

CREATE INDEX idx_characters_franchise ON characters(franchise_id);
CREATE UNIQUE INDEX characters_franchise_numero_unique ON characters(franchise_id, numero_ordine)
  WHERE numero_ordine IS NOT NULL;

-- ── PROFILES (estende auth.users) ───────────────────────────
CREATE TABLE profiles (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname   text NOT NULL CHECK (char_length(nickname) BETWEEN 1 AND 20),
  avatar_id  text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (nickname)
);

-- ── USER_STATS ──────────────────────────────────────────────
CREATE TABLE user_stats (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  franchise_id      uuid NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
  difficolta        difficolta NOT NULL,
  partite_giocate   int NOT NULL DEFAULT 0 CHECK (partite_giocate >= 0),
  risposte_corrette int NOT NULL DEFAULT 0 CHECK (risposte_corrette >= 0),
  domande_totali    int NOT NULL DEFAULT 0 CHECK (domande_totali >= 0),
  record_punteggio  int NOT NULL DEFAULT 0 CHECK (record_punteggio >= 0),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, franchise_id, difficolta)
);

CREATE INDEX idx_user_stats_record ON user_stats(record_punteggio DESC);

-- ── CHARACTER_ERRORS ────────────────────────────────────────
CREATE TABLE character_errors (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  character_id uuid NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  volte_visto  int NOT NULL DEFAULT 0,
  volte_errato int NOT NULL DEFAULT 0,
  UNIQUE (user_id, character_id)
);

-- ============================================================
-- Row Level Security
-- ============================================================

ALTER TABLE franchises ENABLE ROW LEVEL SECURITY;
ALTER TABLE characters  ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats  ENABLE ROW LEVEL SECURITY;
ALTER TABLE character_errors ENABLE ROW LEVEL SECURITY;

-- Franchises e characters: lettura pubblica
CREATE POLICY "franchises leggibili da tutti"
  ON franchises FOR SELECT USING (true);
CREATE POLICY "characters leggibili da tutti"
  ON characters FOR SELECT USING (true);

-- Profiles: ogni utente gestisce il proprio; tutti gli autenticati possono leggere
-- (necessario per mostrare nickname/avatar nella classifica globale)
CREATE POLICY "profilo proprio - insert" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profilo proprio - update" ON profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profili leggibili da autenticati" ON profiles
  FOR SELECT TO authenticated USING (true);

-- User stats: scrittura solo propria, lettura globale per la classifica
CREATE POLICY "stats proprie - insert/update/delete" ON user_stats
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "stats globali - select" ON user_stats
  FOR SELECT TO authenticated USING (true);

-- Character errors: scrittura solo propria, lettura globale per pokémon più difficili
CREATE POLICY "errori propri - insert/update/delete" ON character_errors
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "errori globali - select" ON character_errors
  FOR SELECT TO authenticated USING (true);

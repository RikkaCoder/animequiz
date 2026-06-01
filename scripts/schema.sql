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

-- ── QUIZ_ATTEMPTS (log append-only + chiave di idempotenza) ──
-- id = attempt_id generato dal client: garantisce che un retry della
-- stessa partita non venga conteggiato due volte.
CREATE TABLE quiz_attempts (
  id           uuid PRIMARY KEY,
  user_id      uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  franchise_id uuid NOT NULL REFERENCES franchises(id) ON DELETE CASCADE,
  difficolta   difficolta NOT NULL,
  domande      int NOT NULL CHECK (domande > 0),
  corrette     int NOT NULL CHECK (corrette >= 0),
  punteggio    int NOT NULL CHECK (punteggio >= 0),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_quiz_attempts_user ON quiz_attempts(user_id, created_at DESC);

-- ============================================================
-- Row Level Security
-- ============================================================

ALTER TABLE franchises ENABLE ROW LEVEL SECURITY;
ALTER TABLE characters  ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats  ENABLE ROW LEVEL SECURITY;
ALTER TABLE character_errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;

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

-- User stats: SOLA lettura globale (per la classifica). La scrittura avviene
-- esclusivamente tramite la RPC salva_partita (SECURITY DEFINER) — nessuna
-- policy di INSERT/UPDATE diretta dal client (lockdown anti-corruzione).
CREATE POLICY "stats globali - select" ON user_stats
  FOR SELECT TO authenticated USING (true);

-- Character errors: SOLA lettura globale (pokémon più difficili). Scrittura solo via RPC.
CREATE POLICY "errori globali - select" ON character_errors
  FOR SELECT TO authenticated USING (true);

-- Quiz attempts: lettura solo delle proprie partite. Scrittura solo via RPC.
CREATE POLICY "attempts propri - select" ON quiz_attempts
  FOR SELECT USING (auth.uid() = user_id);

-- ============================================================
-- RPC: salva_partita
-- Salvataggio atomico + idempotente di una partita. In un'unica transazione:
--   1. registra l'attempt (quiz_attempts.id = attempt_id client → idempotenza)
--   2. aggiorna l'aggregato user_stats
--   3. aggiorna character_errors
-- L'utente è derivato da auth.uid(): il client non può scrivere per altri.
-- SECURITY DEFINER: bypassa le RLS (le tabelle non hanno policy di write).
-- ============================================================
CREATE OR REPLACE FUNCTION salva_partita(
  p_attempt_id   uuid,
  p_franchise_id uuid,
  p_difficolta   difficolta,
  p_risposte     jsonb
)
RETURNS user_stats
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid       uuid := auth.uid();
  v_n         int;
  v_domande   int;
  v_corrette  int;
  v_inserted  int;
  v_owner     uuid;
  v_stats     user_stats;
BEGIN
  -- 1. Autenticazione obbligatoria
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Utente non autenticato' USING errcode = '28000';
  END IF;

  -- 2. Validazione struttura di p_risposte
  IF p_attempt_id IS NULL THEN
    RAISE EXCEPTION 'attempt_id mancante' USING errcode = '22023';
  END IF;
  IF p_risposte IS NULL OR jsonb_typeof(p_risposte) <> 'array' THEN
    RAISE EXCEPTION 'p_risposte deve essere un array' USING errcode = '22023';
  END IF;

  v_n := jsonb_array_length(p_risposte);
  IF v_n = 0 THEN
    RAISE EXCEPTION 'p_risposte non puo'' essere vuoto' USING errcode = '22023';
  END IF;
  IF v_n > 1000 THEN
    RAISE EXCEPTION 'Troppe risposte (max 1000)' USING errcode = '22023';
  END IF;

  -- Ogni elemento deve avere character_id (uuid valido) e corretto (boolean)
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(p_risposte) e
    WHERE jsonb_typeof(e->'corretto') <> 'boolean'
       OR e->>'character_id' IS NULL
       OR e->>'character_id' !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  ) THEN
    RAISE EXCEPTION 'Elemento risposta malformato (character_id/corretto)' USING errcode = '22023';
  END IF;

  -- 3. Ogni character_id deve esistere ED appartenere a p_franchise_id
  IF EXISTS (
    SELECT 1
    FROM (SELECT DISTINCT (e->>'character_id')::uuid AS cid
          FROM jsonb_array_elements(p_risposte) e) s
    LEFT JOIN characters c ON c.id = s.cid AND c.franchise_id = p_franchise_id
    WHERE c.id IS NULL
  ) THEN
    RAISE EXCEPTION 'character_id non valido per il franchise indicato' USING errcode = '22023';
  END IF;

  v_domande  := v_n;
  v_corrette := (
    SELECT count(*) FROM jsonb_array_elements(p_risposte) e
    WHERE (e->>'corretto')::boolean IS TRUE
  );

  -- 4. IDEMPOTENZA: inserisci l'attempt; se l'id esiste già non incrementare nulla.
  INSERT INTO quiz_attempts (id, user_id, franchise_id, difficolta, domande, corrette, punteggio)
  VALUES (p_attempt_id, v_uid, p_franchise_id, p_difficolta, v_domande, v_corrette, v_corrette)
  ON CONFLICT (id) DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  IF v_inserted = 0 THEN
    -- Replay: l'attempt era già stato registrato.
    SELECT user_id INTO v_owner FROM quiz_attempts WHERE id = p_attempt_id;
    IF v_owner IS DISTINCT FROM v_uid THEN
      RAISE EXCEPTION 'attempt_id appartiene a un altro utente' USING errcode = '42501';
    END IF;
    -- Ritorna le stats correnti SENZA reincrementare.
    SELECT * INTO v_stats FROM user_stats
      WHERE user_id = v_uid AND franchise_id = p_franchise_id AND difficolta = p_difficolta;
    RETURN v_stats;
  END IF;

  -- 5. Prima esecuzione: aggiorna l'aggregato user_stats (upsert atomico).
  INSERT INTO user_stats (
    user_id, franchise_id, difficolta,
    partite_giocate, risposte_corrette, domande_totali, record_punteggio, updated_at
  )
  VALUES (
    v_uid, p_franchise_id, p_difficolta,
    1, v_corrette, v_domande, v_corrette, now()
  )
  ON CONFLICT (user_id, franchise_id, difficolta) DO UPDATE SET
    partite_giocate   = user_stats.partite_giocate + 1,
    risposte_corrette = user_stats.risposte_corrette + EXCLUDED.risposte_corrette,
    domande_totali    = user_stats.domande_totali + EXCLUDED.domande_totali,
    record_punteggio  = GREATEST(user_stats.record_punteggio, EXCLUDED.record_punteggio),
    updated_at        = now()
  RETURNING * INTO v_stats;

  -- 6. character_errors: aggrega per character (gestisce ripetizioni) e upsert atomico.
  INSERT INTO character_errors (user_id, character_id, volte_visto, volte_errato)
  SELECT
    v_uid,
    (e->>'character_id')::uuid,
    count(*),
    count(*) FILTER (WHERE (e->>'corretto')::boolean IS NOT TRUE)
  FROM jsonb_array_elements(p_risposte) e
  GROUP BY (e->>'character_id')::uuid
  ON CONFLICT (user_id, character_id) DO UPDATE SET
    volte_visto  = character_errors.volte_visto  + EXCLUDED.volte_visto,
    volte_errato = character_errors.volte_errato + EXCLUDED.volte_errato;

  RETURN v_stats;
END;
$$;

-- Permessi: solo gli utenti autenticati possono eseguire la RPC.
REVOKE ALL ON FUNCTION salva_partita(uuid, uuid, difficolta, jsonb) FROM public;
GRANT EXECUTE ON FUNCTION salva_partita(uuid, uuid, difficolta, jsonb) TO authenticated;

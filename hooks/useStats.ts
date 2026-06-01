import { useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { mapUserStats } from '@/lib/mappers';
import type { AnswerResult, Difficolta, UserStats } from '@/types';

async function currentUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

interface SaveResultArgs {
  attemptId: string;
  franchiseId: string;
  difficolta: Difficolta;
  risposte: AnswerResult[];
}

export function useStats() {
  /**
   * Salva la partita in un'unica transazione atomica e idempotente lato DB
   * (RPC salva_partita). L'attemptId rende sicuro il retry: reinviare la stessa
   * partita non incrementa le statistiche due volte.
   */
  const salvaPartita = useCallback(
    async ({ attemptId, franchiseId, difficolta, risposte }: SaveResultArgs) => {
      const { error } = await supabase.rpc('salva_partita', {
        p_attempt_id: attemptId,
        p_franchise_id: franchiseId,
        p_difficolta: difficolta,
        p_risposte: risposte.map((r) => ({
          character_id: r.characterId,
          corretto: r.corretto,
        })),
      });
      if (error) throw error;
    },
    []
  );

  const leggiStats = useCallback(async (): Promise<UserStats[]> => {
    const userId = await currentUserId();
    if (!userId) return [];
    const { data } = await supabase
      .from('user_stats')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    return (data ?? []).map(mapUserStats);
  }, []);

  const leggiTopErrori = useCallback(
    async (limit = 5): Promise<{ characterId: string; nomeIt: string; errori: number; visti: number }[]> => {
      const userId = await currentUserId();
      if (!userId) return [];

      const { data: errors } = await supabase
        .from('character_errors')
        .select('character_id, volte_errato, volte_visto')
        .eq('user_id', userId)
        .gt('volte_errato', 0)
        .order('volte_errato', { ascending: false })
        .limit(limit);

      if (!errors?.length) return [];

      const ids = errors.map((e) => e.character_id);
      const { data: chars } = await supabase
        .from('characters')
        .select('id, nome_it')
        .in('id', ids);

      const nameMap = new Map(chars?.map((c) => [c.id, c.nome_it]) ?? []);

      return errors.map((row) => ({
        characterId: row.character_id,
        nomeIt: nameMap.get(row.character_id) ?? '—',
        errori: row.volte_errato,
        visti: row.volte_visto,
      }));
    },
    []
  );

  return { salvaPartita, leggiStats, leggiTopErrori };
}

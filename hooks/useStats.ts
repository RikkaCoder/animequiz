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
      const { data } = await supabase.rpc('top_errori_utente', { p_limit: limit });
      if (!data?.length) return [];
      return data.map((row) => ({
        characterId: row.character_id,
        nomeIt: row.nome_it,
        errori: row.volte_errato,
        visti: row.volte_visto,
      }));
    },
    []
  );

  return { salvaPartita, leggiStats, leggiTopErrori };
}

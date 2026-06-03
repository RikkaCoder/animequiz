/**
 * Schermata Impostazioni Partita: scelta generazione (solo Pokémon),
 * difficoltà e numero domande, poi costruisce il quiz e naviga alla partita.
 */
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PixelButton } from '@/components/PixelButton';
import { getCharactersByFranchise } from '@/lib/characters';
import { buildQuiz, filtraPerDifficolta, poolSufficiente } from '@/utils/difficulty';
import { useQuizStore } from '@/store/quizStore';
import { QUIZ_LENGTHS, DEFAULT_QUIZ_LENGTH } from '@/constants/config';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { getFranchiseTheme } from '@/constants/franchiseThemes';
import { GENERAZIONI, getNumeroGenerazione } from '@/constants/generazioni';
import type { Character, Difficolta } from '@/types';

const DIFFICOLTA: Difficolta[] = ['facile', 'medio', 'difficile', 'estremo'];

export default function ImpostazioniScreen() {
  const { franchiseId, franchiseSlug } = useLocalSearchParams<{ franchiseId: string; franchiseSlug: string }>();
  const router = useRouter();
  const initQuiz = useQuizStore((s) => s.initQuiz);
  const theme = getFranchiseTheme(franchiseSlug);

  const [difficolta, setDifficolta] = useState<Difficolta>('medio');
  const [numero, setNumero] = useState<number | null>(DEFAULT_QUIZ_LENGTH);
  const [busy, setBusy] = useState(false);

  // Pool personaggi (caricato in background subito dopo il mount)
  const [personaggi, setPersonaggi] = useState<Character[]>([]);
  const [caricandoPersonaggi, setCaricandoPersonaggi] = useState(true);

  // Generazioni (solo Pokémon): derivate dal pool una volta caricato
  const [generazioniDisponibili, setGenerazioniDisponibili] = useState<number[]>([]);
  const [generazioniSelezionate, setGenerazioniSelezionate] = useState<number[]>([]);

  useEffect(() => {
    if (!franchiseId) return;
    setCaricandoPersonaggi(true);
    getCharactersByFranchise(franchiseId)
      .then((chars) => {
        setPersonaggi(chars);
        if (franchiseSlug === 'pokemon') {
          const genSet = new Set<number>();
          for (const c of chars) {
            if (c.numeroOrdine != null) {
              const g = getNumeroGenerazione(c.numeroOrdine);
              if (g != null) genSet.add(g);
            }
          }
          const gens = Array.from(genSet).sort((a, b) => a - b);
          setGenerazioniDisponibili(gens);
          setGenerazioniSelezionate(gens);
        }
      })
      .catch(() => {
        // Il pool verrà caricato di nuovo in avvia() se necessario
      })
      .finally(() => setCaricandoPersonaggi(false));
  }, [franchiseId, franchiseSlug]);

  function toggleGenerazione(num: number) {
    setGenerazioniSelezionate((prev) => {
      if (prev.includes(num)) {
        if (prev.length === 1) return prev; // almeno 1 deve restare selezionata
        return prev.filter((g) => g !== num);
      }
      return [...prev, num].sort((a, b) => a - b);
    });
  }

  async function avvia() {
    if (!franchiseId) return;
    setBusy(true);
    try {
      // Usa la cache; se non disponibile (fetch fallito), ritenta ora
      let pool: Character[] = personaggi.length > 0
        ? personaggi
        : await getCharactersByFranchise(franchiseId);

      // Filtra per generazione (solo Pokémon con più generazioni disponibili)
      if (franchiseSlug === 'pokemon' && generazioniDisponibili.length > 1) {
        const ranges = GENERAZIONI.filter((g) => generazioniSelezionate.includes(g.numero));
        pool = pool.filter(
          (c) =>
            c.numeroOrdine != null &&
            ranges.some((g) => c.numeroOrdine! >= g.min && c.numeroOrdine! <= g.max)
        );
      }

      // Filtra per difficoltà (replica logica server-side di getCharactersForQuiz)
      pool = filtraPerDifficolta(pool, difficolta);

      if (!poolSufficiente(pool)) {
        Alert.alert(
          'Pochi personaggi',
          'Non ci sono abbastanza personaggi per questa combinazione.\nProva a selezionare più generazioni o una difficoltà diversa.'
        );
        return;
      }

      const n = numero ?? pool.length;
      const questions = buildQuiz(pool, n, difficolta);
      initQuiz({ franchiseId, franchiseSlug: franchiseSlug ?? '', difficolta, numeroDomande: n }, questions);
      router.replace('/quiz');
    } catch (e) {
      Alert.alert('Errore', e instanceof Error ? e.message : 'Riprova');
    } finally {
      setBusy(false);
    }
  }

  const mostraGenerazioni = franchiseSlug === 'pokemon' && (caricandoPersonaggi || generazioniDisponibili.length > 1);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.sfondo }]}>
      {busy && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color={Colors.giallo} />
          <Text style={styles.overlayText}>Carico le domande…</Text>
        </View>
      )}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.primario }]}>Impostazioni</Text>

        {mostraGenerazioni && (
          <>
            <Text style={styles.label}>Generazione</Text>
            {caricandoPersonaggi ? (
              <ActivityIndicator color={theme.primario} style={styles.genLoader} />
            ) : (
              <View style={styles.row}>
                {generazioniDisponibili.map((num) => {
                  const gen = GENERAZIONI.find((g) => g.numero === num)!;
                  return (
                    <Chip
                      key={num}
                      label={gen.label}
                      active={generazioniSelezionate.includes(num)}
                      activeColor={theme.primario}
                      onPress={() => toggleGenerazione(num)}
                    />
                  );
                })}
              </View>
            )}
          </>
        )}

        <Text style={styles.label}>Difficoltà</Text>
        <View style={styles.row}>
          {DIFFICOLTA.map((d) => (
            <Chip key={d} label={d} active={d === difficolta} activeColor={theme.primario} onPress={() => setDifficolta(d)} />
          ))}
        </View>

        <Text style={styles.label}>Numero di domande</Text>
        <View style={styles.row}>
          {QUIZ_LENGTHS.map((n) => (
            <Chip key={n} label={String(n)} active={n === numero} activeColor={theme.primario} onPress={() => setNumero(n)} />
          ))}
          <Chip label="Tutti" active={numero === null} activeColor={theme.primario} onPress={() => setNumero(null)} />
        </View>

        <PixelButton label={busy ? 'Carico…' : 'Inizia'} onPress={avvia} style={{ marginTop: Spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Chip({ label, active, activeColor, onPress }: { label: string; active: boolean; activeColor: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.chip, active && { backgroundColor: activeColor }, pressed && styles.chipPressed]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bluNotte },
  content: { padding: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing.xxl },
  title: { fontSize: Typography.sizes.h1, fontWeight: '800', color: Colors.giallo, marginBottom: Spacing.md },
  label: { color: Colors.bianco, fontWeight: '600', marginTop: Spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  genLoader: { marginTop: Spacing.sm },
  chip: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    backgroundColor: Colors.bianco,
    overflow: 'hidden',
    minWidth: 56,
    alignItems: 'center',
  },
  chipPressed: { opacity: 0.75 },
  chipText: {
    color: Colors.bluNotte,
    fontWeight: '600',
    textTransform: 'capitalize',
    fontSize: Typography.sizes.small,
  },
  chipTextActive: { color: Colors.bluNotte },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  overlayText: { color: Colors.bianco, fontWeight: '600', fontSize: Typography.sizes.body },
});

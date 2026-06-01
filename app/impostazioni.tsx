/**
 * Schermata Impostazioni Partita: scelta difficoltà e numero domande,
 * poi costruisce il quiz e naviga alla schermata di gioco.
 */
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PixelButton } from '@/components/PixelButton';
import { getCharactersForQuiz } from '@/lib/characters';
import { buildQuiz, poolSufficiente } from '@/utils/difficulty';
import { useQuizStore } from '@/store/quizStore';
import { QUIZ_LENGTHS, DEFAULT_QUIZ_LENGTH } from '@/constants/config';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { getFranchiseTheme } from '@/constants/franchiseThemes';
import type { Difficolta } from '@/types';

const DIFFICOLTA: Difficolta[] = ['facile', 'medio', 'difficile', 'estremo'];

export default function ImpostazioniScreen() {
  const { franchiseId, franchiseSlug } = useLocalSearchParams<{ franchiseId: string; franchiseSlug: string }>();
  const router = useRouter();
  const initQuiz = useQuizStore((s) => s.initQuiz);
  const theme = getFranchiseTheme(franchiseSlug);

  const [difficolta, setDifficolta] = useState<Difficolta>('medio');
  const [numero, setNumero] = useState<number | null>(DEFAULT_QUIZ_LENGTH);
  const [busy, setBusy] = useState(false);

  async function avvia() {
    if (!franchiseId) return;
    setBusy(true);
    try {
      const pool = await getCharactersForQuiz(franchiseId, difficolta);
      if (!poolSufficiente(pool)) {
        Alert.alert('Pochi dati', 'Non ci sono abbastanza personaggi per giocare.');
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.sfondo }]}>
      {busy && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color={Colors.giallo} />
          <Text style={styles.overlayText}>Carico le domande…</Text>
        </View>
      )}
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.primario }]}>Impostazioni</Text>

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
      </View>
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
  content: { padding: Spacing.lg, gap: Spacing.sm },
  title: { fontSize: Typography.sizes.h1, fontWeight: '800', color: Colors.giallo, marginBottom: Spacing.md },
  label: { color: Colors.bianco, fontWeight: '600', marginTop: Spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    backgroundColor: Colors.bianco,
    overflow: 'hidden',
    minWidth: 56,
    alignItems: 'center',
  },
  chipActive: { backgroundColor: Colors.giallo },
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

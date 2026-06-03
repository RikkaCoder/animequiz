/**
 * Schermata Risultato. Mostra punteggio, valutazione e riepilogo errori.
 * Salva la partita su Supabase tramite useStats.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { PixelButton } from '@/components/PixelButton';
import { useQuizStore } from '@/store/quizStore';
import { useStats } from '@/hooks/useStats';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { getFranchiseTheme } from '@/constants/franchiseThemes';

function valutazione(pct: number): string {
  if (pct === 100) return 'Maestro Anime!';
  if (pct >= 75) return 'Ottimo allenatore!';
  if (pct >= 50) return 'Non male!';
  return 'Continua ad allenarti!';
}

export default function RisultatoScreen() {
  const router = useRouter();
  const { salvaPartita } = useStats();

  const config = useQuizStore((s) => s.config);
  const theme = getFranchiseTheme(config?.franchiseSlug);
  const questions = useQuizStore((s) => s.questions);
  const risposte = useQuizStore((s) => s.risposte);
  const attemptId = useQuizStore((s) => s.attemptId);
  const reset = useQuizStore((s) => s.reset);

  const punteggio = risposte.filter((r) => r.corretto).length;
  const totale = questions.length;
  const pct = totale > 0 ? Math.round((punteggio / totale) * 100) : 0;
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const scoreScale = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    Animated.spring(scoreScale, {
      toValue: 1,
      friction: 5,
      tension: 200,
      useNativeDriver: true,
    }).start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Salvataggio idempotente: lo stesso attemptId garantisce che un retry
  // non venga conteggiato due volte lato DB.
  const salva = useCallback(() => {
    if (!config || !attemptId) return;
    setSaveStatus('saving');
    salvaPartita({
      attemptId,
      franchiseId: config.franchiseId,
      difficolta: config.difficolta,
      risposte,
    })
      .then(() => setSaveStatus('saved'))
      .catch(() => setSaveStatus('error'));
  }, [config, attemptId, risposte, salvaPartita]);

  useEffect(() => {
    salva();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const errori = risposte
    .filter((r) => !r.corretto)
    .map((r) => questions[r.questionIndex])
    .filter(Boolean);

  function giocaAncora() {
    const cfg = config;
    reset();
    if (cfg) router.replace({ pathname: '/impostazioni', params: { franchiseId: cfg.franchiseId, franchiseSlug: cfg.franchiseSlug } });
    else router.replace('/');
  }

  function home() {
    reset();
    router.replace('/');
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.sfondo }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.titolo, { color: theme.primario }]}>{valutazione(pct)}</Text>
        <Animated.Text style={[styles.punteggio, { color: theme.primario, transform: [{ scale: scoreScale }] }]}>
          {punteggio}/{totale}
        </Animated.Text>
        <Text style={styles.pct}>{pct}% di risposte corrette</Text>

        {saveStatus === 'saving' && (
          <View style={styles.savingBox}>
            <ActivityIndicator size="small" color={Colors.giallo} />
            <Text style={styles.savingText}>Salvataggio in corso…</Text>
          </View>
        )}

        {saveStatus === 'error' && (
          <View style={styles.saveErrorBox}>
            <Text style={styles.saveErrorText}>
              ⚠️ Statistiche non salvate. Controlla la connessione.
            </Text>
            <Pressable
              onPress={salva}
              style={({ pressed }) => [styles.retryBtn, pressed && styles.retryBtnPressed]}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Riprova salvataggio statistiche"
            >
              <Text style={styles.retryLabel}>Riprova salvataggio</Text>
            </Pressable>
          </View>
        )}

        {errori.length > 0 && (
          <View style={styles.erroriBox}>
            <Text style={styles.erroriTitolo}>Da ripassare:</Text>
            {errori.map((q) => (
              <View key={q.character.id} style={styles.erroreRow}>
                <Image source={{ uri: q.character.immagineUrl }} style={styles.erroreImg} contentFit="contain" />
                <Text style={styles.erroreNome}>{q.rispostaCorretta}</Text>
              </View>
            ))}
          </View>
        )}

        <PixelButton label="Gioca ancora" onPress={giocaAncora} style={{ marginTop: Spacing.lg }} />
        <PixelButton label="Home" variant="secondary" onPress={home} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bluNotte },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl, gap: Spacing.sm },
  titolo: { fontSize: Typography.sizes.h1, fontWeight: '800', color: Colors.giallo, textAlign: 'center' },
  punteggio: { fontSize: 48, fontWeight: '800', color: Colors.bianco, textAlign: 'center' },
  pct: { color: Colors.grigioMedio, textAlign: 'center', marginBottom: Spacing.md },
  savingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  savingText: { color: Colors.grigioMedio, fontSize: Typography.sizes.small },
  saveErrorBox: {
    backgroundColor: Colors.sfondoWarn,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  saveErrorText: { color: Colors.arancioWarn, fontSize: Typography.sizes.small, textAlign: 'center' },
  retryBtn: {
    alignSelf: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: Colors.arancioWarn,
    backgroundColor: Colors.sfondoWarn,
    minHeight: 44,
    justifyContent: 'center',
  },
  retryBtnPressed: { opacity: 0.75 },
  retryLabel: { color: Colors.arancioWarn, fontWeight: '700', fontSize: Typography.sizes.small },
  erroriBox: { backgroundColor: Colors.bianco, borderRadius: Radius.lg, padding: Spacing.md, gap: Spacing.sm },
  erroriTitolo: { fontWeight: '700', color: Colors.bluNotte },
  erroreRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  erroreImg: { width: 48, height: 48 },
  erroreNome: { color: Colors.grigioScuro, fontWeight: '600' },
});

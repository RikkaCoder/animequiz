import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CharacterCard } from '@/components/CharacterCard';
import { OptionButton, type OptionState } from '@/components/OptionButton';
import { useQuizStore } from '@/store/quizStore';
import { useSound } from '@/hooks/useSound';
import { FEEDBACK_DELAY_MS } from '@/constants/config';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { getFranchiseTheme } from '@/constants/franchiseThemes';

export default function QuizScreen() {
  const router = useRouter();
  const { playCorrect, playWrong } = useSound();

  const config = useQuizStore((s) => s.config);
  const theme = getFranchiseTheme(config?.franchiseSlug);
  const questions = useQuizStore((s) => s.questions);
  const currentIndex = useQuizStore((s) => s.currentIndex);
  const answer = useQuizStore((s) => s.answer);
  const next = useQuizStore((s) => s.next);
  const reset = useQuizStore((s) => s.reset);

  const [scelto, setScelto] = useState<string | null>(null);
  const q = questions[currentIndex];

  useEffect(() => {
    if (questions.length === 0) router.replace('/');
  }, [questions.length, router]);

  if (!q) return null;

  function handleEsci() {
    const esci = () => { reset(); router.replace('/'); };

    if (Platform.OS === 'web') {
      // Alert.alert con più bottoni non è affidabile su react-native-web:
      // usa la conferma nativa del browser.
      if (window.confirm('Vuoi davvero uscire? I progressi non verranno salvati.')) {
        esci();
      }
      return;
    }

    Alert.alert(
      'Abbandona partita',
      'Vuoi davvero uscire? I progressi non verranno salvati.',
      [
        { text: 'Continua', style: 'cancel' },
        { text: 'Esci', style: 'destructive', onPress: esci },
      ]
    );
  }

  function statoOpzione(label: string): OptionState {
    if (!scelto) return 'neutro';
    if (label === q.rispostaCorretta) return 'corretto';
    if (label === scelto) return 'errato';
    return 'neutro';
  }

  function handleAnswer(label: string) {
    if (scelto) return;
    setScelto(label);
    answer(label);
    const corretto = label === q.rispostaCorretta;
    void (corretto ? playCorrect() : playWrong());

    setTimeout(() => {
      setScelto(null);
      if (currentIndex + 1 >= questions.length) {
        next();
        router.replace('/risultato');
      } else {
        next();
      }
    }, FEEDBACK_DELAY_MS);
  }

  const progresso = questions.length > 0 ? (currentIndex + 1) / questions.length : 0;

  const progressAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progresso,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [progresso]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.sfondo }]}>
      <View style={styles.header}>
        <Pressable
          onPress={handleEsci}
          style={({ pressed }) => [styles.esciBtn, pressed && styles.esciPressed]}
          hitSlop={16}
          accessibilityRole="button"
          accessibilityLabel="Esci dalla partita"
        >
          <Text style={styles.esciLabel}>✕</Text>
        </Pressable>
        <Text style={[styles.counter, { color: theme.primario }]}>{currentIndex + 1} / {questions.length}</Text>
        <View style={styles.esciBtn} />
      </View>

      <View style={styles.progressBarBg}>
        <Animated.View style={[styles.progressBarFill, {
          width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          backgroundColor: theme.primario,
        }]} />
      </View>

      <View style={styles.content}>
        <CharacterCard immagineUrl={q.character.immagineUrl} nome={q.rispostaCorretta} />

        <Text style={styles.domanda}>Chi è questo personaggio?</Text>

        <View style={styles.grid}>
          {q.opzioni.map((opt) => (
            <View key={opt} style={styles.cell}>
              <OptionButton
                label={opt}
                state={statoOpzione(opt)}
                disabled={!!scelto}
                onPress={() => handleAnswer(opt)}
              />
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bluNotte },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  esciBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  esciPressed: { opacity: 0.6 },
  esciLabel: { color: Colors.bianco, fontSize: 24, fontWeight: '700' },
  counter: { color: Colors.giallo, fontWeight: '700', fontSize: Typography.sizes.body },
  progressBarBg: {
    height: 4,
    backgroundColor: Colors.grigioScuro,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 4,
    backgroundColor: Colors.giallo,
    borderRadius: Radius.full,
  },
  content: { flex: 1, padding: Spacing.lg, gap: Spacing.lg },
  domanda: {
    color: Colors.bianco,
    textAlign: 'center',
    fontSize: Typography.sizes.body,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  cell: { width: '48%' },
});

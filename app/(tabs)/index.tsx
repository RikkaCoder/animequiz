/**
 * Schermata Home. Mostra i franchise disponibili.
 * e avvia il flusso di impostazione partita.
 */
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { PixelButton } from '@/components/PixelButton';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { getFranchisesAttivi } from '@/lib/characters';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { getFranchiseTheme } from '@/constants/franchiseThemes';
import type { Franchise } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const [franchises, setFranchises] = useState<Franchise[]>([]);
  const [loading, setLoading] = useState(true);
  const [errore, setErrore] = useState(false);

  function carica() {
    setErrore(false);
    setLoading(true);
    getFranchisesAttivi()
      .then(setFranchises)
      .catch(() => setErrore(true))
      .finally(() => setLoading(false));
  }

  useEffect(() => { carica(); }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Anime Quiz</Text>
        <Text style={styles.subtitle}>Indovina il personaggio!</Text>

        {loading ? (
          <LoadingSpinner />
        ) : errore ? (
          <View style={styles.erroreBox}>
            <Text style={styles.erroreEmoji}>⚠️</Text>
            <Text style={styles.erroreText}>Impossibile caricare i contenuti.</Text>
            <Text style={styles.erroreHint}>Controlla la connessione e riprova.</Text>
            <PixelButton label="Riprova" onPress={carica} />
          </View>
        ) : franchises.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>🎮</Text>
            <Text style={styles.emptyTitle}>Nessun contenuto disponibile</Text>
            <Text style={styles.emptyText}>Torna più tardi, stiamo aggiungendo nuovi franchise!</Text>
          </View>
        ) : (
          franchises.map((f) => {
            const theme = getFranchiseTheme(f.slug);
            return (
              <View key={f.id} style={[styles.franchiseCard, { backgroundColor: theme.card }]}>
                <Text style={styles.franchiseEmoji}>{theme.emoji}</Text>
                <Text style={[styles.franchiseName, { color: theme.testoCard }]}>{f.nome}</Text>
                <PixelButton
                  label="Gioca"
                  onPress={() =>
                    router.push({
                      pathname: '/impostazioni',
                      params: { franchiseId: f.id, franchiseSlug: f.slug },
                    })
                  }
                />
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bluNotte },
  content: { padding: Spacing.lg, gap: Spacing.md },
  title: {
    fontSize: Typography.sizes.h1,
    fontWeight: '800',
    color: Colors.giallo,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.sizes.small,
    color: Colors.grigioMedio,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  info: { color: Colors.bianco, textAlign: 'center' },
  erroreBox: { alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.lg },
  erroreEmoji: { fontSize: 36 },
  erroreText: { color: Colors.rossoErrore, textAlign: 'center', fontWeight: '700', fontSize: Typography.sizes.body },
  erroreHint: { color: Colors.rossoErrore, textAlign: 'center', fontSize: Typography.sizes.small, marginBottom: Spacing.xs },
  emptyBox: { alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xl },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { color: Colors.bianco, fontWeight: '700', fontSize: Typography.sizes.h3, textAlign: 'center' },
  emptyText: { color: Colors.grigioMedio, textAlign: 'center', fontSize: Typography.sizes.small },
  franchiseCard: {
    borderRadius: 16,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  franchiseEmoji: {
    fontSize: 48,
    textAlign: 'center',
  },
  franchiseName: {
    fontSize: Typography.sizes.h2,
    fontWeight: '800',
    textAlign: 'center',
  },
});

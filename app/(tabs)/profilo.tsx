import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PixelButton } from '@/components/PixelButton';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { AVATAR_EMOJI } from '@/constants/config';
import { Colors, Spacing, Typography } from '@/constants/theme';

export default function ProfiloScreen() {
  const { signOut } = useAuth();
  const { profile } = useProfile();

  function handleSignOut() {
    Alert.alert(
      'Esci',
      'Sei sicuro di voler uscire?',
      [
        { text: 'Annulla', style: 'cancel' },
        { text: 'Esci', style: 'destructive', onPress: () => signOut() },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Profilo</Text>

        {profile && (
          <View style={styles.card}>
            <Text style={styles.avatar}>{AVATAR_EMOJI[profile.avatarId] ?? '❓'}</Text>
            <Text style={styles.nickname}>{profile.nickname}</Text>
          </View>
        )}

        <PixelButton label="Esci" variant="secondary" onPress={handleSignOut} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bluNotte },
  content: { padding: Spacing.lg, gap: Spacing.md },
  title: { fontSize: Typography.sizes.h1, fontWeight: '800', color: Colors.giallo },
  card: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  avatar: { fontSize: 64 },
  nickname: { fontSize: Typography.sizes.h2, fontWeight: '700', color: Colors.bianco },
});

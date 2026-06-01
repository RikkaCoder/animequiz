import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ProfileProvider } from '@/contexts/ProfileContext';
import { useProfile } from '@/hooks/useProfile';
import { PixelButton } from '@/components/PixelButton';
import { Colors, Spacing, Typography } from '@/constants/theme';

function NavigationGuard() {
  const { isAuthenticated, loading: authLoading, isPasswordRecovery } = useAuth();
  const { profile, loading: profileLoading, errore: erroreProfile, ricarica } = useProfile();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (authLoading || profileLoading) return;
    // Errore rete: non toccare il routing, l'utente vedrà la schermata di retry
    if (erroreProfile) return;

    const inAuth = segments[0] === 'auth';
    const inOnboarding = segments[0] === 'onboarding';

    if (isPasswordRecovery) {
      if ((segments[1] as string) !== 'reset-password') {
        router.replace('/auth/reset-password');
      }
      return;
    }

    if (!isAuthenticated) {
      if (!inAuth) router.replace('/auth/login');
    } else if (!profile) {
      // Solo onboarding se il profilo è genuinamente assente (non errore rete)
      if (!inOnboarding) router.replace('/onboarding');
    } else {
      if (inAuth || inOnboarding) router.replace('/');
    }
  }, [isAuthenticated, authLoading, profile, profileLoading, erroreProfile, isPasswordRecovery, segments, router]);

  // Errore rete nel caricamento profilo: schermata dedicata con retry
  if (isAuthenticated && !profileLoading && erroreProfile) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar style="light" />
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorTitle}>Impossibile caricare il profilo</Text>
        <Text style={styles.errorText}>Controlla la connessione e riprova.</Text>
        <PixelButton label="Riprova" onPress={ricarica} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="impostazioni" options={{ presentation: 'card' }} />
        <Stack.Screen name="quiz" options={{ gestureEnabled: false }} />
        <Stack.Screen name="risultato" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    backgroundColor: Colors.bluNotte,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  errorEmoji: { fontSize: 48 },
  errorTitle: {
    color: Colors.bianco,
    fontWeight: '700',
    fontSize: Typography.sizes.h2,
    textAlign: 'center',
  },
  errorText: {
    color: Colors.grigioMedio,
    textAlign: 'center',
    fontSize: Typography.sizes.small,
    marginBottom: Spacing.sm,
  },
});

export default function RootLayout() {
  return (
    <AuthProvider>
      <ProfileProvider>
        <NavigationGuard />
      </ProfileProvider>
    </AuthProvider>
  );
}

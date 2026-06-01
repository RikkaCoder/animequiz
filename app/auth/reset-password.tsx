import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PixelButton } from '@/components/PixelButton';
import { useAuth } from '@/hooks/useAuth';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export default function ResetPasswordScreen() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [conferma, setConferma] = useState('');
  const [busy, setBusy] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSalva() {
    if (password.length < 6) { setErrore('La password deve avere almeno 6 caratteri.'); return; }
    if (password !== conferma) { setErrore('Le password non coincidono.'); return; }
    setErrore(null);
    setBusy(true);
    try {
      await updatePassword(password);
      setSuccess(true);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Errore durante il salvataggio';
      setErrore(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Nuova password</Text>

        {success ? (
          <Text style={styles.success}>
            Password aggiornata! Torna all'app per continuare a giocare.
          </Text>
        ) : (
          <>
            <TextInput
              style={styles.input}
              placeholder="Nuova password"
              placeholderTextColor={Colors.grigioMedio}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <TextInput
              style={styles.input}
              placeholder="Conferma password"
              placeholderTextColor={Colors.grigioMedio}
              secureTextEntry
              value={conferma}
              onChangeText={setConferma}
            />
            {errore && <Text style={styles.errore}>{errore}</Text>}
            <PixelButton
              label={busy ? 'Salvo…' : 'Salva password'}
              onPress={handleSalva}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bluNotte },
  content: { flex: 1, justifyContent: 'center', padding: Spacing.lg, gap: Spacing.md },
  title: {
    fontSize: Typography.sizes.h1,
    fontWeight: '800',
    color: Colors.giallo,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  input: {
    backgroundColor: Colors.bianco,
    borderRadius: Radius.md,
    padding: Spacing.md,
    fontSize: Typography.sizes.body,
    color: Colors.grigioScuro,
  },
  errore: {
    color: Colors.rossoErrore,
    textAlign: 'center',
    fontSize: Typography.sizes.small,
  },
  success: {
    color: Colors.verde,
    textAlign: 'center',
    fontSize: Typography.sizes.body,
    lineHeight: 24,
  },
});

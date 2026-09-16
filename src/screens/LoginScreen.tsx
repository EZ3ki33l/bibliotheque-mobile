import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { authClient } from '../lib/auth-client';
import { ErrorMessage } from '../components/ErrorMessage';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { colors, radius, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

/**
 * Connexion par courriel (better-auth). Échec affiché de façon générique :
 * on ne dit pas si le courriel existe (énumération de comptes), même règle
 * que `frontend/src/pages/LoginPage.tsx`.
 */
export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit() {
    setError(null);
    setPending(true);
    const { error: signInError } = await authClient.signIn.email({
      email: email.trim(),
      password,
    });
    setPending(false);

    if (signInError) {
      setError('Email ou mot de passe incorrect');
      return;
    }

    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <PageHeader
        title="Connexion"
        description="Un compte ouvre les révisions et les épreuves. Le catalogue se parcourt sans compte."
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        placeholderTextColor={colors.muted}
        secureTextEntry
        autoComplete="current-password"
        value={password}
        onChangeText={setPassword}
      />
      {error ? <ErrorMessage>{error}</ErrorMessage> : null}
      <Button onPress={handleSubmit} loading={pending} style={styles.submit}>
        Se connecter
      </Button>
      <Pressable onPress={() => navigation.replace('Register')}>
        <Text style={styles.link}>Pas encore de compte ? Créer un compte</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl, gap: spacing.md, backgroundColor: colors.background },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.md,
    color: colors.text,
    ...typography.body,
  },
  submit: { marginTop: spacing.sm },
  link: { color: colors.muted, textAlign: 'center', marginTop: spacing.md, fontSize: 13 },
});

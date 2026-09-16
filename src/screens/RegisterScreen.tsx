import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { authClient } from '../lib/auth-client';
import { ErrorMessage } from '../components/ErrorMessage';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { colors, radius, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

/** Inscription par courriel (better-auth) — le mot de passe est hashé côté serveur. */
export function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit() {
    setError(null);
    setPending(true);
    const { error: signUpError } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
    });
    setPending(false);

    if (signUpError) {
      setError(signUpError.message ?? 'Impossible de créer le compte');
      return;
    }

    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <PageHeader title="Créer un compte" description="Ouvre les révisions et les épreuves." />
      <TextInput
        style={styles.input}
        placeholder="Nom"
        placeholderTextColor={colors.muted}
        autoComplete="name"
        value={name}
        onChangeText={setName}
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
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
      />
      {error ? <ErrorMessage>{error}</ErrorMessage> : null}
      <Button onPress={handleSubmit} loading={pending} style={styles.submit}>
        Créer le compte
      </Button>
      <Pressable onPress={() => navigation.replace('Login')}>
        <Text style={styles.link}>Déjà un compte ? Se connecter</Text>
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

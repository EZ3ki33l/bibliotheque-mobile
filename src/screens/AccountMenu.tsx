import { StyleSheet, Text, View } from 'react-native';
import type { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import { authClient } from '../lib/auth-client';
import { Loading } from '../components/Loading';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { colors, radius, spacing, typography } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = {
  navigation: NavigationContainerRefWithCurrent<RootStackParamList>;
  onDismiss: () => void;
};

/**
 * Contenu du panneau « Plus » (voir `AppTabBar`) : compte, révisions,
 * déconnexion — équivalent du bloc compte + `LIBRARY_NAV_SIGNED_IN` du
 * panneau « Plus » web (`AppBottomNav.tsx`), sans la partie admin.
 *
 * `useSession()` sert uniquement à l'affichage ici : ce n'est pas une garde
 * d'accès, voir la même remarque dans `frontend/src/lib/auth.ts`.
 */
export function AccountMenu({ navigation, onDismiss }: Props) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <Loading />;
  }

  if (!session?.user) {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>Compte</Text>
        <Text style={styles.description}>Connecte-toi pour accéder à tes révisions.</Text>
        <Button
          onPress={() => {
            onDismiss();
            navigation.navigate('Login');
          }}
        >
          Se connecter
        </Button>
      </View>
    );
  }

  const initial = session.user.email.charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      <Card style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.email}>{session.user.email}</Text>
      </Card>
      <Button
        variant="secondary"
        onPress={() => {
          onDismiss();
          navigation.navigate('Review');
        }}
      >
        Mes révisions
      </Button>
      <Button
        variant="danger"
        onPress={async () => {
          await authClient.signOut();
          onDismiss();
          navigation.navigate('StacksList');
        }}
      >
        Se déconnecter
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  heading: { color: colors.text, ...typography.heading, fontSize: 18 },
  description: { color: colors.muted, ...typography.body },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  email: { color: colors.text, ...typography.body, flexShrink: 1 },
});

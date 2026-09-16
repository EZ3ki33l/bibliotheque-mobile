import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { authClient } from '../lib/auth-client';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { colors, layout, radius, spacing, typography } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

/**
 * Accueil public : oriente vers les deux usages disponibles côté mobile
 * (parcourir, chercher) — équivalent de `HomePage.tsx` web, sans la 3ᵉ porte
 * « À propos » (pas d'écran correspondant ici).
 */
export function HomeScreen({ navigation }: Props) {
  const { data: session, isPending } = authClient.useSession();
  const isSignedIn = Boolean(session?.user);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Bibliothèque d’apprentissage</Text>
        <Text style={styles.title}>
          Apprendre par <Text style={styles.titleBrand}>parcours</Text> et fiches.
        </Text>
        <Text style={styles.description}>
          Des parcours (stacks) à explorer, des fiches à lire, des examens de compréhension et des
          révisions espacées. Le catalogue se parcourt sans compte ; un compte ouvre examens et
          révisions.
        </Text>
        <View style={styles.actions}>
          <Button onPress={() => navigation.navigate('StacksList')} style={styles.action}>
            Parcourir le catalogue
          </Button>
          {isPending ? null : isSignedIn ? (
            <Button variant="secondary" onPress={() => navigation.navigate('Review')} style={styles.action}>
              Révisions
            </Button>
          ) : (
            <Button variant="secondary" onPress={() => navigation.navigate('Register')} style={styles.action}>
              Créer un compte
            </Button>
          )}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Vue d’ensemble</Text>
      <Card onPress={() => navigation.navigate('StacksList')} style={styles.door}>
        <Text style={styles.doorTitle}>Parcourir les stacks</Text>
        <Text style={styles.doorBody}>Le catalogue se parcourt par parcours, puis par catégorie. Sans compte.</Text>
      </Card>
      <Card onPress={() => navigation.navigate('Search')} style={styles.door}>
        <Text style={styles.doorTitle}>Rechercher une fiche</Text>
        <Text style={styles.doorBody}>Recherche par titre, résumé ou étiquette, sans parcourir tout l’arbre.</Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: layout.contentMaxWidth,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  kicker: { color: colors.brand, fontSize: 12, fontWeight: '700', letterSpacing: 1.5, marginBottom: spacing.sm },
  title: { color: colors.text, fontSize: 28, fontWeight: '700', letterSpacing: -0.5, lineHeight: 34 },
  titleBrand: { color: colors.brand },
  description: { color: colors.muted, ...typography.body, marginTop: spacing.md, lineHeight: 22 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  action: { flexGrow: 1 },
  sectionTitle: { color: colors.text, ...typography.heading, fontSize: 17, marginBottom: spacing.xs },
  door: { gap: spacing.xs },
  doorTitle: { color: colors.text, fontWeight: '600', fontSize: 15 },
  doorBody: { color: colors.muted, ...typography.small },
});

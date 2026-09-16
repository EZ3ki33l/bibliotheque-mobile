import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { getCategoryBySlugs, type CategoryDetail } from '../lib/stacks';
import { Loading } from '../components/Loading';
import { ErrorMessage } from '../components/ErrorMessage';
import { EntryCard } from '../components/ui/EntryCard';
import { EmptyState } from '../components/ui/EmptyState';
import { colors, layout, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'CategoryDetail'>;

/** Équivalent mobile de `CategoryPage.tsx` web — atteint depuis le fil d'Ariane d'une fiche. */
export function CategoryDetailScreen({ route, navigation }: Props) {
  const { stackSlug, categorySlug } = route.params;
  const [category, setCategory] = useState<CategoryDetail | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    getCategoryBySlugs(stackSlug, categorySlug)
      .then(setCategory)
      .catch(() => setError('Impossible de charger la catégorie'));
  }, [stackSlug, categorySlug]);

  useEffect(load, [load]);

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (category === undefined) return <Loading />;
  if (category === null) return <ErrorMessage>Cette catégorie est introuvable.</ErrorMessage>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.description}>{category.description}</Text>
      {category.entries.length === 0 ? (
        <EmptyState>Aucune fiche pour l'instant.</EmptyState>
      ) : (
        category.entries.map((entry) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            onPress={() => navigation.navigate('EntryDetail', { slug: entry.slug })}
          />
        ))
      )}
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
  description: { color: colors.muted, ...typography.body },
});

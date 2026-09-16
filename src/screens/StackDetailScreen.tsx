import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { getStackBySlug, type StackDetail } from '../lib/stacks';
import { Loading } from '../components/Loading';
import { ErrorMessage } from '../components/ErrorMessage';
import { EntryCard } from '../components/ui/EntryCard';
import { EmptyState } from '../components/ui/EmptyState';
import { colors, layout, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'StackDetail'>;

export function StackDetailScreen({ route, navigation }: Props) {
  const { slug } = route.params;
  const [stack, setStack] = useState<StackDetail | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    getStackBySlug(slug)
      .then(setStack)
      .catch(() => setError('Impossible de charger le stack'));
  }, [slug]);

  useEffect(load, [load]);

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (stack === undefined) return <Loading />;
  if (stack === null) return <ErrorMessage>Ce stack est introuvable.</ErrorMessage>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.description}>{stack.description}</Text>
      {stack.categories.map((category) => (
        <View key={category.id} style={styles.category}>
          <Text style={styles.categoryTitle}>{category.name}</Text>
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
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: spacing.lg,
    gap: spacing.xl,
    maxWidth: layout.contentMaxWidth,
    width: '100%',
    alignSelf: 'center',
  },
  description: { color: colors.muted, ...typography.body },
  category: { gap: spacing.sm },
  categoryTitle: { color: colors.text, ...typography.heading },
});

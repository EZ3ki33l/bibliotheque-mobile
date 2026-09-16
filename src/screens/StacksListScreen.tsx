import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { listStacks, type StackListItem } from '../lib/stacks';
import { Loading } from '../components/Loading';
import { ErrorMessage } from '../components/ErrorMessage';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { colors, layout, spacing, typography } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'StacksList'>;

export function StacksListScreen({ navigation }: Props) {
  const [stacks, setStacks] = useState<StackListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    listStacks()
      .then(setStacks)
      .catch(() => setError('Impossible de charger les stacks'));
  }, []);

  useEffect(load, [load]);

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!stacks) return <Loading />;

  return (
    <FlatList
      style={styles.container}
      data={stacks}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <PageHeader title="Stacks" description="Parcours les stacks et leurs fiches publiées." />
      }
      renderItem={({ item }) => (
        <Card
          onPress={() => navigation.navigate('StackDetail', { slug: item.slug, name: item.name })}
          style={styles.card}
        >
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardDescription}>{item.description}</Text>
          <Text style={styles.cardMeta}>
            {item._count.categories} {item._count.categories > 1 ? 'catégories' : 'catégorie'}
          </Text>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg, maxWidth: layout.contentMaxWidth, width: '100%', alignSelf: 'center' },
  card: { marginBottom: spacing.md, gap: spacing.xs },
  cardTitle: { color: colors.text, ...typography.heading },
  cardDescription: { color: colors.muted, ...typography.small },
  cardMeta: { color: colors.muted, fontSize: 12, marginTop: spacing.xs },
});

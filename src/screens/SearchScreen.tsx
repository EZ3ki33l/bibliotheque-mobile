import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { searchEntries, listStacks, type SearchEntriesPage, type StackListItem } from '../lib/stacks';
import { DIFFICULTY_LABEL, KIND_LABEL } from '../lib/labels';
import { PageHeader } from '../components/ui/PageHeader';
import { EntryCard } from '../components/ui/EntryCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { FilterChip } from '../components/ui/FilterChip';
import { Button } from '../components/ui/Button';
import { Loading } from '../components/Loading';
import { colors, layout, radius, spacing, typography } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

const PAGE_SIZE = 20;

/**
 * Recherche publique — équivalent mobile de `SearchPage.tsx` web : mêmes
 * critères (mots, format, niveau, parcours, tag), combinés en ET côté
 * serveur. Filtres en puces plutôt qu'en `<select>` : pas d'équivalent
 * natif simple sur mobile, et le geste de tap se prête mieux à une liste
 * courte d'options qu'à un menu déroulant.
 */
export function SearchScreen({ route, navigation }: Props) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [stack, setStack] = useState('');
  const [tag, setTag] = useState(route.params?.tag ?? '');
  const [page, setPage] = useState(1);
  const [stacks, setStacks] = useState<StackListItem[]>([]);
  const [data, setData] = useState<SearchEntriesPage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listStacks()
      .then(setStacks)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const incomingTag = route.params?.tag;
    if (incomingTag) setTag(incomingTag);
  }, [route.params?.tag]);

  const hasCriteria = query.trim() !== '' || kind !== '' || difficulty !== '' || stack !== '' || tag !== '';

  const runSearch = useCallback(
    (targetPage: number) => {
      if (!hasCriteria) {
        setData(null);
        return;
      }
      setLoading(true);
      setError(null);
      searchEntries({ q: query.trim(), kind, difficulty, stack, tag, page: targetPage, limit: PAGE_SIZE })
        .then((result) => {
          setData(result);
          setPage(targetPage);
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setLoading(false));
    },
    [query, kind, difficulty, stack, tag, hasCriteria],
  );

  useEffect(() => {
    runSearch(1);
    // Une recherche automatique au montage si un tag arrive par navigation ;
    // les autres critères se déclenchent via le bouton "Chercher" ci-dessous.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tag]);

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={hasCriteria ? data?.items ?? [] : []}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <EntryCard entry={item} onPress={() => navigation.navigate('EntryDetail', { slug: item.slug })} />
      )}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <PageHeader
            title="Recherche"
            description="Recherche de fiches publiées par mots, niveau, format ou parcours. Sans compte."
          />
          <TextInput
            style={styles.input}
            placeholder="ex. useState, hooks…"
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => runSearch(1)}
            returnKeyType="search"
          />

          <Text style={styles.filterLabel}>Format</Text>
          <View style={styles.chips}>
            <FilterChip label="Tous" active={kind === ''} onPress={() => setKind('')} />
            {Object.entries(KIND_LABEL).map(([value, label]) => (
              <FilterChip key={value} label={label} active={kind === value} onPress={() => setKind(value)} />
            ))}
          </View>

          <Text style={styles.filterLabel}>Niveau</Text>
          <View style={styles.chips}>
            <FilterChip label="Tous" active={difficulty === ''} onPress={() => setDifficulty('')} />
            {Object.entries(DIFFICULTY_LABEL).map(([value, label]) => (
              <FilterChip
                key={value}
                label={label}
                active={difficulty === value}
                onPress={() => setDifficulty(value)}
              />
            ))}
          </View>

          {stacks.length > 0 ? (
            <>
              <Text style={styles.filterLabel}>Parcours</Text>
              <View style={styles.chips}>
                <FilterChip label="Tous" active={stack === ''} onPress={() => setStack('')} />
                {stacks.map((item) => (
                  <FilterChip
                    key={item.id}
                    label={item.name}
                    active={stack === item.slug}
                    onPress={() => setStack(item.slug)}
                  />
                ))}
              </View>
            </>
          ) : null}

          {tag ? (
            <View style={styles.tagRow}>
              <Text style={styles.filterLabel}>Tag actif :</Text>
              <FilterChip label={`#${tag} ✕`} active onPress={() => setTag('')} />
            </View>
          ) : null}

          <Button onPress={() => runSearch(1)} style={styles.submit}>
            Chercher
          </Button>

          {error ? <ErrorMessage>{error}</ErrorMessage> : null}
          {loading ? <Loading /> : null}
          {!loading && !error && hasCriteria && data && data.items.length === 0 ? (
            <EmptyState>Aucune fiche publiée ne correspond à ces critères.</EmptyState>
          ) : null}
          {!hasCriteria ? (
            <EmptyState>Saisis un mot ou choisis un filtre pour trouver une fiche.</EmptyState>
          ) : null}
        </View>
      }
      ListFooterComponent={
        data && data.total > data.limit ? (
          <View style={styles.pagination}>
            <Button variant="ghost" disabled={page <= 1} onPress={() => runSearch(page - 1)}>
              Précédent
            </Button>
            <Text style={styles.pageInfo}>
              Page {page} · {data.total} au total
            </Text>
            <Button
              variant="ghost"
              disabled={page * data.limit >= data.total}
              onPress={() => runSearch(page + 1)}
            >
              Suivant
            </Button>
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, maxWidth: layout.contentMaxWidth, width: '100%', alignSelf: 'center' },
  header: { gap: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.md,
    color: colors.text,
    ...typography.body,
    marginBottom: spacing.xs,
  },
  filterLabel: { color: colors.muted, ...typography.label, marginTop: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  submit: { marginTop: spacing.sm },
  pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg },
  pageInfo: { color: colors.muted, fontSize: 13 },
});

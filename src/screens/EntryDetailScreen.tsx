import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { getEntryBySlug, jsonToStringRecord, type EntryDetail } from '../lib/stacks';
import { ensureReview } from '../lib/reviews';
import { addFavorite, listFavorites, removeFavorite } from '../lib/favorites';
import { deleteNote, listNotes, saveNote } from '../lib/notes';
import { authClient } from '../lib/auth-client';
import { DIFFICULTY_COLOR, DIFFICULTY_LABEL, KIND_LABEL } from '../lib/labels';
import { Loading } from '../components/Loading';
import { ErrorMessage } from '../components/ErrorMessage';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { CodeBlock, tokenize } from '../components/ui/CodeBlock';
import { colors, layout, radius, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'EntryDetail'>;

type FavoriteState = { entryId: string; favorited: boolean };
type NoteState = { entryId: string; content: string };

/**
 * Fiche complète — équivalent mobile d'`EntryPage.tsx` web : fil d'Ariane,
 * badges, tags, favori, note personnelle, corps en Markdown. Le playground
 * Sandpack n'a pas d'équivalent React Native direct et reste hors scope ici.
 */
export function EntryDetailScreen({ route, navigation }: Props) {
  const { slug } = route.params;
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;

  const [entry, setEntry] = useState<EntryDetail | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const [favoriteState, setFavoriteState] = useState<FavoriteState | null>(null);
  const [favPending, setFavPending] = useState(false);
  const [favError, setFavError] = useState<string | null>(null);

  const [noteState, setNoteState] = useState<NoteState | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [notePending, setNotePending] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteSaved, setNoteSaved] = useState(false);

  const load = useCallback(() => {
    setError(null);
    getEntryBySlug(slug)
      .then((result) => {
        setEntry(result);
        if (result) void ensureReview(result.id).catch(() => undefined);
      })
      .catch(() => setError('Impossible de charger la fiche'));
  }, [slug]);

  useEffect(load, [load]);

  useEffect(() => {
    if (!entry?.id || !userId) return;
    const currentEntryId = entry.id;
    let cancelled = false;

    listFavorites({ entryId: currentEntryId, limit: 1 })
      .then((result) => {
        if (cancelled) return;
        setFavoriteState({
          entryId: currentEntryId,
          favorited: result !== 'unauthorized' && result.items.length > 0,
        });
      })
      .catch(() => {
        if (!cancelled) setFavoriteState({ entryId: currentEntryId, favorited: false });
      });

    return () => {
      cancelled = true;
    };
  }, [entry?.id, userId]);

  useEffect(() => {
    if (!entry?.id || !userId) return;
    const currentEntryId = entry.id;
    let cancelled = false;

    listNotes({ entryId: currentEntryId, limit: 1 })
      .then((result) => {
        if (cancelled) return;
        const content = result !== 'unauthorized' && result.items.length > 0 ? result.items[0].content : '';
        setNoteState({ entryId: currentEntryId, content });
        setNoteDraft(content);
      })
      .catch(() => {
        if (!cancelled) {
          setNoteState({ entryId: currentEntryId, content: '' });
          setNoteDraft('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [entry?.id, userId]);

  const favorited =
    userId && entry?.id && favoriteState?.entryId === entry.id ? favoriteState.favorited : undefined;

  async function onToggleFavorite() {
    if (!entry?.id || favPending) return;
    const currentEntryId = entry.id;
    const wasFavorited = favorited === true;
    setFavPending(true);
    setFavError(null);

    try {
      const result = wasFavorited ? await removeFavorite(currentEntryId) : await addFavorite(currentEntryId);

      if (result === 'unauthorized') {
        if (wasFavorited) {
          navigation.navigate('Login');
        } else {
          setFavError('Connectez-vous pour marquer cette fiche.');
        }
        return;
      }

      setFavoriteState({ entryId: currentEntryId, favorited: !wasFavorited });
    } catch (caught) {
      setFavError(caught instanceof Error ? caught.message : `Impossible de ${wasFavorited ? 'retirer' : 'marquer'} cette fiche`);
    } finally {
      setFavPending(false);
    }
  }

  async function onSaveNote() {
    if (!entry?.id || notePending) return;
    const currentEntryId = entry.id;
    setNotePending(true);
    setNoteError(null);
    setNoteSaved(false);

    try {
      const result = await saveNote(currentEntryId, noteDraft);
      if (result === 'unauthorized') {
        navigation.navigate('Login');
        return;
      }
      const content = result === null ? '' : result.content;
      setNoteState({ entryId: currentEntryId, content });
      setNoteDraft(content);
      setNoteSaved(true);
    } catch (caught) {
      setNoteError(caught instanceof Error ? caught.message : "Impossible d'enregistrer cette note");
    } finally {
      setNotePending(false);
    }
  }

  async function onDeleteNote() {
    if (!entry?.id || notePending) return;
    const currentEntryId = entry.id;
    setNotePending(true);
    setNoteError(null);
    setNoteSaved(false);

    try {
      const result = await deleteNote(currentEntryId);
      if (result === 'unauthorized') {
        navigation.navigate('Login');
        return;
      }
      setNoteState({ entryId: currentEntryId, content: '' });
      setNoteDraft('');
    } catch (caught) {
      setNoteError(caught instanceof Error ? caught.message : 'Impossible de supprimer cette note');
    } finally {
      setNotePending(false);
    }
  }

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (entry === undefined) return <Loading />;
  if (entry === null) return <ErrorMessage>Cette fiche est introuvable.</ErrorMessage>;

  const { category } = entry;
  const { stack } = category;
  const files = jsonToStringRecord(entry.files);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Breadcrumbs
        items={[
          { label: 'Stacks', onPress: () => navigation.navigate('StacksList') },
          { label: stack.name, onPress: () => navigation.navigate('StackDetail', { slug: stack.slug, name: stack.name }) },
          {
            label: category.name,
            onPress: () =>
              navigation.navigate('CategoryDetail', {
                stackSlug: stack.slug,
                categorySlug: category.slug,
                name: category.name,
              }),
          },
          { label: entry.title },
        ]}
      />

      <Text style={styles.title}>{entry.title}</Text>
      {entry.summary ? <Text style={styles.summary}>{entry.summary}</Text> : null}

      <View style={styles.badges}>
        <Badge>{KIND_LABEL[entry.kind]}</Badge>
        <Badge variant={DIFFICULTY_COLOR[entry.difficulty]}>{DIFFICULTY_LABEL[entry.difficulty]}</Badge>
      </View>

      {entry.tags.length > 0 ? (
        <View style={styles.tags}>
          {entry.tags.map((tag) => (
            <Pressable
              key={tag}
              onPress={() => navigation.navigate('Search', { tag })}
            >
              <Text style={styles.tag}>#{tag}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {userId ? (
        <Pressable onPress={() => navigation.navigate('Quiz', { slug: entry.slug, title: entry.title })}>
          <Text style={styles.examLink}>Examen</Text>
        </Pressable>
      ) : null}

      {userId && favorited !== undefined ? (
        <View style={styles.favoriteRow}>
          <Pressable
            disabled={favPending}
            onPress={onToggleFavorite}
            hitSlop={8}
            accessibilityLabel={favorited ? 'Retirer des favoris' : 'Mettre de côté'}
          >
            <Ionicons
              name={favorited ? 'heart' : 'heart-outline'}
              size={22}
              color={favorited ? colors.danger : colors.muted}
            />
          </Pressable>
          {favError ? <Text style={styles.errorText}>{favError}</Text> : null}
        </View>
      ) : null}

      {userId && noteState?.entryId === entry.id ? (
        <View style={styles.noteBlock}>
          <Text style={styles.noteLabel}>Note personnelle</Text>
          <TextInput
            style={styles.noteInput}
            value={noteDraft}
            onChangeText={(text) => {
              setNoteDraft(text);
              setNoteSaved(false);
            }}
            maxLength={4000}
            multiline
            numberOfLines={4}
            placeholder="Un rappel personnel sur cette fiche, visible par vous seul."
            placeholderTextColor={colors.muted}
          />
          <View style={styles.noteActions}>
            <Button
              variant="ghost"
              disabled={notePending || noteDraft === noteState.content}
              onPress={onSaveNote}
            >
              Enregistrer
            </Button>
            {noteState.content !== '' ? (
              <Button variant="ghost" disabled={notePending} onPress={onDeleteNote}>
                Supprimer
              </Button>
            ) : null}
            {noteSaved ? <Text style={styles.noteHint}>Enregistré.</Text> : null}
            {noteError ? <Text style={styles.errorText}>{noteError}</Text> : null}
          </View>
        </View>
      ) : null}

      <View style={styles.divider} />

      {entry.bodyMdx ? (
        <Markdown style={markdownStyles} rules={markdownRules}>
          {entry.bodyMdx}
        </Markdown>
      ) : (
        <Text style={styles.summary}>Cette fiche n’a pas encore de contenu.</Text>
      )}

      {/*
        Pas de Sandpack sur mobile (pas d'équivalent React Native direct) :
        les fichiers de l'exemple s'affichent en lecture seule plutôt que de
        disparaître complètement, sinon cette partie de la fiche n'a plus
        aucun intérêt sur mobile.
      */}
      {files ? (
        <View style={styles.filesSection}>
          <Text style={styles.filesHeading}>Exemple de code</Text>
          {Object.entries(files).map(([filename, content]) => (
            <View key={filename} style={styles.fileBlock}>
              <Text style={styles.fileName}>{filename}</Text>
              <CodeBlock content={content} />
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: spacing.lg,
    gap: spacing.sm,
    maxWidth: layout.contentMaxWidth,
    width: '100%',
    alignSelf: 'center',
  },
  title: { color: colors.text, ...typography.title },
  summary: { color: colors.muted, ...typography.body },
  badges: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  tag: { color: colors.muted, fontSize: 12, textDecorationLine: 'underline' },
  examLink: { color: colors.text, fontSize: 14, textDecorationLine: 'underline', marginTop: spacing.xs },
  favoriteRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  errorText: { color: colors.danger, fontSize: 12 },
  noteBlock: { marginTop: spacing.md, gap: spacing.sm },
  noteLabel: { color: colors.text, fontWeight: '600', fontSize: 14 },
  noteInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.md,
    color: colors.text,
    minHeight: 90,
    width: '100%',
    textAlignVertical: 'top',
    ...typography.small,
  },
  noteActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  noteHint: { color: colors.muted, fontSize: 12 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  filesSection: { gap: spacing.sm, marginTop: spacing.md },
  filesHeading: { color: colors.text, ...typography.heading, fontSize: 16 },
  fileBlock: { gap: spacing.xs },
  fileName: { color: colors.muted, fontSize: 12, fontFamily: 'monospace' },
});

/**
 * Un bloc de code ne doit jamais forcer toute la page à défiler
 * horizontalement (une ligne de code sans espace ne se coupe pas) : chaque
 * bloc/fence défile dans son propre `ScrollView` plutôt que dans la mise en
 * page — même règle que `overflow-x: auto` sur `<pre>` côté web
 * (`frontend/src/index.css`).
 */
function trimTrailingNewline(content: string): string {
  return content.endsWith('\n') ? content.slice(0, -1) : content;
}

/**
 * `code_inline` ne peut pas garder un fond arrondi (`backgroundColor` +
 * `borderRadius`) sur un `Text` qui reflue sur plusieurs lignes : sur React
 * Native Web, ce fond ne se redécoupe pas par ligne et les lignes se
 * superposent. Un `CodeBlock` bloc n'a pas ce problème (le fond est sur le
 * conteneur, pas sur le texte), mais un span inline dans une phrase, si.
 * Couleur + police mono suffisent à distinguer le code sans ce risque.
 */
const markdownRules = {
  code_block: (node: { key: string; content: string }) => (
    <CodeBlock key={node.key} content={trimTrailingNewline(node.content)} />
  ),
  fence: (node: { key: string; content: string }) => (
    <CodeBlock key={node.key} content={trimTrailingNewline(node.content)} />
  ),
  code_inline: (node: { key: string; content: string }) => (
    <Text key={node.key} style={inlineCodeStyles.base}>
      {tokenize(node.content).map((token, index) => (
        <Text
          key={index}
          style={{ color: token.color ?? colors.text, fontStyle: token.italic ? 'italic' : 'normal' }}
        >
          {token.text}
        </Text>
      ))}
    </Text>
  ),
};

const inlineCodeStyles = StyleSheet.create({
  /**
   * Fond visible mais sans `borderRadius` : les coins arrondis sont ce qui
   * casse le rendu multi-ligne sur web (voir le commentaire au-dessus de
   * `markdownRules`) ; un fond carré sur du texte qui reflue est en
   * revanche géré nativement par tous les navigateurs depuis toujours.
   */
  base: {
    fontFamily: 'monospace',
    fontSize: 13,
    backgroundColor: colors.surfaceHover,
    paddingHorizontal: 4,
  },
});

const markdownStyles = {
  body: { color: colors.text, fontSize: 14, lineHeight: 22 },
  heading1: { color: colors.text, fontSize: 20, fontWeight: '700' as const, marginTop: spacing.md },
  heading2: { color: colors.text, fontSize: 17, fontWeight: '600' as const, marginTop: spacing.md },
  heading3: { color: colors.text, fontSize: 15, fontWeight: '600' as const, marginTop: spacing.sm },
  strong: { fontWeight: '700' as const, color: colors.text },
  em: { fontStyle: 'italic' as const },
  bullet_list: { marginVertical: spacing.xs },
  ordered_list: { marginVertical: spacing.xs },
  list_item: { color: colors.text },
  link: { color: colors.accent },
  hr: { backgroundColor: colors.border, marginVertical: spacing.md },
};

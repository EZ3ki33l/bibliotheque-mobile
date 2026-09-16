import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { getMe } from '../lib/session';
import { getDueReview, rateReview, type DueReview, type ReviewRating } from '../lib/reviews';
import { Loading } from '../components/Loading';
import { ErrorMessage } from '../components/ErrorMessage';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { colors, layout, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Review'>;

const RATINGS: { value: ReviewRating; label: string; variant: 'secondary' | 'danger' }[] = [
  { value: 'AGAIN', label: 'À revoir', variant: 'danger' },
  { value: 'HARD', label: 'Difficile', variant: 'secondary' },
  { value: 'GOOD', label: 'Correct', variant: 'secondary' },
  { value: 'EASY', label: 'Facile', variant: 'secondary' },
];

/**
 * Écran protégé : la session est vérifiée côté serveur (`getMe`), jamais via
 * `useSession()` seul (voir la remarque dans `frontend/src/lib/auth.ts`).
 */
export function ReviewScreen({ navigation }: Props) {
  const [review, setReview] = useState<DueReview | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState(false);

  const load = useCallback(() => {
    setError(null);
    getMe()
      .then((session) => {
        if (session === 'unauthorized') {
          navigation.replace('Login');
          return;
        }
        return getDueReview().then(setReview);
      })
      .catch(() => setError('Impossible de charger les révisions'));
  }, [navigation]);

  useEffect(load, [load]);

  async function handleRate(cardId: string, value: ReviewRating) {
    setRating(true);
    try {
      const result = await rateReview(cardId, value);
      if (result === 'unauthorized') {
        navigation.replace('Login');
        return;
      }
      setReview(result);
      setRevealed(false);
    } catch {
      setError('Impossible d’enregistrer la note');
    } finally {
      setRating(false);
    }
  }

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!review) return <Loading />;

  if (!review.current) {
    return (
      <View style={styles.container}>
        <EmptyState>Aucune révision en attente. À jour !</EmptyState>
      </View>
    );
  }

  const { current } = review;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.remaining}>{review.remaining} restantes après celle-ci</Text>
      <Text style={styles.title}>{current.entry.title}</Text>
      <Text style={styles.summary}>{current.entry.summary}</Text>

      {revealed ? (
        <>
          <Text style={styles.body}>{current.entry.bodyMdx}</Text>
          <View style={styles.ratings}>
            {RATINGS.map((item) => (
              <Button
                key={item.value}
                variant={item.variant}
                disabled={rating}
                onPress={() => handleRate(current.id, item.value)}
                style={styles.ratingButton}
              >
                {item.label}
              </Button>
            ))}
          </View>
        </>
      ) : (
        <Button onPress={() => setRevealed(true)} style={styles.reveal}>
          Afficher la réponse
        </Button>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: layout.contentMaxWidth,
    width: '100%',
    alignSelf: 'center',
  },
  remaining: { color: colors.muted, ...typography.small },
  title: { color: colors.text, ...typography.title, fontSize: 20 },
  summary: { color: colors.muted, ...typography.body },
  body: { color: colors.text, fontSize: 14, lineHeight: 22, marginTop: spacing.sm },
  reveal: { marginTop: spacing.lg },
  ratings: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  ratingButton: { flexGrow: 1, minWidth: '45%' },
});

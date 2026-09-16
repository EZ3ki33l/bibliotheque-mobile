import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import {
  startQuiz,
  submitQuiz,
  type QuizAttemptPublic,
  type SubmitQuizResponse,
} from '../lib/quizzes';
import { Loading } from '../components/Loading';
import { ErrorMessage } from '../components/ErrorMessage';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { colors, layout, radius, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Quiz'>;

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'no-quiz' }
  | { status: 'ready'; attempt: QuizAttemptPublic }
  | { status: 'done'; recap: SubmitQuizResponse };

export function QuizScreen({ route, navigation }: Props) {
  const { slug } = route.params;
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    startQuiz(slug)
      .then((result) => {
        if (result === 'unauthorized') {
          navigation.replace('Login');
          return;
        }
        if (result === 'not_found') {
          setState({ status: 'error', message: 'Cette fiche est introuvable.' });
          return;
        }
        if (result === 'unavailable') {
          setState({ status: 'error', message: 'L’épreuve n’est pas disponible pour le moment.' });
          return;
        }
        if (!result.attempt) {
          setState({ status: 'no-quiz' });
          return;
        }
        setState({ status: 'ready', attempt: result.attempt });
      })
      .catch(() => setState({ status: 'error', message: 'Impossible de charger l’épreuve' }));
  }, [slug, navigation]);

  async function handleSubmit(attempt: QuizAttemptPublic) {
    const payload = attempt.questions.map((question) => ({
      questionId: question.id,
      choiceIndex: answers[question.id],
    }));

    setSubmitting(true);
    const result = await submitQuiz(attempt.id, payload);
    setSubmitting(false);

    if (result === 'unauthorized') {
      navigation.replace('Login');
      return;
    }
    if (result === 'not_found' || result === 'bad_request') {
      setState({ status: 'error', message: 'Impossible d’envoyer les réponses.' });
      return;
    }
    setState({ status: 'done', recap: result });
  }

  if (state.status === 'loading') return <Loading />;
  if (state.status === 'error') return <ErrorMessage>{state.message}</ErrorMessage>;

  if (state.status === 'no-quiz') {
    return (
      <View style={styles.container}>
        <EmptyState>Cette fiche est trop courte pour générer une épreuve.</EmptyState>
      </View>
    );
  }

  if (state.status === 'done') {
    const { recap } = state;
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.score}>
          {recap.correctCount} / {recap.total} bonnes réponses ({recap.score}%)
        </Text>
        {recap.questions.map((question) => (
          <Card key={question.id} style={styles.recapCard}>
            <Text style={styles.prompt}>{question.prompt}</Text>
            <Text
              style={question.selectedIndex === question.correctIndex ? styles.correct : styles.incorrect}
            >
              Votre réponse : {question.selectedChoice}
            </Text>
            {question.selectedIndex !== question.correctIndex ? (
              <Text style={styles.correct}>Bonne réponse : {question.correctChoice}</Text>
            ) : null}
          </Card>
        ))}
      </ScrollView>
    );
  }

  const { attempt } = state;
  const allAnswered = attempt.questions.every((question) => answers[question.id] !== undefined);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {attempt.questions.map((question, index) => (
        <View key={question.id} style={styles.questionCard}>
          <Text style={styles.prompt}>
            {index + 1}. {question.prompt}
          </Text>
          {question.choices.map((choice, choiceIndex) => {
            const selected = answers[question.id] === choiceIndex;
            return (
              <Pressable
                key={choiceIndex}
                style={[styles.choice, selected && styles.choiceSelected]}
                onPress={() => setAnswers((prev) => ({ ...prev, [question.id]: choiceIndex }))}
              >
                <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{choice}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
      <Button disabled={!allAnswered || submitting} loading={submitting} onPress={() => handleSubmit(attempt)}>
        Valider
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    maxWidth: layout.contentMaxWidth,
    width: '100%',
    alignSelf: 'center',
  },
  score: { color: colors.text, ...typography.heading, fontSize: 18 },
  questionCard: { gap: spacing.sm },
  recapCard: { gap: spacing.xs },
  prompt: { color: colors.text, ...typography.heading },
  choice: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  choiceSelected: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  choiceText: { color: colors.text },
  choiceTextSelected: { color: colors.text, fontWeight: '600' },
  correct: { color: colors.success },
  incorrect: { color: colors.danger },
});

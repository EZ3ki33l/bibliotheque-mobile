import { StyleSheet, Text, View } from 'react-native';
import type { StackEntry } from '../../lib/stacks';
import { DIFFICULTY_COLOR, DIFFICULTY_LABEL, KIND_LABEL } from '../../lib/labels';
import { Card } from './Card';
import { Badge } from './Badge';
import { colors, spacing, typography } from '../../theme';

/** Vignette d'une fiche dans une liste (recherche, favoris…) — équivalent d'`EntryCard` web. */
export function EntryCard({ entry, onPress }: { entry: StackEntry; onPress: () => void }) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <Text style={styles.title}>{entry.title}</Text>
      {entry.summary ? (
        <Text style={styles.summary} numberOfLines={2}>
          {entry.summary}
        </Text>
      ) : null}
      <View style={styles.badges}>
        <Badge>{KIND_LABEL[entry.kind]}</Badge>
        <Badge variant={DIFFICULTY_COLOR[entry.difficulty]}>{DIFFICULTY_LABEL[entry.difficulty]}</Badge>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  title: { color: colors.text, ...typography.heading, fontSize: 15 },
  summary: { color: colors.muted, ...typography.small },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
});

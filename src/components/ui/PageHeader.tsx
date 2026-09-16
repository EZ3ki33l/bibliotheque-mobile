import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../theme';

type PageHeaderProps = {
  title: string;
  description?: string;
};

/** Équivalent du `PageHeader` web : titre + description en tête d'écran. */
export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg, gap: spacing.xs },
  title: { color: colors.text, ...typography.title },
  description: { color: colors.muted, ...typography.body },
});

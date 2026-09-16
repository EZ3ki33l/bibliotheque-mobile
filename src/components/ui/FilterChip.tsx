import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, spacing } from '../../theme';

/** Puce filtrable (recherche) : bascule entre l'état actif et inactif au tap. */
export function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active ? styles.chipActive : styles.chipInactive]}
    >
      <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
  },
  chipInactive: { backgroundColor: colors.surface, borderColor: colors.border },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  label: { color: colors.muted, fontSize: 13, fontWeight: '500' },
  labelActive: { color: colors.accent, fontWeight: '600' },
});

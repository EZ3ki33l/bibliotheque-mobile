import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../../theme';

type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'danger';

const VARIANT_BACKGROUND: Record<BadgeVariant, string> = {
  default: colors.surfaceHover,
  accent: colors.accentSoft,
  success: colors.successSoft,
  warning: colors.warningSoft,
  danger: colors.dangerSoft,
};

const VARIANT_TEXT: Record<BadgeVariant, string> = {
  default: colors.muted,
  accent: colors.accent,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
};

/** Puce compacte (type de fiche, difficulté…) — équivalent du `Chip variant="soft"` web. */
export function Badge({ children, variant = 'default' }: { children: string; variant?: BadgeVariant }) {
  return (
    <View style={[styles.badge, { backgroundColor: VARIANT_BACKGROUND[variant] }]}>
      <Text style={[styles.text, { color: VARIANT_TEXT[variant] }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.sm,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
  },
  text: { fontSize: 12, fontWeight: '600' },
});

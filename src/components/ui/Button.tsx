import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../../theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

type ButtonProps = {
  children: ReactNode;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const VARIANT_BACKGROUND: Record<ButtonVariant, string> = {
  primary: colors.accent,
  secondary: colors.surface,
  danger: colors.danger,
  ghost: 'transparent',
};

const VARIANT_BORDER: Record<ButtonVariant, string | undefined> = {
  primary: undefined,
  secondary: colors.border,
  danger: undefined,
  ghost: undefined,
};

const VARIANT_TEXT: Record<ButtonVariant, string> = {
  primary: '#fff',
  secondary: colors.text,
  danger: '#fff',
  ghost: colors.accent,
};

export function Button({ children, onPress, variant = 'primary', disabled, loading, style }: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: VARIANT_BACKGROUND[variant],
          borderColor: VARIANT_BORDER[variant],
          borderWidth: VARIANT_BORDER[variant] ? 1 : 0,
        },
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={VARIANT_TEXT[variant]} />
      ) : (
        <Text style={[styles.text, { color: VARIANT_TEXT[variant] }]}>{children}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  text: { fontSize: 15, fontWeight: '600' },
});

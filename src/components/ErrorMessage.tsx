import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

export function ErrorMessage({ children }: { children: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginVertical: spacing.sm,
  },
  text: { color: colors.danger, fontSize: 14, fontWeight: '500' },
});

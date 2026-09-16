import { Fragment } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../theme';

type Crumb = {
  label: string;
  onPress?: () => void;
};

/**
 * Fil d'Ariane — équivalent de `Breadcrumbs` web. Le dernier élément (page
 * courante) est toujours en texte simple ; un élément intermédiaire sans
 * `onPress` (catégorie : pas d'écran dédié côté mobile) reste du texte muet
 * plutôt qu'un lien qui ne mènerait nulle part.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <View style={styles.row}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <Fragment key={item.label}>
            {index > 0 ? <Text style={styles.separator}>/</Text> : null}
            {!isLast && item.onPress ? (
              <Pressable onPress={item.onPress}>
                <Text style={styles.link}>{item.label}</Text>
              </Pressable>
            ) : (
              <Text style={isLast ? styles.current : styles.link}>{item.label}</Text>
            )}
          </Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm },
  separator: { color: colors.muted, fontSize: 12, opacity: 0.5 },
  link: { color: colors.muted, fontSize: 12 },
  current: { color: colors.text, fontSize: 12 },
});

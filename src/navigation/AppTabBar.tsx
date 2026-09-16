import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import { AccountMenu } from '../screens/AccountMenu';
import { colors, radius, spacing } from '../theme';
import type { RootStackParamList } from './RootNavigator';

type IconName = keyof typeof Ionicons.glyphMap;

const TABS: { route: 'Home' | 'StacksList' | 'Search'; label: string; active: IconName; inactive: IconName }[] = [
  { route: 'Home', label: 'Accueil', active: 'home', inactive: 'home-outline' },
  { route: 'StacksList', label: 'Stacks', active: 'layers', inactive: 'layers-outline' },
  { route: 'Search', label: 'Recherche', active: 'search', inactive: 'search-outline' },
];

/**
 * Route courante -> onglet à surligner. Un écran en profondeur (fiche,
 * catégorie…) ouvert depuis « Stacks » reste rattaché à cet onglet, même
 * comportement que le surlignage par préfixe d'URL de `NavSection.tsx` web.
 */
const TAB_FOR_ROUTE: Partial<Record<keyof RootStackParamList, 'Home' | 'StacksList' | 'Search'>> = {
  Home: 'Home',
  StacksList: 'StacksList',
  StackDetail: 'StacksList',
  CategoryDetail: 'StacksList',
  EntryDetail: 'StacksList',
  Search: 'Search',
};

/**
 * Barre persistante à 4 entrées (Accueil / Stacks / Recherche / Plus),
 * rendue en dehors du stack de navigation (voir `App.tsx`) pour rester
 * visible sur tous les écrans — équivalent mobile d'`AppLayout.tsx` web, où
 * la sidebar/barre du bas entoure `<Outlet />` sans exception. « Plus » ouvre
 * un panneau (compte, révisions, déconnexion) au lieu de naviguer.
 */
export function AppTabBar({
  navigationRef,
  currentRouteName,
}: {
  navigationRef: NavigationContainerRefWithCurrent<RootStackParamList>;
  currentRouteName: keyof RootStackParamList | undefined;
}) {
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);
  const activeTab = currentRouteName ? TAB_FOR_ROUTE[currentRouteName] : undefined;

  return (
    <>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        {TABS.map((tab) => {
          const focused = activeTab === tab.route;
          const tintColor = focused ? colors.accent : colors.muted;

          return (
            <Pressable
              key={tab.route}
              style={styles.tab}
              onPress={() => navigationRef.navigate(tab.route)}
            >
              <Ionicons name={focused ? tab.active : tab.inactive} size={22} color={tintColor} />
              <Text style={[styles.label, { color: tintColor }]}>{tab.label}</Text>
            </Pressable>
          );
        })}
        <Pressable style={styles.tab} onPress={() => setMenuOpen(true)}>
          <Ionicons
            name="ellipsis-horizontal"
            size={22}
            color={menuOpen ? colors.accent : colors.muted}
          />
          <Text style={[styles.label, { color: menuOpen ? colors.accent : colors.muted }]}>Plus</Text>
        </Pressable>
      </View>

      <Modal visible={menuOpen} animationType="slide" transparent onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
          <View style={styles.sheetHandle} />
          <AccountMenu navigation={navigationRef} onDismiss={() => setMenuOpen(false)} />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: spacing.sm,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  label: { fontSize: 11, fontWeight: '500' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderColor: colors.border,
    borderWidth: 1,
    padding: spacing.lg,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
});

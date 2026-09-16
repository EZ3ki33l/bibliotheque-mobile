import { useState } from 'react';
import { View } from 'react-native';
import {
  DarkTheme,
  NavigationContainer,
  useNavigationContainerRef,
  type Theme,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator, type RootStackParamList } from './src/navigation/RootNavigator';
import { AppTabBar } from './src/navigation/AppTabBar';
import { colors } from './src/theme';

/**
 * Sans thème de navigation explicite, `NavigationContainer` retombe sur
 * `DefaultTheme` (fond blanc) : la transition entre écrans montre un flash
 * clair. On y branche nos propres tokens plutôt que `DarkTheme` tel quel.
 */
const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.accent,
  },
};

export default function App() {
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const [currentRouteName, setCurrentRouteName] = useState<keyof RootStackParamList>();

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {/*
          `NavigationContainer` ne s'étire pas tout seul en `flex: 1` sur web
          (react-native-web a besoin d'une hauteur explicite propagée par la
          chaîne de parents, contrairement à Yoga sur natif) : sans ce
          wrapper, les écrans scrollables débordent sous `AppTabBar` au lieu
          de s'arrêter au-dessus.
        */}
        <View style={{ flex: 1 }}>
          <NavigationContainer
            ref={navigationRef}
            theme={navigationTheme}
            onReady={() => setCurrentRouteName(navigationRef.getCurrentRoute()?.name as keyof RootStackParamList)}
            onStateChange={() =>
              setCurrentRouteName(navigationRef.getCurrentRoute()?.name as keyof RootStackParamList)
            }
          >
            <StatusBar style="light" />
            <RootNavigator />
          </NavigationContainer>
        </View>
        <AppTabBar navigationRef={navigationRef} currentRouteName={currentRouteName} />
      </View>
    </SafeAreaProvider>
  );
}

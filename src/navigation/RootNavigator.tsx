import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme';
import { HomeScreen } from '../screens/HomeScreen';
import { StacksListScreen } from '../screens/StacksListScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { StackDetailScreen } from '../screens/StackDetailScreen';
import { CategoryDetailScreen } from '../screens/CategoryDetailScreen';
import { EntryDetailScreen } from '../screens/EntryDetailScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import { QuizScreen } from '../screens/QuizScreen';

export type RootStackParamList = {
  Home: undefined;
  StacksList: undefined;
  Search: { tag?: string } | undefined;
  StackDetail: { slug: string; name: string };
  CategoryDetail: { stackSlug: string; categorySlug: string; name: string };
  EntryDetail: { slug: string };
  Review: undefined;
  Quiz: { slug: string; title: string };
  Login: undefined;
  Register: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Un seul stack pour toute l'app, contrairement à un précédent découpage en
 * tabs imbriquées : côté web, `AppLayout` enveloppe *toutes* les pages (voir
 * `frontend/src/App.tsx`) — même `/login` garde la sidebar/barre du bas. Une
 * barre d'onglets qui n'existerait qu'à l'intérieur d'un sous-navigateur
 * disparaîtrait dès qu'on pousse un écran par-dessus (`StackDetail`,
 * `EntryDetail`…), ce qui ne correspond pas à ce comportement. La barre
 * persistante (`AppTabBar`) est donc rendue une fois dans `App.tsx`, en
 * dehors de ce stack, et pilote la navigation via une ref plutôt que via un
 * `tabBar` de `Tab.Navigator`.
 */
export function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="StacksList" component={StacksListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Search" component={SearchScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="StackDetail"
        component={StackDetailScreen}
        options={({ route }) => ({ title: route.params.name })}
      />
      <Stack.Screen
        name="CategoryDetail"
        component={CategoryDetailScreen}
        options={({ route }) => ({ title: route.params.name })}
      />
      <Stack.Screen name="EntryDetail" component={EntryDetailScreen} options={{ title: 'Fiche' }} />
      <Stack.Screen name="Review" component={ReviewScreen} options={{ title: 'Révision' }} />
      <Stack.Screen
        name="Quiz"
        component={QuizScreen}
        options={({ route }) => ({ title: route.params.title })}
      />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: 'Connexion', presentation: 'modal' }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: 'Créer un compte', presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}

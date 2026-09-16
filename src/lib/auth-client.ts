import { createAuthClient } from 'better-auth/react';
import { expoClient } from '@better-auth/expo/client';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { apiUrl } from './env';

/**
 * Client better-auth de l'app : connexion, inscription, déconnexion.
 *
 * Contrairement au navigateur, Expo natif n'a pas de cookie-jar : `expoClient`
 * stocke le cookie de session dans SecureStore (chiffré) et le fournit
 * ensuite via `authClient.getCookie()` pour les appels à l'API (voir
 * `api.ts`). Le `scheme` doit correspondre à celui déclaré dans `app.json`.
 *
 * Sur web, `expo-secure-store` est un stub vide (API native absente du
 * navigateur) : y appeler le plugin ferait planter `getCookie()` avant même
 * le premier `fetch`. Le navigateur a déjà son propre cookie-jar, donc le
 * plugin ne s'applique qu'aux plateformes natives.
 *
 * `useSession()` reste un état client, seulement pour l'affichage (afficher
 * un compte ou un lien de connexion) : les écrans protégés vérifient
 * toujours côté serveur via `getMe()`, jamais via ce hook seul.
 */
export const authClient = createAuthClient({
  baseURL: apiUrl,
  plugins:
    Platform.OS === 'web'
      ? []
      : [
          expoClient({
            scheme: 'bibliotheque',
            storagePrefix: 'bibliotheque',
            storage: SecureStore,
          }),
        ],
});

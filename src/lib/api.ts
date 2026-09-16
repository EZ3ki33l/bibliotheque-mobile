import { Platform } from 'react-native';
import { authClient } from './auth-client';
import { apiUrl } from './env';

/**
 * `fetch` vers l'API.
 *
 * Sur web, le navigateur a son propre cookie-jar : `credentials: 'include'`
 * suffit, et `authClient.getCookie()` planterait de toute façon (SecureStore
 * n'existe pas sur web, voir `auth-client.ts`).
 *
 * Sur natif, pas de cookie-jar : le cookie stocké par `expoClient`
 * (SecureStore) doit être relu à chaque appel via `getCookie()` puis posé en
 * en-tête ; `credentials: 'omit'` évite que `fetch` interfère avec ce cookie
 * posé manuellement.
 */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');

  if (Platform.OS === 'web') {
    return fetch(`${apiUrl}${path}`, {
      ...init,
      headers,
      credentials: 'include',
    });
  }

  const cookie = await authClient.getCookie();
  if (cookie) headers.set('Cookie', cookie);

  return fetch(`${apiUrl}${path}`, {
    ...init,
    headers,
    credentials: 'omit',
  });
}

import { apiFetch } from './api';

/** Réponse de la vérification de session : connecté, ou pas. */
export type MeResult = 'ok' | 'unauthorized';

/**
 * Demande au serveur si la session est valide (`GET /me`, protégé par
 * `SessionGuard`).
 *
 * C'est la garde des écrans qui exigent d'être connecté : on ne fait confiance
 * qu'au serveur, seul capable de vérifier la signature du cookie. Un 401 n'est
 * pas une panne mais une réponse normale, d'où `'unauthorized'` plutôt qu'une
 * exception.
 */
export async function getMe(): Promise<MeResult> {
  const response = await apiFetch('/me');

  if (response.status === 401) {
    return 'unauthorized';
  }

  if (!response.ok) {
    throw new Error('Impossible de vérifier la session');
  }

  return 'ok';
}

/**
 * Adresse de l'API Nest.
 *
 * `EXPO_PUBLIC_*` est le seul préfixe qu'Expo expose au bundle de l'app,
 * comme `VITE_*` côté frontend web — rien de secret ne doit y passer.
 *
 * `localhost` ne fonctionne que sur le simulateur iOS ou le web Expo : pour un
 * émulateur Android ou un téléphone physique sur le même réseau, définir
 * `EXPO_PUBLIC_API_URL` dans `.env` avec l'IP locale de la machine qui fait
 * tourner le backend (ex. `http://192.168.1.20:4000`).
 */
export const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';

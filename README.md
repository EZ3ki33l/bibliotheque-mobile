# bibliotheque-mobile

App Expo (React Native) qui consomme l'API de [bibliotheque-nestJs](../bibliotheque-nestJs) pour réviser les fiches sur mobile/tablette : catalogue, révision espacée, épreuves QCM.

Projet séparé, indépendant du backend/frontend web — ne fait qu'appeler l'API HTTP existante.

## Lancer en dev

```bash
pnpm install
pnpm start        # menu Expo (web / Android / iOS / Expo Go)
pnpm web          # raccourci web
```

Le backend (`bibliotheque-nestJs/backend`) doit tourner (`pnpm start:dev`, port 4000) et son `.env` doit contenir `MOBILE_APP_SCHEME=bibliotheque://` (plugin `expo()` de better-auth).

`EXPO_PUBLIC_API_URL` (`.env`, voir `.env.example`) pointe vers l'API :

- Web / simulateur iOS : `http://localhost:4000` (défaut).
- Émulateur Android : `http://10.0.2.2:4000`.
- Téléphone/tablette physique : IP locale de la machine qui fait tourner le backend (ex. `http://192.168.1.20:4000`), même réseau Wi-Fi.

## Portée actuelle

- Auth (connexion/inscription/déconnexion) via better-auth + `@better-auth/expo` (cookie de session stocké dans SecureStore).
- Catalogue : stacks → catégories → fiches (lecture seule, `bodyMdx` affiché en texte brut).
- Révision espacée (`/review` équivalent) : file du jour, notation SM-2.
- Épreuve QCM (`/quizzes`) : démarrage, réponses, correction.

Volontairement hors scope pour l'instant : le bac à sable de code interactif (Sandpack côté web) n'a pas d'équivalent React Native direct, et le rendu MDX est simplifié en texte brut plutôt qu'un vrai rendu Markdown.
# bibliotheque-mobile

/**
 * Palette sombre, alignée sur les tokens HeroUI (thème `dark`) du frontend
 * web (`bibliotheque-nestJs/frontend`) : même hiérarchie zinc pour le fond/
 * les surfaces/les bordures, même bleu d'accent pour les actions, même ambre
 * de marque pour les accents ponctuels — afin que les deux apps se lisent
 * comme un seul produit.
 */
export const colors = {
  background: '#0a0a0c',
  surface: '#18181b',
  surfaceHover: '#202023',
  border: '#27272a',
  text: '#fafafa',
  muted: '#a1a1aa',
  accent: '#3b82f6',
  accentSoft: 'rgba(59, 130, 246, 0.16)',
  brand: '#f59e0b',
  brandSoft: 'rgba(245, 158, 11, 0.16)',
  success: '#4ade80',
  successSoft: 'rgba(74, 222, 128, 0.16)',
  warning: '#f59e0b',
  warningSoft: 'rgba(245, 158, 11, 0.16)',
  danger: '#ef4444',
  dangerSoft: 'rgba(239, 68, 68, 0.14)',
};

/** Rayons de coin partagés par les cards, champs et boutons. */
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
};

/** Échelle d'espacement (en px) pour garder des `gap`/`padding` cohérents. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

/**
 * Largeur de lecture confortable — équivalent du `max-w-3xl`/`max-w-5xl`
 * centré d'`AppLayout.tsx` web. Sans elle, le contenu s'étire d'un bord à
 * l'autre sur une fenêtre large (web desktop), ce qui ne pose pas de
 * problème sur un vrai écran de téléphone mais dégrade la lecture ailleurs.
 */
export const layout = {
  contentMaxWidth: 720,
};

export const typography = {
  title: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.3 },
  heading: { fontSize: 17, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  small: { fontSize: 13, fontWeight: '400' as const },
  label: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.2 },
};

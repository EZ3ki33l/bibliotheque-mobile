import type { Difficulty, EntryKind } from './stacks';

/**
 * Traductions des valeurs stockées en base — même contrat que
 * `frontend/src/lib/labels.ts`, pour ne pas avoir deux libellés différents
 * pour la même valeur selon l'app.
 */
export const KIND_LABEL: Record<EntryKind, string> = {
  FUNCTION: 'Fonction',
  COMPONENT: 'Composant',
  CONCEPT: 'Concept',
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  BEGINNER: 'Débutant',
  INTERMEDIATE: 'Intermédiaire',
  ADVANCED: 'Avancé',
};

/** Couleur de la puce de difficulté : vert, orange, rouge. */
export const DIFFICULTY_COLOR: Record<Difficulty, 'success' | 'warning' | 'danger'> = {
  BEGINNER: 'success',
  INTERMEDIATE: 'warning',
  ADVANCED: 'danger',
};

import { apiFetch } from './api';

/**
 * Types du catalogue public et appels correspondants à l'API Nest.
 *
 * Mêmes contrats que `frontend/src/lib/stacks.ts` : ces types décrivent ce
 * que le serveur renvoie, ils ne remplacent pas la validation côté serveur.
 */

export type StackListItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  _count: { categories: number };
};

export type EntryKind = 'FUNCTION' | 'COMPONENT' | 'CONCEPT';
export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

/** Fiche telle qu'affichée dans une liste : pas de contenu. */
export type StackEntry = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  kind: EntryKind;
  difficulty: Difficulty;
  tags: string[];
};

export type StackCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  entries: StackEntry[];
};

export type StackDetail = {
  id: string;
  name: string;
  slug: string;
  description: string;
  categories: StackCategory[];
};

export type CategoryDetail = {
  id: string;
  name: string;
  slug: string;
  description: string;
  stack: { id: string; name: string; slug: string };
  entries: StackEntry[];
};

/** Fichiers Sandpack : chemin (`/App.tsx`) vers contenu. */
export type SandpackFiles = Record<string, string>;

export type EntryDetail = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  bodyMdx: string;
  kind: EntryKind;
  difficulty: Difficulty;
  tags: string[];
  category: {
    id: string;
    name: string;
    slug: string;
    stack: { id: string; name: string; slug: string };
  };
  template: string;
  files: SandpackFiles | null;
  dependencies: SandpackFiles | null;
};

/**
 * Convertit une valeur JSON quelconque (colonne `Json` Prisma) en dictionnaire
 * de chaînes — même contrat que `frontend/src/lib/stacks.ts`. Sans
 * playground Sandpack sur mobile, seul `files` sert ici (lecture seule).
 */
export function jsonToStringRecord(value: unknown): SandpackFiles | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }

  const record: SandpackFiles = {};

  for (const [key, val] of Object.entries(value)) {
    if (typeof val === 'string') record[key] = val;
  }

  return Object.keys(record).length > 0 ? record : undefined;
}

async function read<T>(path: string, errorMessage: string): Promise<T> {
  const response = await apiFetch(path);

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}

async function readOrNull<T>(path: string, errorMessage: string): Promise<T | null> {
  const response = await apiFetch(path);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}

export function listStacks(): Promise<StackListItem[]> {
  return read<StackListItem[]>('/stacks', 'Impossible de charger les stacks');
}

export function getStackBySlug(slug: string): Promise<StackDetail | null> {
  return readOrNull<StackDetail>(`/stacks/${slug}`, 'Impossible de charger le stack');
}

/**
 * L'URL de l'API (`/stacks/:stackSlug/categories/:categorySlug`) est plus
 * explicite que celle du navigateur web : un slug de catégorie n'est unique
 * que dans son stack, il faut donc les deux.
 */
export function getCategoryBySlugs(
  stackSlug: string,
  categorySlug: string,
): Promise<CategoryDetail | null> {
  return readOrNull<CategoryDetail>(
    `/stacks/${stackSlug}/categories/${categorySlug}`,
    'Impossible de charger la catégorie',
  );
}

/** Le slug d'une fiche est unique dans tout le catalogue : il suffit seul. */
export function getEntryBySlug(slug: string): Promise<EntryDetail | null> {
  return readOrNull<EntryDetail>(`/entries/${slug}`, 'Impossible de charger la fiche');
}

/** Query de `GET /entries` (liste publique paginée + filtres). */
export type SearchEntriesParams = {
  q?: string;
  /** Valeur brute : le serveur valide (`@IsEnum` → 400 si hors liste). */
  kind?: string;
  difficulty?: string;
  stack?: string;
  tag?: string;
  page?: number;
  limit?: number;
};

export type SearchEntriesPage = {
  items: StackEntry[];
  total: number;
  page: number;
  limit: number;
};

/**
 * Recherche / liste publique des fiches publiées.
 *
 * 400 = query refusée par le DTO (`kind` hors enum, `q` trop long) : traduit
 * en phrase française plutôt que de montrer le JSON Nest brut.
 */
export async function searchEntries(params: SearchEntriesParams = {}): Promise<SearchEntriesPage> {
  const query = new URLSearchParams();

  if (params.q) query.set('q', params.q);
  if (params.kind) query.set('kind', params.kind);
  if (params.difficulty) query.set('difficulty', params.difficulty);
  if (params.stack) query.set('stack', params.stack);
  if (params.tag) query.set('tag', params.tag);
  if (params.page !== undefined) query.set('page', String(params.page));
  if (params.limit !== undefined) query.set('limit', String(params.limit));

  const suffix = query.size > 0 ? `?${query.toString()}` : '';
  const response = await apiFetch(`/entries${suffix}`);

  if (response.status === 400) {
    throw new Error('Cette recherche n’est pas valide.');
  }
  if (!response.ok) {
    throw new Error('Impossible de charger les fiches');
  }

  return response.json() as Promise<SearchEntriesPage>;
}

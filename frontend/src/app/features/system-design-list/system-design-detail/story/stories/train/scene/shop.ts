import type { SearchLocale } from './rules';

/** What the shop finds. The words are samples. */
const FOUND: Readonly<Record<string, readonly string[]>> = {
  'ca·EN': ['Candle', 'Camera', 'Carpet'],
  'caf·EN': ['Cafe table', 'Cafe lights', 'Cafetiere'],
  'cafe·EN': ['Cafe table', 'Cafe lights', 'Cafe mug'],
  'ca·FR': ['Cadre photo', 'Canapé', 'Carafe'],
  'caf·FR': ['Cafetière', 'Café moulu', 'Tasse à café'],
  'cafe·FR': ['Cafetière', 'Café moulu', 'Tasse à café'],
};

export const rowsOf = (key: string): readonly string[] => FOUND[key] ?? [];

/** The words around the box, in the two languages of the page. */
export const PAGE_WORDS: Readonly<Record<SearchLocale, Readonly<Record<'box' | 'idle' | 'none' | 'error' | 'retry', string>>>> = {
  en: { box: 'Search the shop', idle: 'Type to search', none: 'No results for', error: 'Search did not answer.', retry: 'Retry' },
  fr: { box: 'Chercher', idle: 'Tapez pour chercher', none: 'Aucun résultat pour', error: 'Pas de réponse.', retry: 'Réessayer' },
};

const TONES = ['#17917f', '#8a3fa6', '#2f6fd0', '#d98a12', '#d23b5b'];
/** Every train has a colour. Its parcels and the results on the page have it too. */
export const toneOf = (n: number): string => TONES[(n - 1) % TONES.length];

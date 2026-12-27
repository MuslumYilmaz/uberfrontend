/** What a search reads of one task. */
export interface SearchableTask {
  title: string;
  tags: readonly string[];
  description: string;
  /** Other names a reader may type with the task: its technology ("js debounce"). */
  also?: string;
}

/** The texts of a task as the search compares them; a list builds them once per task. */
export interface SearchIndex {
  title: string;
  tags: readonly string[];
  description: string;
  titleWords: string;
  allWords: string;
}

/** Lowercase words between spaces, without accents or punctuation: "Promise.all" reads " promise all ". */
function asWords(text: string): string {
  const words = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/[^\p{L}\p{N}_]+/gu, ' ')
    .trim();
  return words ? ` ${words} ` : '';
}

export function buildSearchIndex(task: SearchableTask): SearchIndex {
  const titleWords = asWords(task.title);
  return {
    title: task.title.toLowerCase(),
    tags: task.tags.map((tag) => tag.toLowerCase()),
    description: task.description.toLowerCase(),
    titleWords,
    allWords: [titleWords, ...task.tags.map(asWords), asWords(task.description), asWords(task.also ?? '')].join(''),
  };
}

/**
 * How well a task answers a search, for a list that shows the lowest rank first:
 * 0 its title has the text, or every word of it; 1 a tag or its description has the text as typed; 2 every word is
 * somewhere in its title, tags, description or technology; -1 no match. An empty search matches every task.
 * A word may be the start of a longer one: "array" finds "arrays", and a list narrows while a word is typed. A single
 * letter starts far too many: it counts as a word of its own ("O(n)", "C++"), unless it is the end of what is typed.
 */
export function searchRank(index: SearchIndex, search: string): number {
  const text = search.trim().toLowerCase();
  if (!text || index.title.includes(text)) return 0;

  const words = asWords(text).split(' ').filter(Boolean);
  const unfinished = /[\p{L}\p{N}_]$/u.test(text) ? words.length - 1 : -1;
  const starts = words.map((word, i) => (word.length > 1 || i === unfinished ? ` ${word}` : ` ${word} `));
  const hasEveryWord = (haystack: string) => starts.length > 0 && starts.every((start) => haystack.includes(start));
  if (hasEveryWord(index.titleWords)) return 0;
  if (index.tags.some((tag) => tag.includes(text)) || index.description.includes(text)) return 1;
  return hasEveryWord(index.allWords) ? 2 : -1;
}

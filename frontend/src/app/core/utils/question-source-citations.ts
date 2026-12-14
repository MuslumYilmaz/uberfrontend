import type { QuestionSource } from '../models/question.model';
import { normalizeQuestionSources } from './question-sources.util';
import { isUnlinkedSourceUrl } from './unlinked-source-hosts';

// Kept out of question-sources.util.ts, which the first page load needs: only task detail pages load this.
/** schema.org `citation` entries for a question's public interview reports; competing prep sites are left out. */
export function buildQuestionSourceCitations(
  sources: QuestionSource[] | null | undefined,
): Array<Record<string, unknown>> {
  return normalizeQuestionSources(sources).filter((source) => !isUnlinkedSourceUrl(source.url)).map((source) => ({
    '@type': 'CreativeWork',
    name: source.label,
    url: source.url,
    ...(source.publisher ? { publisher: { '@type': 'Organization', name: source.publisher } } : {}),
    ...(source.date ? { datePublished: source.date } : {}),
  }));
}

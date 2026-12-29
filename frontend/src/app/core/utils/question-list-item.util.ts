import type { Question } from '../models/question.model';

/** A question as lists show it: no answer, solution or check. */
export type QuestionListItem = Pick<
  Question,
  'id' | 'title' | 'type' | 'technology' | 'access' | 'difficulty' | 'tags' | 'importance' | 'companies' | 'description' | 'questionFormat'
> & {
  shortDescription?: string;
};

const MAX_DESCRIPTION_LENGTH = 220;

/** scripts/sync-cdn-assets.mjs also loads this, for the list files the browser reads, so keep it free of Angular. */
export function toQuestionListItem(q: Question): QuestionListItem {
  const shortDescription = extractShortDescription(q.description);
  return {
    id: q.id,
    title: q.title,
    type: q.type,
    technology: q.technology,
    access: q.access,
    difficulty: q.difficulty,
    tags: Array.isArray(q.tags) ? q.tags : [],
    importance: Number(q.importance ?? 0),
    companies: Array.isArray(q.companies) ? q.companies : [],
    questionFormat: q.questionFormat,
    description: shortDescription || undefined,
    shortDescription: shortDescription || undefined,
  };
}

function extractShortDescription(description: Question['description']): string {
  const text =
    typeof description === 'string'
      ? description
      : description?.summary?.trim() || description?.text?.trim() || '';
  const normalized = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized.length > MAX_DESCRIPTION_LENGTH
    ? `${normalized.slice(0, MAX_DESCRIPTION_LENGTH - 1).trimEnd()}…`
    : normalized;
}

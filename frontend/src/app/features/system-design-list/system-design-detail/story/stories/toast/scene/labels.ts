import { Label } from '../../../engine/labels';

export type LabelId =
  | 'command' | 'waiting' | 'timeout' | 'dismiss' | 'gone' | 'moved' | 'viewport' | 'store' | 'coordinator' | 'announcer' | 'speech';

/** The texts of `command` and `speech` change. */
export const LABELS: readonly Label<LabelId>[] = [
  { id: 'command', kind: 'code', text: '' },
  { id: 'waiting', kind: 'note', text: 'waiting' },
  { id: 'timeout', kind: 'code', text: 'timeout' },
  { id: 'dismiss', kind: 'code', text: 'dismiss' },
  { id: 'gone', kind: 'note', text: 'already gone' },
  { id: 'moved', kind: 'note', text: 'same toast, no ding' },
  { id: 'viewport', kind: 'part', text: 'Toast viewport' },
  { id: 'store', kind: 'part', text: 'Toast store' },
  { id: 'coordinator', kind: 'part', text: 'Lifecycle coordinator' },
  { id: 'announcer', kind: 'part', text: 'Announcer' },
  { id: 'speech', kind: 'speech', text: '' },
];
export const PART_LABELS = ['viewport', 'store', 'coordinator', 'announcer'] as const satisfies readonly LabelId[];

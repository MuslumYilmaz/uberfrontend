import { Label } from '../../../engine/labels';

export type LabelId =
  | 'wait' | 'server' | 'abort' | 'late' | 'away' | 'copy' | 'misfit' | 'fit' | 'missing' | 'box' | 'controller' | 'cache' | 'search' | 'list';

/** The text of `wait` changes. */
export const LABELS: readonly Label<LabelId>[] = [
  { id: 'wait', kind: 'code', text: '' },
  { id: 'server', kind: 'note', text: 'the server' },
  { id: 'abort', kind: 'code', text: 'stop train 1' },
  { id: 'late', kind: 'note', text: '1 is here, 2 is wanted' },
  { id: 'away', kind: 'note', text: 'turned away' },
  { id: 'copy', kind: 'note', text: 'a copy' },
  { id: 'misfit', kind: 'note', text: 'EN is not FR' },
  { id: 'fit', kind: 'note', text: 'cafe EN: it fits' },
  { id: 'missing', kind: 'note', text: 'train 5 is missing' },
  { id: 'box', kind: 'part', text: 'Search box' },
  { id: 'controller', kind: 'part', text: 'Search controller' },
  { id: 'cache', kind: 'part', text: 'Cache' },
  { id: 'search', kind: 'part', text: 'Search function' },
  { id: 'list', kind: 'part', text: 'Results list' },
];

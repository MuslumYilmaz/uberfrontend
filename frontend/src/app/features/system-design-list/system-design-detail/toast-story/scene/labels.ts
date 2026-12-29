import { Point, clamp } from './math';

export type LabelId =
  | 'command' | 'waiting' | 'timeout' | 'dismiss' | 'gone' | 'moved' | 'viewport' | 'store' | 'coordinator' | 'announcer' | 'speech';

export interface Label {
  readonly id: LabelId;
  readonly kind: 'code' | 'note' | 'part' | 'speech';
  readonly text: string;
}

/** Small names that follow things in the room. The texts of `command` and `speech` change. */
export const LABELS: readonly Label[] = [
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

export interface LabelPlace {
  /** Which point of the label stands at the place: 0 is its left or upper edge, 1 the right or lower one. */
  readonly anchor?: Point;
  /** Pixels away from the place. */
  readonly offset?: Point;
  readonly text?: string;
}

export class Labels {
  constructor(
    private readonly elements: ReadonlyMap<LabelId, HTMLElement>,
    private readonly width: number,
    private readonly height: number,
  ) {}

  /** `place` is a point on the screen. The label stays inside the scene. */
  show(id: LabelId, place: readonly [number, number, ...unknown[]], opacity: number, { anchor = [0.5, 1], offset = [0, 0], text }: LabelPlace = {}): void {
    const element = this.elements.get(id);
    if (!element) return;
    element.style.opacity = opacity.toFixed(2);
    if (opacity <= 0) return;
    if (text !== undefined && element.textContent !== text) element.textContent = text;
    const { offsetWidth: width, offsetHeight: height } = element;
    const x = clamp(place[0] + offset[0] - width * anchor[0], 8, this.width - width - 8);
    const y = clamp(place[1] + offset[1] - height * anchor[1], 6, this.height - height - 6);
    element.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }

  hide(...ids: readonly LabelId[]): void {
    for (const id of ids) {
      const element = this.elements.get(id);
      if (element) element.style.opacity = '0';
    }
  }
}

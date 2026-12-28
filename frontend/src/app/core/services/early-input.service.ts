import { DOCUMENT, Injectable, NgZone, inject } from '@angular/core';

/** What `assets/early-input.js` keeps from the moment the page shows until the app runs. */
export type EarlyInput = {
  /** The fields a reader changed, with what they entered, and the sections (`details`) they opened or closed. */
  fields: { field: HTMLElement; value?: string; checked?: boolean; open?: boolean }[];
  /** The button pressed last: one that is pressed again because nothing happened is still pressed once. */
  press: { target: Element; at: number } | null;
  /** The parts of the page that already answer by themselves. */
  live: Element[];
  stop: () => void;
};

/** A press that waited longer than this is dropped: by then the reader does not expect it any more. */
const PRESS_LIFETIME_MS = 10_000;

/**
 * Hands over what a reader did on a prerendered page before the app ran, which on a slow phone takes seconds: the text
 * they typed, which hydration empties, the sections they opened, which it closes, and the last button they pressed.
 * Links need no help, the browser follows them.
 *
 * Angular's own event replay is not used. It repeats every press, so a menu tapped twice opens and closes; it waits for
 * all requests to end; handlers that call preventDefault() throw in it; and the first download has no room for it.
 */
@Injectable({ providedIn: 'root' })
export class EarlyInputService {
  private readonly zone = inject(NgZone);
  private readonly early = (inject(DOCUMENT).defaultView as (Window & { __faEarlyInput?: EarlyInput }) | null)?.__faEarlyInput;

  /** Call it once `part` has its listeners. From then on its input goes to the app directly. */
  handOver(part: Element | null | undefined): void {
    const early = this.early;
    if (!early || !part || early.live.includes(part)) return;
    early.live.push(part);

    const fields = early.fields.filter(({ field }) => part.contains(field));
    early.fields = early.fields.filter((entry) => !fields.includes(entry));
    const press = early.press && part.contains(early.press.target) ? early.press : null;
    if (press) early.press = null;
    if (!fields.length && !press) return;

    // After the render that called this: each event below brings its own. But before the reader's next key, which the
    // text below would write over.
    this.zone.runOutsideAngular(() => queueMicrotask(() => {
      fields.forEach(({ field, value, checked, open }) => {
        if (open !== undefined) {
          const section = field as HTMLDetailsElement;
          // A change tells the app by itself; a section that stands as the reader left it does not.
          if (section.open === open) section.dispatchEvent(new Event('toggle'));
          else section.open = open;
          return;
        }
        const input = field as HTMLInputElement;
        const toggle = input.type === 'checkbox' || input.type === 'radio';
        if (toggle) input.checked = checked === true;
        else input.value = value ?? '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        if (toggle || field.tagName === 'SELECT') input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      if (press?.target.isConnected && Date.now() - press.at < PRESS_LIFETIME_MS) {
        press.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      }
    }));
  }

  /** The whole page answers now. */
  finish(page: Element): void {
    this.handOver(page);
    this.early?.stop();
  }
}

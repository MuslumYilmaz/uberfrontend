import { NavigationSkipped, Router, Scroll } from '@angular/router';
import { filter, firstValueFrom, of, timeout } from 'rxjs';

const STATE_KEY = 'toastStory';
/** The router answers a step within a frame or two, or not at all while the app still starts. */
const ROUTER_MS = 400;

export interface StoryStep {
  /** The story is on the screen after this step. */
  readonly inStory: boolean;
  /** The guide stays, and the browser has not animated the step itself. */
  readonly animated: boolean;
}

/**
 * The open story has its own entry in the browser's history, at the address of the guide: Back closes the story, and
 * Forward opens it again.
 */
export class StoryHistory {
  /** Resolves when the router is done with the last step. It drops a navigation that starts before that. */
  settled: Promise<void> = Promise.resolve();

  /** An entry from before a reload has another id, so it counts as a plain one. */
  private readonly id = `${Date.now()}-${Math.random()}`;
  /** The address of the guide. Empty until the story opens for the first time. */
  private address = '';
  private inStory = false;

  constructor(private readonly router: Router, private readonly stepped: (step: StoryStep) => void) {}

  enter(): void {
    if (this.inStory) return;
    history.pushState({ ...history.state, [STATE_KEY]: this.id }, '');
    this.address = location.href;
    this.inStory = true;
    window.addEventListener('popstate', this.onPopState);
  }

  /** Goes back to the guide, and `stepped` hears when the browser is there. False: there is no such step to take. */
  leave(): boolean {
    if (this.inStory && history.state?.[STATE_KEY] === this.id) {
      history.back();
      return true;
    }
    this.inStory = false;
    return false;
  }

  destroy(): void {
    // The server destroys every page after writing it, and has no window.
    if (this.address) window.removeEventListener('popstate', this.onPopState);
  }

  private readonly onPopState = (event: PopStateEvent): void => {
    const inStory = event.state?.[STATE_KEY] === this.id;
    if (inStory === this.inStory) return;
    this.inStory = inStory;
    const sameAddress = location.href === this.address;
    if (sameAddress) this.settled = this.holdPage(window.scrollY);
    this.stepped({ inStory, animated: sameAddress && !event.hasUAVisualTransition });
  };

  /** The router finds the address unchanged, and scrolls the guide to its top. This puts it back before it is painted. */
  private async holdPage(top: number): Promise<void> {
    const scrolled = await firstValueFrom(this.router.events.pipe(
      filter((event) => event instanceof Scroll && event.routerEvent instanceof NavigationSkipped),
      timeout({ first: ROUTER_MS, with: () => of(null) }),
    ));
    if (scrolled) window.scrollTo({ top, behavior: 'instant' });
  }
}

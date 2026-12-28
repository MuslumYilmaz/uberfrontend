import { ToastQueue } from './queue';
import { TOAST_LIFE } from './timeline';

describe('ToastQueue', () => {
  const FRAME = 1 / 30;
  let queue: ToastQueue;
  let now: number;

  const wait = (seconds: number) => {
    for (const end = now + seconds; now < end;) {
      now += FRAME;
      queue.tick(now, FRAME);
    }
  };
  const send = (count: number) => {
    for (let i = 0; i < count; i++) queue.send(now);
  };
  const visible = () => queue.view().visible.map((toast) => toast?.n ?? null);
  const queued = () => queue.view().queued.map(({ n }) => n);

  beforeEach(() => {
    queue = new ToastQueue();
    now = 0;
  });

  it('shows three toasts at most, and the fourth takes the first slot that comes free', () => {
    send(4);
    wait(2);
    expect(visible()).toEqual([1, 2, 3]);
    expect(queued()).toEqual([4]);

    queue.remove(2, now);
    wait(2);
    expect(visible()).toEqual([1, 4, 3]);
    expect(queued()).toEqual([]);
  });

  it('starts the time of a toast when it comes up, so one that waits loses none', () => {
    send(4);
    while (!visible().includes(4)) wait(FRAME);
    expect(now).toBeGreaterThan(TOAST_LIFE);

    wait(TOAST_LIFE - 0.2);
    expect(visible()).toEqual([4, null, null]);
    wait(0.4);
    expect(visible()).toEqual([null, null, null]);
  });

  it('lets only the first of two requests remove a toast', () => {
    send(1);
    wait(2);
    expect(queue.remove(1, now)).toBeTrue();
    expect(queue.remove(1, now)).toBeFalse();
  });

  it('keeps a toast that needs an answer until the first answer', () => {
    queue.send(now, true);
    wait(TOAST_LIFE * 3);
    expect(visible()).toEqual([1, null, null]);

    queue.answer(1, 'Edit undone', now);
    queue.answer(1, 'Conflict resolved', now);
    expect(queue.all[0].text).toBe('Edit undone');
    wait(1.5);
    expect(visible()).toEqual([null, null, null]);
  });

  it('stops the time of a toast while the reader is on it', () => {
    send(1);
    wait(2);
    queue.hold(1, true);
    wait(TOAST_LIFE * 2);
    expect(visible()).toEqual([1, null, null]);

    queue.hold(1, false);
    wait(TOAST_LIFE);
    expect(visible()).toEqual([null, null, null]);
  });

  it('announces a toast when it comes up, and only once', () => {
    send(1);
    expect(queue.announced).toBeNull();
    wait(2);
    const first = queue.announced;
    expect(first?.text).toBe('Profile saved');
    wait(TOAST_LIFE);
    expect(queue.announced).toBe(first);
  });
});

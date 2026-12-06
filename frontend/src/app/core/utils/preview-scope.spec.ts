import { PreviewScopeOptions, previewScopeScript } from './preview-scope';

describe('previewScopeScript', () => {
  const frames: HTMLIFrameElement[] = [];
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  afterEach(() => {
    for (const frame of frames.splice(0)) frame.remove();
  });

  /** A same-origin frame that ran `before`, then the scope script; returns its window. */
  async function frameWith(options: PreviewScopeOptions, before = ''): Promise<any> {
    const frame = document.createElement('iframe');
    frames.push(frame);
    frame.srcdoc = `<!doctype html><html><head><script>${before}</script><script>${previewScopeScript(options)}</script>`
      + '</head><body><p>scope</p></body></html>';
    document.body.appendChild(frame);
    const deadline = Date.now() + 5_000;
    while (Date.now() < deadline) {
      const win = frame.contentWindow as any;
      if (win && typeof win.__FA_GET_PREVIEW_LEAKS === 'function') return win;
      await sleep(20);
    }
    throw new Error('the scope script never ran');
  }

  const variants: Array<[string, PreviewScopeOptions]> = [
    ['React', { ignoreDocumentEvents: ['selectionchange'] }],
    ['Vue', {}],
    ['Angular', { resolveListenersPerCall: true }],
  ];

  for (const [name, options] of variants) {
    describe(`in a one-shot ${name} document`, () => {
      it('counts a timeout until it fires or is cleared, an interval until it is cleared, and runs a string timer', async () => {
        const win = await frameWith(options);
        const leaks = () => win.__FA_GET_PREVIEW_LEAKS();

        win.setTimeout(() => undefined, 20);
        const interval = win.setInterval(() => undefined, 10);
        win.clearTimeout(win.setTimeout(() => undefined, 5_000));
        expect(leaks().timers).toBe(2);

        await sleep(80);
        expect(leaks().timers).toBe(1);
        win.clearInterval(interval);
        expect(leaks().timers).toBe(0);

        win.setTimeout('window.RAN_FROM_STRING = true', 0);
        await sleep(30);
        expect(win.RAN_FROM_STRING).toBeTrue();
        expect(leaks().timers).toBe(0);
      });

      it('counts the timers started after the baseline', async () => {
        const win = await frameWith(options);
        const before = win.setTimeout(() => undefined, 5_000);
        win.__FA_MARK_PREVIEW_TIMER_BASELINE();
        const after = win.setInterval(() => undefined, 5_000);

        expect(win.__FA_GET_PREVIEW_TIMER_LEAKS()).toBe(1);
        win.clearInterval(after);
        expect(win.__FA_GET_PREVIEW_TIMER_LEAKS()).toBe(0);
        win.clearTimeout(before);
      });

      it('counts the document listeners a preview adds and removes', async () => {
        const win = await frameWith(options);
        const onClick = () => undefined;

        win.document.addEventListener('click', onClick);
        expect(win.__FA_GET_PREVIEW_LEAKS().documentListeners).toBe(1);
        win.document.removeEventListener('click', onClick);
        expect(win.__FA_GET_PREVIEW_LEAKS().documentListeners).toBe(0);

        win.document.addEventListener('selectionchange', onClick);
        expect(win.__FA_GET_PREVIEW_LEAKS().documentListeners).toBe(name === 'React' ? 0 : 1);
      });
    });
  }

  it('reaches EventTarget on every call when asked, so a later patch such as zone.js is honored', async () => {
    // A patch made after the scope script, as zone.js makes when Angular loads.
    const patch = 'window.PATCHED = 0;';
    for (const [perCall, expected] of [[true, 1], [false, 0]] as const) {
      const win = await frameWith({ resolveListenersPerCall: perCall }, patch);
      const original = win.EventTarget.prototype.addEventListener;
      win.EventTarget.prototype.addEventListener = function (this: EventTarget, ...args: unknown[]) {
        win.PATCHED += 1;
        return original.apply(this, args);
      };
      win.document.addEventListener('click', () => undefined);
      expect(win.PATCHED).withContext(`per call: ${perCall}`).toBe(expected);
    }
  });

  describe('in a persistent host', () => {
    it('follows nothing before the scope opens, so the host keeps its own set-up', async () => {
      const win = await frameWith({ host: true });
      let fired = 0;
      win.setInterval(() => { fired += 1; }, 10);
      win.document.addEventListener('click', () => { fired += 100; });

      win.__FA_RESET_PREVIEW_SCOPE();
      await sleep(40);
      win.document.dispatchEvent(new win.Event('click'));

      expect(win.__FA_GET_PREVIEW_SCOPE()).toEqual({ timers: 0, documentListeners: 0, windowListeners: 0, animationFrames: 0 });
      expect(fired % 100).toBeGreaterThan(0);
      expect(fired).toBeGreaterThanOrEqual(100);
    });

    it('clears every timer, interval, animation frame and listener the scope started', async () => {
      const win = await frameWith({ host: true });
      const calls = { timeout: 0, interval: 0, frame: 0, click: 0, windowEvent: 0 };
      win.__FA_BEGIN_PREVIEW_SCOPE();
      win.setTimeout(() => { calls.timeout += 1; }, 400);
      win.setInterval(() => { calls.interval += 1; }, 10);
      const loop = () => { calls.frame += 1; win.requestAnimationFrame(loop); };
      win.requestAnimationFrame(loop);
      win.document.addEventListener('click', () => { calls.click += 1; }, { capture: true });
      win.addEventListener('fa-window-probe', () => { calls.windowEvent += 1; });
      await sleep(50);
      expect(calls.interval).toBeGreaterThan(0);
      expect(win.__FA_GET_PREVIEW_SCOPE()).toEqual(jasmine.objectContaining({ timers: 2, documentListeners: 1, windowListeners: 1 }));

      win.__FA_RESET_PREVIEW_SCOPE();
      const stopped = { ...calls };
      await sleep(120);
      win.document.dispatchEvent(new win.Event('click'));
      win.dispatchEvent(new win.Event('fa-window-probe'));

      expect(calls).toEqual(stopped);
      expect(calls.timeout).toBe(0);
      expect(win.__FA_GET_PREVIEW_SCOPE()).toEqual({ timers: 0, documentListeners: 0, windowListeners: 0, animationFrames: 0 });
    });

    it('clears through the page\'s own functions first, so a wrapper such as zone.js lets go of what it wrapped', async () => {
      const win = await frameWith({ host: true });
      // Installed after the scope script, as zone.js is when Angular loads: it keeps each timer and frame it wraps until
      // its own clear runs.
      const kept = new Set<string>();
      for (const kind of ['Timeout', 'Interval']) {
        const set = win[`set${kind}`];
        const clear = win[`clear${kind}`];
        win[`set${kind}`] = (fn: () => void, delay: number) => {
          const id = set.call(win, fn, delay);
          kept.add(`${kind} ${id}`);
          return id;
        };
        win[`clear${kind}`] = (id: number) => {
          kept.delete(`${kind} ${id}`);
          return clear.call(win, id);
        };
      }
      const request = win.requestAnimationFrame;
      const cancel = win.cancelAnimationFrame;
      win.requestAnimationFrame = (fn: FrameRequestCallback) => {
        const id = request.call(win, fn);
        kept.add(`Frame ${id}`);
        return id;
      };
      win.cancelAnimationFrame = (id: number) => {
        kept.delete(`Frame ${id}`);
        return cancel.call(win, id);
      };
      win.__FA_BEGIN_PREVIEW_SCOPE();
      win.setTimeout(() => undefined, 400);
      win.setInterval(() => undefined, 10);
      win.requestAnimationFrame(() => undefined);
      expect(kept.size).toBe(3);

      win.__FA_RESET_PREVIEW_SCOPE();

      expect([...kept]).toEqual([]);
      expect(win.__FA_GET_PREVIEW_SCOPE()).toEqual({ timers: 0, documentListeners: 0, windowListeners: 0, animationFrames: 0 });
    });

    it('stops following a listener the code removes itself, and keeps the framework\'s own document events', async () => {
      const win = await frameWith({ host: true, ignoreDocumentEvents: ['selectionchange'] });
      let selection = 0;
      const onKey = () => undefined;
      win.__FA_BEGIN_PREVIEW_SCOPE();
      win.document.addEventListener('keydown', onKey);
      win.document.addEventListener('keydown', onKey);
      expect(win.__FA_GET_PREVIEW_SCOPE().documentListeners).toBe(1);
      win.document.removeEventListener('keydown', onKey);
      expect(win.__FA_GET_PREVIEW_SCOPE().documentListeners).toBe(0);

      win.document.addEventListener('selectionchange', () => { selection += 1; });
      win.__FA_RESET_PREVIEW_SCOPE();
      win.document.dispatchEvent(new win.Event('selectionchange'));

      expect(selection).toBe(1);
    });
  });
});

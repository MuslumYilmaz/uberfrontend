import type { Browser, Page } from '@playwright/test';
import { expect, test } from '../fixtures';

// The page fetches each preview runtime once and writes it into every preview document (core/utils/vendor-inline.ts),
// so an Angular preview document is 9 MB. Edits render in the open host document (preview-host-kernel.ts); the Rebuild
// button loads a new one. These guard the cost: memory over many rebuilds and edits, and time against the frame
// downloading the runtimes itself, as it did before.

const RUNTIME_FILE = /\/assets\/vendor\/(?:react|react-dom|babel|vue|typescript)\//;
const CDN_RESPONSES = new Map<string, Promise<{ status: number; headers: Record<string, string>; body: string }>>();

/** Serves Angular's packages from memory after the first download, so the rebuilds measure the preview, not the CDN. */
async function cacheCdnResponses(page: Page): Promise<void> {
  await page.route(/^https:\/\/cdn\.jsdelivr\.net\/npm\//, async (route) => {
    const url = route.request().url();
    let pending = CDN_RESPONSES.get(url);
    if (!pending) {
      pending = route.fetch().then(async (response) => ({
        status: response.status(),
        headers: Object.fromEntries(Object.entries(response.headers()).filter(([name]) =>
          !['content-encoding', 'content-length', 'transfer-encoding'].includes(name.toLowerCase()))),
        body: await response.text(),
      }));
      CDN_RESPONSES.set(url, pending);
    }
    try {
      await route.fulfill(await pending);
    } catch {
      CDN_RESPONSES.delete(url);
      await route.continue();
    }
  });
}

async function waitForPreview(page: Page): Promise<void> {
  const frame = page.frameLocator('iframe[title="Framework live preview"]');
  await expect(frame.locator('.value').first()).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('.preview-loading')).toHaveCount(0, { timeout: 60_000 });
  await expect(page.getByTestId('framework-preview-error')).toHaveCount(0);
}

/**
 * Rebuilds the preview and returns the milliseconds from the click to the new document's own ready report, timed in
 * the page: Playwright's waits poll at growing intervals and would round the result up.
 */
async function rebuild(page: Page): Promise<number> {
  const elapsed = await page.evaluate(() => new Promise<number>((resolve) => {
    const started = performance.now();
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== 'FA_PREVIEW_LIFECYCLE' || event.data?.state !== 'render-ready') return;
      window.removeEventListener('message', onMessage);
      resolve(performance.now() - started);
    };
    window.addEventListener('message', onMessage);
    document.querySelector<HTMLButtonElement>('[data-testid="framework-rebuild-preview"]')!.click();
  }));
  await waitForPreview(page);
  return elapsed;
}

/** Records when the first preview reports ready, in milliseconds from the start of the navigation. */
async function recordFirstReady(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.addEventListener('message', (event) => {
      const data = event.data as { type?: string; state?: string } | null;
      const record = window as unknown as { __firstPreviewReady?: number };
      if (data?.type === 'FA_PREVIEW_LIFECYCLE' && data.state === 'render-ready' && record.__firstPreviewReady === undefined) {
        record.__firstPreviewReady = performance.now();
      }
    });
  });
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

test.describe('framework preview runtime cost', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium-only measurement');

  test('thirty Angular rebuilds leave the page heap where five left it', async ({ page }) => {
    test.setTimeout(300_000);
    await cacheCdnResponses(page);
    await page.goto('/angular/coding/angular-counter-starter');
    await expect(page.getByTestId('coding-detail-page')).toBeVisible({ timeout: 60_000 });
    await waitForPreview(page);

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('HeapProfiler.enable');
    const usedHeap = async () => {
      await cdp.send('HeapProfiler.collectGarbage');
      return (await cdp.send('Runtime.getHeapUsage')).usedSize;
    };

    for (let build = 0; build < 5; build += 1) await rebuild(page);
    const afterFive = await usedHeap();
    for (let build = 0; build < 25; build += 1) await rebuild(page);
    const afterThirty = await usedHeap();

    const mb = (bytes: number) => Math.round(bytes / 1024 / 1024);
    test.info().annotations.push({ type: 'heap', description: `after 5: ${mb(afterFive)} MB, after 30: ${mb(afterThirty)} MB` });
    // A document kept per rebuild would add 9 MB each, 225 MB over the 25.
    expect(afterThirty - afterFive).toBeLessThan(40 * 1024 * 1024);
  });

  test('a React edit renders in the open host sooner than a new document loads', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('/react/coding/react-counter');
    await expect(page.getByTestId('coding-detail-page')).toBeVisible({ timeout: 60_000 });
    await waitForPreview(page);

    const fresh: number[] = [];
    for (let build = 0; build < 3; build += 1) fresh.push(await rebuild(page));
    const edits: number[] = [];
    for (let edit = 1; edit <= 3; edit += 1) {
      // From the edit to the render's ready report, timed in the page; the workspace waits 200 ms for typing to pause.
      edits.push(await page.evaluate((count) => new Promise<number>((resolve) => {
        const started = performance.now();
        const onMessage = (event: MessageEvent) => {
          if (event.data?.type !== 'FA_PREVIEW_LIFECYCLE' || event.data?.state !== 'render-ready') return;
          window.removeEventListener('message', onMessage);
          resolve(performance.now() - started);
        };
        window.addEventListener('message', onMessage);
        const model = (window as any).monaco.editor.getModels().find((candidate: any) => String(candidate.uri).includes('src/App.tsx'));
        model.setValue(`export default function App() {\n  return <div className="value">${count}</div>;\n}\n`);
      }), edit));
      await waitForPreview(page);
    }

    const freshMs = median(fresh);
    const renderMs = median(edits) - 200;
    test.info().annotations.push({ type: 'React rebuild ms', description: JSON.stringify({ newDocument: Math.round(freshMs), editRender: Math.round(renderMs) }) });
    expect(renderMs).toBeLessThan(freshMs);
  });

  test('Angular edits render in one host sooner than a new document loads, and thirty leave its heap where five left it', async ({ page }) => {
    test.setTimeout(300_000);
    await cacheCdnResponses(page);
    await page.goto('/angular/coding/angular-counter-starter');
    await expect(page.getByTestId('coding-detail-page')).toBeVisible({ timeout: 60_000 });
    await waitForPreview(page);

    const fresh: number[] = [];
    for (let build = 0; build < 3; build += 1) fresh.push(await rebuild(page));
    const host = page.frames().find((frame) => frame.url().startsWith('blob:'))!;
    const opened = host.url();
    // The host's own heap: a sandboxed frame may run in a process of its own.
    const cdp = await page.context().newCDPSession(host).catch(() => page.context().newCDPSession(page));
    await cdp.send('HeapProfiler.enable');
    const usedHeap = async () => {
      await cdp.send('HeapProfiler.collectGarbage');
      return (await cdp.send('Runtime.getHeapUsage')).usedSize;
    };

    const edits: number[] = [];
    const edit = async (count: number) => {
      // From the edit to the render's ready report, timed in the page; the workspace waits 200 ms for typing to pause.
      edits.push(await page.evaluate((value) => new Promise<number>((resolve) => {
        const started = performance.now();
        const onMessage = (event: MessageEvent) => {
          if (event.data?.type !== 'FA_PREVIEW_LIFECYCLE' || event.data?.state !== 'render-ready') return;
          window.removeEventListener('message', onMessage);
          resolve(performance.now() - started);
        };
        window.addEventListener('message', onMessage);
        const model = (window as any).monaco.editor.getModels()
          .find((candidate: any) => String(candidate.uri).includes('src/app/app.component.ts'));
        model.setValue("import { Component } from '@angular/core';\n\n"
          + `@Component({ selector: 'app-root', template: '<div class="value">${value}</div>' })\nexport class AppComponent {}\n`);
      }), count));
      await expect(page.frameLocator('iframe[title="Framework live preview"]').locator('.value')).toHaveText(String(count));
    };
    for (let count = 1; count <= 5; count += 1) await edit(count);
    const afterFive = await usedHeap();
    for (let count = 6; count <= 30; count += 1) await edit(count);
    const afterThirty = await usedHeap();

    const mb = (bytes: number) => Math.round(bytes / 1024 / 1024);
    const freshMs = median(fresh);
    const renderMs = median(edits) - 200;
    test.info().annotations.push({ type: 'Angular rebuild ms', description: JSON.stringify({ newDocument: Math.round(freshMs), editRender: Math.round(renderMs) }) });
    test.info().annotations.push({ type: 'Angular host heap', description: `after 5 edits: ${mb(afterFive)} MB, after 30: ${mb(afterThirty)} MB` });
    expect(host.url()).toBe(opened);
    expect(renderMs).toBeLessThan(freshMs);
    // Each build's modules stay in the document's module map: 2 MB over these 25 edits on an M-series Mac (2026-12-06).
    // This guards against a large cost per edit, such as a compiler or a document kept; an app this small kept alive
    // adds too little to show here, so react-framework-checks.prod.spec.ts checks that no edit keeps one.
    expect(afterThirty - afterFive).toBeLessThan(10 * 1024 * 1024);
  });

  test('a React preview with the runtimes written in starts as fast as one whose frame downloads them, and rebuilds within 400 ms of it', async ({ browser, baseURL }) => {
    test.setTimeout(300_000);

    async function measure(written: boolean): Promise<{ first: number; rebuilds: number[] }> {
      const context = await (browser as Browser).newContext({ baseURL });
      const page = await context.newPage();
      if (!written) {
        // Refuse the page's own fetch (a frame's request carries ?cors=1): each frame then loads the runtimes itself.
        await page.route((url) => RUNTIME_FILE.test(url.pathname) && !url.search, (route) => route.abort());
      }
      await recordFirstReady(page);
      await page.goto('/react/coding/react-counter');
      await waitForPreview(page);
      const first = await page.evaluate(() => (window as unknown as { __firstPreviewReady: number }).__firstPreviewReady);
      const rebuilds: number[] = [];
      for (let build = 0; build < 3; build += 1) rebuilds.push(await rebuild(page));
      await context.close();
      return { first, rebuilds };
    }

    await measure(true); // warm the dev server
    const runs = { written: [] as number[], downloaded: [] as number[], writtenRebuild: [] as number[], downloadedRebuild: [] as number[] };
    for (let round = 0; round < 3; round += 1) {
      const downloaded = await measure(false);
      const written = await measure(true);
      runs.downloaded.push(downloaded.first);
      runs.written.push(written.first);
      runs.downloadedRebuild.push(median(downloaded.rebuilds));
      runs.writtenRebuild.push(median(written.rebuilds));
    }

    const first = { written: median(runs.written), downloaded: median(runs.downloaded) };
    const rebuilt = { written: median(runs.writtenRebuild), downloaded: median(runs.downloadedRebuild) };
    test.info().annotations.push({ type: 'first preview ms', description: JSON.stringify(first) });
    test.info().annotations.push({ type: 'rebuild ms', description: JSON.stringify(rebuilt) });
    expect(first.written).toBeLessThanOrEqual(Math.max(first.downloaded * 1.5, first.downloaded + 1000));
    // Here the frame's download costs nothing: the server is this machine. What is left is parsing the runtimes from
    // the document instead of from a stream, about 145 ms a rebuild on an M-series Mac (2026-12-06). On the live site
    // the download is the larger cost: a rebuild took a median 300 ms there with it, against 218 ms on the production
    // build without it, on the same Mac.
    expect(rebuilt.written - rebuilt.downloaded).toBeLessThanOrEqual(400);
  });
});

import { Injectable, NgZone, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PREVIEW_VENDOR_SCRIPTS, PreviewVendorTech, inlineVendorScriptTag } from '../utils/vendor-inline';

/**
 * How long a build waits for a vendor file still on its way. Past that the file's tag keeps its src for this build, and
 * the frame downloads it itself, as before this cache existed. Today the frame would wait for the same download, so the
 * wait is only a bound for a request that hangs.
 */
export const VENDOR_SOURCE_WAIT_MS = 20_000;

/**
 * Fetches each vendor file of the framework previews once per page, through the page's HTTP cache, and keeps it ready
 * as an inline script (vendor-inline.ts). It holds one framework's files at a time: asking for another framework's
 * drops the rest, so TypeScript's 9 MB do not stay in memory after the visitor moves on to a React task.
 */
@Injectable({ providedIn: 'root' })
export class VendorSourceCacheService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly zone = inject(NgZone);
  /** Inline script per absolute file URL; a failed fetch is dropped, so the next build asks again. */
  private readonly tags = new Map<string, Promise<string>>();

  /** The inline scripts of `tech`'s vendor files that are ready within `waitMs`, by vendor path. */
  async inlineTags(
    tech: PreviewVendorTech,
    origin: string,
    waitMs = VENDOR_SOURCE_WAIT_MS,
  ): Promise<ReadonlyMap<string, string>> {
    const ready = new Map<string, string>();
    if (!this.isBrowser || typeof fetch !== 'function' || !origin) return ready;

    const files = (PREVIEW_VENDOR_SCRIPTS[tech] ?? []).map((path) => ({ path, url: new URL(path, origin).href }));
    const wanted = new Set(files.map((file) => file.url));
    for (const url of [...this.tags.keys()]) {
      if (!wanted.has(url)) this.tags.delete(url);
    }

    const loads = files.map(({ path, url }) =>
      this.load(path, url).then((tag) => { ready.set(path, tag); }, () => undefined));
    await this.settleWithin(Promise.all(loads), waitMs);
    // A copy: a file that arrives after the wait goes to the next build, not into this one's result.
    return new Map(ready);
  }

  private load(path: string, url: string): Promise<string> {
    const cached = this.tags.get(url);
    if (cached) return cached;
    const pending = this.zone.runOutsideAngular(() => fetchInlineTag(path, url));
    this.tags.set(url, pending);
    pending.catch(() => {
      if (this.tags.get(url) === pending) this.tags.delete(url);
    });
    return pending;
  }

  private settleWithin(work: Promise<unknown>, ms: number): Promise<void> {
    return new Promise<void>((resolve) => {
      // Outside the zone: a bound on a slow download must not hold the app unstable for its whole length.
      const timer = this.zone.runOutsideAngular(() => setTimeout(resolve, ms));
      const done = () => {
        clearTimeout(timer);
        resolve();
      };
      work.then(done, done);
    });
  }
}

async function fetchInlineTag(path: string, url: string): Promise<string> {
  const response = await fetch(url, { credentials: 'same-origin' });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  // A rewrite to the app shell answers 200 with HTML; only a script may go into the preview.
  const type = response.headers.get('content-type') || '';
  if (!/javascript|ecmascript/i.test(type)) throw new Error(`${url} is not a script (${type || 'no content type'})`);
  return inlineVendorScriptTag(path, await response.text(), url);
}

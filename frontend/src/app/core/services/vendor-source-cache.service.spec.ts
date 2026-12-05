import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PREVIEW_VENDOR_SCRIPTS, VENDOR_PATHS } from '../utils/vendor-inline';
import { VendorSourceCacheService } from './vendor-source-cache.service';

describe('VendorSourceCacheService', () => {
  const origin = 'https://frontendatlas.test';
  const url = (path: string) => `${origin}${path}`;
  const script = (body: string, type = 'application/javascript; charset=utf-8') =>
    new Response(body, { status: 200, headers: { 'content-type': type } });
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  let fetchSpy: jasmine.Spy;

  function create(platform = 'browser'): VendorSourceCacheService {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
    return TestBed.inject(VendorSourceCacheService);
  }

  function fetchesOf(path: string): number {
    return fetchSpy.calls.allArgs().filter(([requested]) => requested === url(path)).length;
  }

  beforeEach(() => {
    fetchSpy = spyOn(window, 'fetch').and.callFake(async (input: RequestInfo | URL) => script(`/* ${String(input)} */`));
  });

  it('fetches each file of a framework once, and later builds take it from memory', async () => {
    const cache = create();

    const first = await cache.inlineTags('react', origin);
    const second = await cache.inlineTags('react', origin);

    expect([...first.keys()]).toEqual([...PREVIEW_VENDOR_SCRIPTS.react]);
    expect(second).toEqual(first);
    for (const path of PREVIEW_VENDOR_SCRIPTS.react) {
      expect(fetchesOf(path)).withContext(path).toBe(1);
      expect(first.get(path)).toContain(`data-fa-vendor-inline="${path}"`);
    }
    // Same-origin, through the page's HTTP cache: no cache mode that would skip it.
    expect(fetchSpy.calls.argsFor(0)[1]).toEqual({ credentials: 'same-origin' });
  });

  it('asks again for a file that failed, and keeps the ones that arrived', async () => {
    let babelAttempts = 0;
    fetchSpy.and.callFake(async (input: RequestInfo | URL) => {
      if (String(input) === url(VENDOR_PATHS.babel) && ++babelAttempts === 1) throw new TypeError('Failed to fetch');
      return script('/* ok */');
    });
    const cache = create();

    const first = await cache.inlineTags('react', origin);
    const second = await cache.inlineTags('react', origin);

    expect([...first.keys()]).toEqual([VENDOR_PATHS.react, VENDOR_PATHS.reactDom]);
    expect([...second.keys()]).toEqual([...PREVIEW_VENDOR_SCRIPTS.react]);
    expect(fetchesOf(VENDOR_PATHS.babel)).toBe(2);
    expect(fetchesOf(VENDOR_PATHS.react)).toBe(1);
  });

  it('never inlines an answer that is not a script, such as the app shell, or an error status', async () => {
    fetchSpy.and.callFake(async (input: RequestInfo | URL) => {
      if (String(input) === url(VENDOR_PATHS.vue)) return script('<!doctype html><html></html>', 'text/html; charset=utf-8');
      if (String(input) === url(VENDOR_PATHS.vueCompilerSfc)) return new Response('missing', { status: 404 });
      return script('/* ok */');
    });
    const cache = create();

    const tags = await cache.inlineTags('vue', origin);
    await cache.inlineTags('vue', origin);

    expect([...tags.keys()]).toEqual([VENDOR_PATHS.babel]);
    expect(fetchesOf(VENDOR_PATHS.vue)).toBe(2);
    expect(fetchesOf(VENDOR_PATHS.vueCompilerSfc)).toBe(2);
  });

  it('gives a build the files that are ready by its deadline, and the late one to the next build', async () => {
    let releaseTypescript!: (response: Response) => void;
    fetchSpy.and.callFake(() => new Promise<Response>((resolve) => { releaseTypescript = resolve; }));
    const cache = create();

    const early = await cache.inlineTags('angular', origin, 30);
    releaseTypescript(script('var ts = {};'));
    await wait(0);
    const late = await cache.inlineTags('angular', origin, 30);

    expect(early.size).toBe(0);
    expect([...late.keys()]).toEqual([VENDOR_PATHS.typescript]);
    // The second build took the download the first one had started.
    expect(fetchesOf(VENDOR_PATHS.typescript)).toBe(1);
  });

  it('holds one framework at a time, so TypeScript does not stay after a React task', async () => {
    const cache = create();

    await cache.inlineTags('angular', origin);
    await cache.inlineTags('react', origin);
    await cache.inlineTags('angular', origin);
    await cache.inlineTags('angular', origin);

    expect(fetchesOf(VENDOR_PATHS.typescript)).toBe(2);
    expect(fetchesOf(VENDOR_PATHS.babel)).toBe(1);
  });

  it('does nothing on the server', async () => {
    const cache = create('server');

    expect((await cache.inlineTags('react', origin)).size).toBe(0);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('reads the real vendor files from the app\'s assets', async () => {
    fetchSpy.and.callThrough();
    const cache = create();

    const tags = await cache.inlineTags('vue', location.origin);

    expect([...tags.keys()]).toEqual([...PREVIEW_VENDOR_SCRIPTS.vue]);
    for (const [path, tag] of tags) {
      const payload = tag.slice(tag.indexOf('>') + 1, tag.lastIndexOf('</script>'));
      // Vue's compiler alone is 1.6 MB; the payload carries the file and never a "<".
      expect(payload.length).withContext(path).toBeGreaterThan(100_000);
      expect(payload).withContext(path).not.toContain('<');
    }
  }, 30_000);
});

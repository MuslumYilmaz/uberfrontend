import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { makePreviewHostHtml } from '../utils/preview-host-kernel';
import { PREVIEW_HOST_BUILDERS, withPreviewHostId } from '../utils/preview-host-protocol';
import { VENDOR_PATHS, inlineVendorScriptTag, vendorScriptTag } from '../utils/vendor-inline';
import { PreviewBuilderService } from './preview-builder.service';
import { VendorSourceCacheService } from './vendor-source-cache.service';

describe('PreviewBuilderService', () => {
  const frames: HTMLIFrameElement[] = [];
  const objectUrls: string[] = [];

  afterEach(() => {
    for (const frame of frames.splice(0)) frame.remove();
    for (const objectUrl of objectUrls.splice(0)) URL.revokeObjectURL(objectUrl);
  });

  function create(): PreviewBuilderService {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });
    return TestBed.inject(PreviewBuilderService);
  }

  function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((done) => { resolve = done; });
    return { promise, resolve };
  }

  /** Every script the document would load from /assets/vendor/; the preview should need none. */
  function vendorSources(html: string): string[] {
    return (html.match(/<script\b[^>]*\ssrc="[^"]*\/assets\/vendor\/[^"]*"/g) ?? []);
  }

  /** Loads the preview into a frame sandboxed like the live preview and the checks, and waits for its lifecycle report. */
  function lifecycleIn(html: string, load: 'srcdoc' | 'blob'): Promise<{ state: string; error: string }> {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frames.push(frame);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        window.removeEventListener('message', onMessage);
        reject(new Error(`the ${load} preview reported nothing`));
      }, 25_000);
      function onMessage(event: MessageEvent) {
        if (event.source !== frame.contentWindow || event.data?.type !== 'FA_PREVIEW_LIFECYCLE') return;
        clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        resolve({ state: event.data.state, error: event.data.error });
      }
      window.addEventListener('message', onMessage);
      if (load === 'srcdoc') {
        frame.srcdoc = html;
      } else {
        const objectUrl = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
        objectUrls.push(objectUrl);
        frame.src = objectUrl;
      }
      document.body.appendChild(frame);
    });
  }

  async function waitFor(condition: () => boolean): Promise<void> {
    const deadline = Date.now() + 20_000;
    while (!condition()) {
      if (Date.now() > deadline) throw new Error('the frame never answered');
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  }

  /** Loads `html` into a same-origin frame and returns its window once `ready` holds. */
  async function openSameOrigin(html: string, ready: (win: any) => boolean): Promise<any> {
    const frame = document.createElement('iframe');
    frames.push(frame);
    frame.srcdoc = html;
    document.body.appendChild(frame);
    const deadline = Date.now() + 25_000;
    while (Date.now() < deadline) {
      const win = frame.contentWindow as any;
      if (win && ready(win)) return win;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    throw new Error('the preview never got ready');
  }

  describe('persistent hosts', () => {
    const reactHost = PREVIEW_HOST_BUILDERS.react;
    const angularHost = PREVIEW_HOST_BUILDERS.angular;

    afterEach(() => {
      PREVIEW_HOST_BUILDERS.react = reactHost;
      PREVIEW_HOST_BUILDERS.angular = angularHost;
    });

    it('has none for a framework without a host builder', async () => {
      delete PREVIEW_HOST_BUILDERS.angular;
      const service = create();

      await expectAsync(service.buildHostDocument('angular')).toBeRejectedWithError('The angular preview has no persistent host');
      await expectAsync(service.buildRenderPayload('angular', {})).toBeRejectedWithError('The angular preview has no persistent host');
    });

    it('builds a host with the runtimes written in, which renders the payload of a build in a sandboxed frame', async () => {
      PREVIEW_HOST_BUILDERS.react = async () => ({
        host: (assetBase: string) => makePreviewHostHtml({
          title: 'React host',
          head: vendorScriptTag(VENDOR_PATHS.react, `${assetBase}${VENDOR_PATHS.react}`),
          body: '<div id="root"></div>',
          scripts: '<script>window.__FA_PREVIEW_HOST.register({ render: function (payload, context) {'
            + " var root = document.getElementById('root'); root.textContent = payload.text + ' with React ' + typeof React;"
            + " context.notify('render-ready'); parent.postMessage({ type: 'rendered', text: root.textContent }, '*'); } });</script>",
        }),
        payload: (files: Record<string, string>) => ({ text: files['src/App.tsx'] }),
      });
      const service = create();

      const html = await service.buildHostDocument('react');
      const payload = await service.buildRenderPayload('react', { 'src/App.tsx': 'hello' });

      expect(vendorSources(html)).toEqual([]);
      expect(payload).toEqual({ text: 'hello' });
      const frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frames.push(frame);
      const objectUrl = URL.createObjectURL(new Blob([withPreviewHostId(html, 'service-host')], { type: 'text/html' }));
      objectUrls.push(objectUrl);
      const messages: Array<Record<string, unknown>> = [];
      const listener = (event: MessageEvent) => {
        if (event.source === frame.contentWindow) messages.push(event.data);
      };
      window.addEventListener('message', listener);
      try {
        frame.src = objectUrl;
        document.body.appendChild(frame);
        await waitFor(() => messages.some((message) => message['type'] === 'FA_PREVIEW_HOST_READY'));
        expect(messages[0]).toEqual({ type: 'FA_PREVIEW_HOST_READY', version: 3, hostId: 'service-host' });

        frame.contentWindow!.postMessage({ type: 'FA_PREVIEW_RENDER', version: 3, token: 'first', payload }, '*');
        await waitFor(() => messages.some((message) => message['type'] === 'rendered'));

        expect(messages.find((message) => message['type'] === 'rendered')).toEqual({ type: 'rendered', text: 'hello with React object' });
        expect(messages.find((message) => message['type'] === 'FA_PREVIEW_LIFECYCLE'))
          .toEqual({ type: 'FA_PREVIEW_LIFECYCLE', version: 3, token: 'first', state: 'render-ready', error: '' });
      } finally {
        window.removeEventListener('message', listener);
      }
    }, 30_000);
  });

  it('starts the vendor download together with the build and writes the files into the document', async () => {
    const service = create();
    const vendor = TestBed.inject(VendorSourceCacheService);
    const tags = deferred<ReadonlyMap<string, string>>();
    const built = deferred<string>();
    const inlineTags = spyOn(vendor, 'inlineTags').and.returnValue(tags.promise);
    spyOn<any>(service, 'buildHtml').and.returnValue(built.promise);
    const babelTag = vendorScriptTag(VENDOR_PATHS.babel, 'https://frontendatlas.test/babel.js');
    const babelInline = inlineVendorScriptTag(VENDOR_PATHS.babel, 'window.Babel = {};', 'https://frontendatlas.test/babel.js');

    const result = service.build('react', { 'src/App.tsx': '' });

    // The download is under way before the document is ready.
    expect(inlineTags).toHaveBeenCalledOnceWith('react', location.origin);
    built.resolve(`<!doctype html><html><head>${babelTag}</head><body></body></html>`);
    tags.resolve(new Map([[VENDOR_PATHS.babel, babelInline]]));

    expect(await result).toBe(`<!doctype html><html><head>${babelInline}</head><body></body></html>`);
  });

  it('builds again after a worker that could not start, as in a tab that stayed open over a release', async () => {
    const pageWorker = window.Worker;
    let started = 0;
    // A browser reports the lost file once; the worker answers nothing after that.
    class LostWorker {
      terminate = () => undefined;
      postMessage = () => undefined;
      addEventListener(type: string, listener: () => void) {
        if (type !== 'error') return;
        started += 1;
        setTimeout(listener);
      }
    }
    (window as any).Worker = LostWorker;
    try {
      const service = create();
      spyOn(TestBed.inject(VendorSourceCacheService), 'inlineTags').and.resolveTo(new Map());
      const files = { 'src/App.vue': '<template><p>Built twice</p></template>' };

      expect(await service.build('vue', files)).toContain('Built twice');
      expect(await service.build('vue', files)).toContain('Built twice');
      expect(started).toBe(2);
    } finally {
      (window as any).Worker = pageWorker;
    }
  });

  it('leaves the src tags when no vendor file is at hand, so the frame loads them as it did before', async () => {
    const service = create();
    spyOn(TestBed.inject(VendorSourceCacheService), 'inlineTags').and.resolveTo(new Map());

    const html = await service.build('vue', { 'src/App.vue': '<template><p class="hello">Hello</p></template>' });

    expect(vendorSources(html).length).toBe(3);
    expect(html).not.toContain('data-fa-vendor-inline');
  });

  it('builds a React preview that renders in a sandboxed frame, loaded both ways the workspace loads it, with no runtime to download', async () => {
    const service = create();

    const html = await service.build('react', {
      'src/App.tsx': 'export default function App() { return <p className="hello">Hello</p>; }',
    });

    expect(vendorSources(html)).toEqual([]);
    expect(html.match(/data-fa-vendor-inline="/g)?.length).toBe(3);
    expect(await lifecycleIn(html, 'blob')).toEqual({ state: 'render-ready', error: '' });
    expect(await lifecycleIn(html, 'srcdoc')).toEqual({ state: 'render-ready', error: '' });
  }, 60_000);

  it('builds a Vue preview that compiles and mounts its component with no runtime to download', async () => {
    const service = create();

    const html = await service.build('vue', {
      'src/App.vue': '<template><p class="hello">{{ greeting }}</p></template>\n'
        + '<script setup lang="ts">\nconst greeting: string = \'Hello\';\n</script>\n',
    });
    const win = await openSameOrigin(html, (w) =>
      !!w.document?.querySelector('.hello') || !!w.document?.getElementById('_fa_overlay_meta')?.textContent);

    expect(vendorSources(html)).toEqual([]);
    expect(win.document.getElementById('_fa_overlay_msg')?.textContent || '').toBe('');
    expect(win.document.querySelector('.hello')?.textContent).toBe('Hello');
  }, 60_000);

  it('builds an Angular preview whose TypeScript compiler is written into the document', async () => {
    const service = create();
    const html = await service.build('angular', {
      'src/main.ts': "import { bootstrapApplication } from '@angular/platform-browser';\n"
        + "import { AppComponent } from './app/app.component';\nbootstrapApplication(AppComponent);\n",
      'src/app/app.component.ts': "import { Component } from '@angular/core';\n"
        + "@Component({ selector: 'app-root', template: '<p>Angular</p>' })\nexport class AppComponent {}\n",
    });

    expect(vendorSources(html)).toEqual([]);
    expect(html.match(/data-fa-vendor-inline="/g)?.length).toBe(1);
    // The head alone: the body would start Angular, whose packages come from a CDN this test does not reach.
    const head = `${html.slice(0, html.indexOf('</head>'))}</head><body><script>window.HEAD_DONE = true;</script></body></html>`;
    const win = await openSameOrigin(head, (w) => w.HEAD_DONE === true);

    expect(typeof win.ts?.transpileModule).toBe('function');
  }, 60_000);
});

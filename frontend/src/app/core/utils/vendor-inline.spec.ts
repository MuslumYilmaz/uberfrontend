import { makeAngularPreviewHtmlV1 } from './angular-preview-builder';
import { makeReactPreviewHtml } from './react-preview-builder';
import {
  PREVIEW_VENDOR_SCRIPTS,
  PreviewVendorTech,
  VENDOR_PATHS,
  inlineVendorScriptTag,
  inlineVendorScripts,
  scriptSafeStringLiteral,
  vendorScriptTag,
} from './vendor-inline';
import { makeVuePreviewHtml } from './vue-preview-builder';

describe('vendor-inline', () => {
  const frames: HTMLIFrameElement[] = [];

  afterEach(() => {
    for (const frame of frames.splice(0)) frame.remove();
  });

  /** Loads `html` into a same-origin frame and returns its window once `ready` holds. */
  async function open(html: string, ready: (win: any) => boolean): Promise<any> {
    const frame = document.createElement('iframe');
    frames.push(frame);
    frame.srcdoc = html;
    document.body.appendChild(frame);
    const deadline = Date.now() + 10_000;
    while (Date.now() < deadline) {
      const win = frame.contentWindow as any;
      if (win && win.document?.readyState === 'complete' && ready(win)) return win;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    throw new Error('the frame never got ready');
  }

  function documentWith(head: string, body = ''): string {
    return `<!doctype html><html><head><meta charset="utf-8">${head}</head><body>${body}</body></html>`;
  }

  it('runs a file whose text would end or extend a script element, exactly as written, as a classic script', async () => {
    const path = '/assets/vendor/test/tricky.js';
    const source = [
      "const LEXICAL = 'a top-level const';",
      '// a comment with </script> and <!-- and <script> in it',
      'var TEXTS = ["</script>", "</SCRIPT >", "<!--", "<script>", "-->", "$&", "$1", "$$", "\\u2028", "\u00e9", '
        + '"\ud83d\ude00", "\\u0000", String.raw`</script>`, /<!--/u.source, /<\\/script>/.source];',
    ].join('\n');
    const html = inlineVendorScripts(
      documentWith(vendorScriptTag(path, '/missing.js'), '<p id="after">after</p><script>window.AFTER = typeof LEXICAL;</script>'),
      new Map([[path, inlineVendorScriptTag(path, source, `${location.origin}${path}`)]]),
    );

    const win = await open(html, (w) => w.AFTER !== undefined);

    expect(win.TEXTS).toEqual([
      '</script>', '</SCRIPT >', '<!--', '<script>', '-->', '$&', '$1', '$$', '\u2028', '\u00e9', '\ud83d\ude00', '\u0000',
      '</script>', '<!--', '<\\/script>',
    ]);
    // The rest of the document was parsed, and a later script sees the file's top-level const.
    expect(win.document.getElementById('after')?.textContent).toBe('after');
    expect(win.AFTER).toBe('string');
    // Both script elements left the document once the file had run; the later script is all that is left.
    expect(win.document.scripts.length).toBe(1);
  });

  it('names the vendor file, not the preview document, in an error thrown from its code', async () => {
    const path = '/assets/vendor/test/thrower.js';
    const sourceUrl = `${location.origin}${path}`;
    const html = inlineVendorScripts(
      documentWith(vendorScriptTag(path, '/missing.js'), [
        '<script>',
        "window.addEventListener('error', function (event) {",
        '  event.preventDefault();',
        '  window.SEEN = { filename: event.filename, message: event.message };',
        '});',
        'setTimeout(function () { window.VendorFn(); });',
        '</script>',
      ].join('\n')),
      new Map([[path, inlineVendorScriptTag(path, "window.VendorFn = function () { throw new Error('vendor failure'); };", sourceUrl)]]),
    );

    const win = await open(html, (w) => !!w.SEEN);

    expect(win.SEEN.filename).toBe(sourceUrl);
    expect(win.SEEN.message).toContain('vendor failure');
  });

  it('replaces only the tags whose file it has, and leaves the others to load from their src', () => {
    const reactTag = vendorScriptTag(VENDOR_PATHS.react, 'https://example.test/react.js', 'crossorigin="anonymous"');
    const babelTag = vendorScriptTag(VENDOR_PATHS.babel, 'https://example.test/babel.js', 'crossorigin="anonymous"');
    const html = documentWith(`${reactTag}\n${babelTag}`);
    const inline = inlineVendorScriptTag(VENDOR_PATHS.react, 'window.React = {};', 'https://example.test/react.js');

    const result = inlineVendorScripts(html, new Map([[VENDOR_PATHS.react, inline]]));

    expect(result).toBe(documentWith(`${inline}\n${babelTag}`));
    expect(inlineVendorScripts(result, new Map([[VENDOR_PATHS.react, inline]]))).toBe(result);
    expect(inlineVendorScripts(html, new Map())).toBe(html);
  });

  it('writes a string literal with no "<", ">" or non-ASCII character that reads back as the same text', () => {
    const value = '</script><!--<script>\u2028\u2029\u00e9\ud83d\ude00\ud800"\\\n\t\u0000$&';
    const literal = scriptSafeStringLiteral(value);

    expect(literal).not.toMatch(/[<>\u007f-\uffff]/);
    expect(new Function(`return ${literal};`)()).toBe(value);
  });

  describe('the builders', () => {
    const files: Record<PreviewVendorTech, Record<string, string>> = {
      react: { 'src/App.tsx': 'export default function App() { return <p>React</p>; }' },
      vue: { 'src/App.vue': '<template><p>Vue</p></template>' },
      angular: {
        'src/main.ts': "import { bootstrapApplication } from '@angular/platform-browser';\n"
          + "import { AppComponent } from './app/app.component';\nbootstrapApplication(AppComponent);\n",
        'src/app/app.component.ts': "import { Component } from '@angular/core';\n"
          + "@Component({ selector: 'app-root', template: '<p>Angular</p>' })\nexport class AppComponent {}\n",
      },
    };
    const builders: Record<PreviewVendorTech, (files: Record<string, string>, base: string) => string> = {
      react: makeReactPreviewHtml,
      vue: makeVuePreviewHtml,
      angular: makeAngularPreviewHtmlV1,
    };

    for (const tech of Object.keys(files) as PreviewVendorTech[]) {
      it(`mark every vendor script of the ${tech} preview, in the order the cache knows`, () => {
        const html = builders[tech](files[tech], 'https://frontendatlas.com');
        const marked = [...html.matchAll(/data-fa-vendor="([^"]+)"/g)].map((match) => match[1]);
        const vendorTags = (html.match(/<script\b[^>]*>/gi) ?? []).filter((tag) => tag.includes('/assets/vendor/'));

        expect(marked).toEqual([...PREVIEW_VENDOR_SCRIPTS[tech]]);
        // A vendor script without the mark would download again on every rebuild.
        expect(vendorTags.length).toBe(marked.length);
        for (const tag of vendorTags) expect(tag).toContain('data-fa-vendor="');
      });
    }
  });
});

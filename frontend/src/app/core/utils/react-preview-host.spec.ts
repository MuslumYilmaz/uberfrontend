import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PreviewBuilderService } from '../services/preview-builder.service';
import { SandboxedPreviewHost } from './preview-host.testing';
import { makeReactRenderPayload } from './react-preview-builder';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** App.tsx whose component renders `jsx`, with `effect` run once after mount; both can report with parent.postMessage. */
function app(jsx: string, effect = '', imports = ''): Record<string, string> {
  return {
    'src/App.tsx': [
      `import React, { useEffect } from 'react';${imports}`,
      'export default function App() {',
      `  useEffect(() => { ${effect} }, []);`,
      `  return ${jsx};`,
      '}',
    ].join('\n'),
  };
}

const probe = (type: string, fields: string) => `parent.postMessage({ type: '${type}', ${fields} }, '*');`;

/** The React host built as the workspace builds it, runtimes written in, in a frame sandboxed like the live preview. */
class ReactHost extends SandboxedPreviewHost {
  override render(files: Record<string, string>) {
    return super.render(makeReactRenderPayload(files));
  }
}

describe('React preview host', () => {
  let host: ReactHost;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });
    const html = await TestBed.inject(PreviewBuilderService).buildHostDocument('react');
    expect(html).not.toMatch(/<script\b[^>]*\ssrc="[^"]*\/assets\/vendor\//);
    host = new ReactHost();
    await host.open(html);
  }, 30_000);

  afterEach(() => host.close());

  it('renders each build in the same document, in place of the last one, and reports each as ready', async () => {
    const first = await host.render(app('<p className="first">first</p>'));
    const second = await host.render(app('<p className="second">second</p>', probe('dom', "root: document.getElementById('root').innerHTML")));

    expect(first.lifecycle['state']).toBe('render-ready');
    expect(second.lifecycle['state']).toBe('render-ready');
    expect((await host.waitFor((message) => message.type === 'dom'))['root']).toBe('<p class="second">second</p>');
  });

  it('runs the last build\'s effect cleanups, then stops what it left running', async () => {
    await host.render(app('<p>first</p>',
      "setInterval(() => parent.postMessage({ type: 'tick' }, '*'), 20);"
        + "document.addEventListener('keydown', () => parent.postMessage({ type: 'old key' }, '*'));"
        + "return () => parent.postMessage({ type: 'cleanup' }, '*');"));
    await host.waitFor((message) => message.type === 'tick');

    await host.render(app('<p>second</p>',
      "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' })); parent.postMessage({ type: 'dispatched' }, '*');"));
    await host.waitFor((message) => message.type === 'dispatched');
    const ticks = host.of('tick').length;
    await sleep(200);

    expect(host.of('cleanup').length).toBe(1);
    expect(host.of('tick').length).toBeLessThanOrEqual(ticks + 1);
    expect(host.of('old key')).toEqual([]);
  });

  it('gives each build empty storage', async () => {
    await host.render(app('<p>first</p>', "localStorage.setItem('draft', 'kept');"));

    await host.render(app('<p>second</p>', probe('storage', "items: localStorage.length, draft: localStorage.getItem('draft')")));

    expect(await host.waitFor((message) => message.type === 'storage')).toEqual({ type: 'storage', items: 0, draft: null });
  });

  it('recovers from a compile error and from a render error on the next build', async () => {
    const broken = await host.render({ 'src/App.tsx': 'export default function App() {\n  return <div>;\n}\n' });
    expect(broken.lifecycle['state']).toBe('compile-error');
    expect(broken.lifecycle['error']).toBeTruthy();

    const throwing = await host.render(app("(() => { throw new Error('render broke'); })()"));
    expect(throwing.lifecycle['state']).toBe('runtime-error');
    expect(throwing.lifecycle['error']).toContain('render broke');

    const fixed = await host.render(app('<p className="fixed">fixed</p>',
      probe('after', "overlay: getComputedStyle(document.getElementById('_fa_overlay')).display,"
        + " root: document.getElementById('root').innerHTML")));
    expect(fixed.lifecycle['state']).toBe('render-ready');
    expect(await host.waitFor((message) => message.type === 'after'))
      .toEqual({ type: 'after', overlay: 'none', root: '<p class="fixed">fixed</p>' });
  });

  it('stops a loop that never ends, names its file and line, and renders the next build', async () => {
    const files = (condition: string) => ({
      'src/App.tsx': "import { digits } from './digits';\nexport default function App() {\n  return <p>{digits(120)}</p>;\n}",
      'src/digits.ts': [
        'export function digits(value: number) {',
        '  let count = 0;',
        `  while (${condition}) { value = Math.floor(value / 10); count += 1; }`,
        '  return count;',
        '}',
      ].join('\n'),
    });
    const started = performance.now();

    const endless = await host.render(files('value >= 0'));

    expect(endless.lifecycle['state']).toBe('runtime-error');
    expect(endless.lifecycle['error']).toContain('Stopped a loop that ran for more than 1 second without ending (digits.ts:3)');
    // React renders a failed tree a second time; that try must not wait for the limit again.
    expect(performance.now() - started).toBeLessThan(1_900);

    expect((await host.render(files('value > 0'))).lifecycle['state']).toBe('render-ready');
  });

  it('swaps the build\'s stylesheet and drops a portal the last build left in the body', async () => {
    await host.render({
      ...app('ReactDOM.createPortal(<div className="modal">modal</div>, document.body)'),
      'src/App.css': 'body { background-color: rgb(255, 0, 0); }',
    });

    await host.render({
      ...app('<p>second</p>', probe('page', "background: getComputedStyle(document.body).backgroundColor,"
        + " modals: document.querySelectorAll('.modal').length")),
      'src/App.css': 'body { background-color: rgb(0, 0, 255); }',
    });

    expect(await host.waitFor((message) => message.type === 'page'))
      .toEqual({ type: 'page', background: 'rgb(0, 0, 255)', modals: 0 });
  });

  it('keeps React\'s events working after many builds, with nothing logged as an error', async () => {
    for (let build = 1; build <= 3; build += 1) await host.render(app(`<p>build ${build}</p>`));

    await host.render(app(
      "<button onClick={() => parent.postMessage({ type: 'clicked' }, '*')}>press</button>",
      "document.querySelector('button').click();",
    ));
    await host.waitFor((message) => message.type === 'clicked');

    expect(host.of('FA_PREVIEW_CONSOLE').filter((message) => message['level'] === 'error')).toEqual([]);
    expect(host.of('FA_PREVIEW_LIFECYCLE').map((message) => message['state'])).toEqual(Array(4).fill('render-ready'));
  });
});

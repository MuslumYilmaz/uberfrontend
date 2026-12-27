import { makePreviewHostHtml } from './preview-host-kernel';
import { withPreviewHostId } from './preview-host-protocol';

/**
 * The kernel in a frame sandboxed like the live preview, with a framework-less adapter: each payload carries the markup
 * to render, a stylesheet and a script run during the render. Scripts report back with parent.postMessage.
 */
const ADAPTER = `<script>
window.__FA_PREVIEW_HOST.register({
  render: function(payload, context){
    context.setUserCss(payload.css || '');
    document.getElementById('root').innerHTML = payload.html || '';
    window.__CONTEXT = context;
    if (payload.script) (0, eval)(payload.script);
    if (payload.throws) throw new Error(payload.throws);
    if (!payload.manualReady) context.notify('render-ready');
  }
});
</script>`;
const BODY = '<div id="root"></div><div id="_fa_overlay" style="display:none">overlay</div>';
const HOST_ID = 'host-under-test';

type Message = { type?: string; token?: string; [key: string]: unknown };

class SandboxedHost {
  readonly messages: Message[] = [];
  private frame!: HTMLIFrameElement;
  private url = '';
  private renders = 0;

  async open(): Promise<Message> {
    const html = withPreviewHostId(makePreviewHostHtml({ title: 'Test host', body: BODY, scripts: ADAPTER }), HOST_ID);
    this.url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    this.frame = document.createElement('iframe');
    this.frame.setAttribute('sandbox', 'allow-scripts');
    // In view: a frame out of sight gets no animation frames.
    this.frame.style.cssText = 'position:fixed;left:0;top:0;width:240px;height:160px;border:0;z-index:2147483647;';
    window.addEventListener('message', this.onMessage);
    this.frame.src = this.url;
    document.body.appendChild(this.frame);
    return this.waitFor((message) => message.type === 'FA_PREVIEW_HOST_READY');
  }

  close(): void {
    window.removeEventListener('message', this.onMessage);
    this.frame?.remove();
    if (this.url) URL.revokeObjectURL(this.url);
  }

  /** Sends a render and returns its token. */
  send(payload: Record<string, unknown>): string {
    const token = `render-${++this.renders}`;
    this.post({ type: 'FA_PREVIEW_RENDER', version: 3, token, payload });
    return token;
  }

  /** Sends a render and waits for its first lifecycle report. */
  async render(payload: Record<string, unknown>): Promise<{ token: string; lifecycle: Message }> {
    const token = this.send(payload);
    const lifecycle = await this.waitFor((message) => message.type === 'FA_PREVIEW_LIFECYCLE' && message.token === token);
    return { token, lifecycle };
  }

  async debug(token: string): Promise<Message> {
    this.post({ type: 'FA_PREVIEW_DEBUG', version: 3, token });
    return this.waitFor((message) => message.type === 'FA_PREVIEW_DEBUG_REPLY' && message.token === token);
  }

  post(message: Message): void {
    this.frame.contentWindow!.postMessage(message, '*');
  }

  of(type: string): Message[] {
    return this.messages.filter((message) => message.type === type);
  }

  async waitFor(predicate: (message: Message) => boolean, timeoutMs = 5_000): Promise<Message> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const found = this.messages.find(predicate);
      if (found) return found;
      await sleep(10);
    }
    throw new Error(`no such message; got ${JSON.stringify(this.messages.map((message) => message.type))}`);
  }

  private onMessage = (event: MessageEvent) => {
    if (event.source === this.frame?.contentWindow) this.messages.push(event.data);
  };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('preview host kernel', () => {
  let host: SandboxedHost;

  beforeEach(() => {
    host = new SandboxedHost();
  });

  afterEach(() => host.close());

  it('says it is ready under the id the workspace gave it, and renders a build', async () => {
    expect(await host.open()).toEqual({ type: 'FA_PREVIEW_HOST_READY', version: 3, hostId: HOST_ID });

    const { token, lifecycle } = await host.render({ html: '<p>first</p>' });

    expect(lifecycle).toEqual({ type: 'FA_PREVIEW_LIFECYCLE', version: 3, token, state: 'render-ready', error: '' });
  });

  it('stops the last build\'s timeouts and intervals before the next one renders', async () => {
    await host.open();
    await host.render({
      script: "setInterval(function(){ parent.postMessage({ type: 'tick' }, '*'); }, 20);"
        + "setTimeout(function(){ parent.postMessage({ type: 'late' }, '*'); }, 300);",
    });
    await host.waitFor((message) => message.type === 'tick');

    const { token } = await host.render({ html: '<p>second</p>' });
    const ticks = host.of('tick').length;
    await sleep(400);

    expect(host.of('tick').length).toBeLessThanOrEqual(ticks + 1);
    expect(host.of('late')).toEqual([]);
    expect((await host.debug(token))['scope']).toEqual({ timers: 0, documentListeners: 0, windowListeners: 0, animationFrames: 0 });
  });

  it('cancels the last build\'s animation frame loop', async () => {
    await host.open();
    await host.render({
      script: "function loop(){ parent.postMessage({ type: 'frame' }, '*'); requestAnimationFrame(loop); } requestAnimationFrame(loop);",
    });
    await host.waitFor(() => host.of('frame').length >= 2);

    await host.render({ html: '<p>second</p>' });
    const frames = host.of('frame').length;
    await sleep(250);

    expect(host.of('frame').length).toBeLessThanOrEqual(frames + 1);
  });

  it('removes the document and window listeners the last build added', async () => {
    // A custom event on window: the browser may send a real resize while the frame lays out.
    await host.open();
    await host.render({
      script: "document.addEventListener('click', function(){ parent.postMessage({ type: 'old click' }, '*'); });"
        + "window.addEventListener('fa-window-probe', function(){ parent.postMessage({ type: 'old window listener' }, '*'); });",
    });

    const { token } = await host.render({
      script: "document.dispatchEvent(new Event('click')); window.dispatchEvent(new Event('fa-window-probe'));"
        + "parent.postMessage({ type: 'dispatched' }, '*');",
    });
    await host.waitFor((message) => message.type === 'dispatched');

    expect(host.of('old click')).toEqual([]);
    expect(host.of('old window listener')).toEqual([]);
    expect((await host.debug(token))['scope']).toEqual(jasmine.objectContaining({ documentListeners: 0, windowListeners: 0 }));
  });

  it('gives each build empty storage', async () => {
    await host.open();
    await host.render({ script: "localStorage.setItem('kept', '1'); sessionStorage.setItem('session', '2');" });

    await host.render({
      script: "parent.postMessage({ type: 'storage', local: localStorage.length, session: sessionStorage.length,"
        + " kept: localStorage.getItem('kept') }, '*');",
    });

    expect(await host.waitFor((message) => message.type === 'storage'))
      .toEqual({ type: 'storage', local: 0, session: 0, kept: null });
  });

  it('puts back the body, the page attributes and the title, so nothing of the last build shows', async () => {
    await host.open();
    await host.render({
      html: '<p class="first">first</p>',
      script: "var portal = document.createElement('div'); portal.className = 'portal'; document.body.appendChild(portal);"
        + "document.getElementById('_fa_overlay').style.display = 'block';"
        + "document.documentElement.setAttribute('data-theme', 'dark'); document.body.className = 'modal-open';"
        + "document.title = 'changed';",
    });

    await host.render({
      html: '<p class="second">second</p>',
      script: "parent.postMessage({ type: 'dom', root: document.getElementById('root').innerHTML,"
        + " portals: document.querySelectorAll('.portal').length,"
        + " overlay: getComputedStyle(document.getElementById('_fa_overlay')).display,"
        + " theme: document.documentElement.getAttribute('data-theme'), bodyClass: document.body.className,"
        + " title: document.title }, '*');",
    });

    expect(await host.waitFor((message) => message.type === 'dom')).toEqual({
      type: 'dom', root: '<p class="second">second</p>', portals: 0, overlay: 'none', theme: null, bodyClass: '', title: 'Test host',
    });
  });

  it('swaps the user stylesheet and drops the styles the last build added to the head', async () => {
    await host.open();
    await host.render({
      html: '<p>text</p>',
      css: 'body { background-color: rgb(255, 0, 0); }',
      script: "var style = document.createElement('style'); style.textContent = 'p { color: rgb(0, 128, 0); }';"
        + 'document.head.appendChild(style);',
    });

    await host.render({
      html: '<p>text</p>',
      css: 'body { background-color: rgb(0, 0, 255); }',
      script: "parent.postMessage({ type: 'styles', background: getComputedStyle(document.body).backgroundColor,"
        + " color: getComputedStyle(document.querySelector('p')).color, sheets: document.head.querySelectorAll('style').length }, '*');",
    });

    expect(await host.waitFor((message) => message.type === 'styles')).toEqual({
      type: 'styles', background: 'rgb(0, 0, 255)', color: 'rgb(0, 0, 0)', sheets: 1,
    });
  });

  it('unmounts the last build first, and asks for a new host when that fails', async () => {
    await host.open();
    await host.render({ script: "window.__FA_UNMOUNT_PREVIEW = function(){ parent.postMessage({ type: 'unmounted' }, '*'); };" });
    await host.render({ script: "window.__FA_UNMOUNT_PREVIEW = function(){ throw new Error('cleanup broke'); };" });
    expect(host.of('unmounted').length).toBe(1);

    const { lifecycle } = await host.render({ html: '<p>third</p>' });

    expect(lifecycle['state']).toBe('needs-reload');
    expect(lifecycle['error']).toContain('cleanup broke');
  });

  it('asks for a new host after a build defines a custom element, which a page can define only once', async () => {
    await host.open();
    await host.render({ script: "customElements.define('x-probe', class extends HTMLElement {});" });

    const { token, lifecycle } = await host.render({ script: "parent.postMessage({ type: 'ran' }, '*');" });

    expect(lifecycle['state']).toBe('needs-reload');
    expect(lifecycle['error']).toContain('<x-probe>');
    expect(host.of('ran')).toEqual([]);
    expect((await host.debug(token))['customElements']).toEqual(['x-probe']);
  });

  it('ignores a report from a build that is no longer the latest', async () => {
    await host.open();
    // The first build reports nothing yet; the second one makes the first report late, then reports itself.
    const first = host.send({
      manualReady: true,
      script: "window.__FIRST = window.__CONTEXT; parent.postMessage({ type: 'first ran' }, '*');",
    });
    await host.waitFor((message) => message.type === 'first ran');
    const { token: second } = await host.render({ script: "window.__FIRST.notify('render-ready');" });
    await sleep(100);

    const lifecycles = host.of('FA_PREVIEW_LIFECYCLE');
    expect(lifecycles.filter((message) => message.token === first)).toEqual([]);
    expect(lifecycles.filter((message) => message.token === second).map((message) => message['state'])).toEqual(['render-ready']);
  });

  it('renders only the newest of the builds that queued up while the last one kept the frame busy', async () => {
    await host.open();
    const ran = (build: string) => `parent.postMessage({ type: 'ran', build: '${build}' }, '*');`;
    const busy = host.send({ script: `const end = performance.now() + 400; while (performance.now() < end) {} ${ran('busy')}` });
    await sleep(100);
    host.send({ script: ran('stale') });
    host.send({ script: ran('staler') });

    const { token: newest, lifecycle } = await host.render({ script: ran('newest') });

    expect(lifecycle['state']).toBe('render-ready');
    expect(host.of('ran').map((message) => message['build'])).toEqual(['busy', 'newest']);
    expect(host.of('FA_PREVIEW_LIFECYCLE').map((message) => message.token)).toEqual([busy, newest]);
  });

  it('tags each build\'s console with that build\'s token', async () => {
    await host.open();
    const { token: first } = await host.render({ script: "console.log('from the first build');" });
    const { token: second } = await host.render({ script: "console.warn('from the second build');" });

    expect(host.of('FA_PREVIEW_CONSOLE').map(({ token, level, message, version }) => ({ token, level, message, version }))).toEqual([
      { token: first, level: 'log', message: 'from the first build', version: 3 },
      { token: second, level: 'warn', message: 'from the second build', version: 3 },
    ]);
  });

  it('reports a build that breaks the adapter as a boot error', async () => {
    await host.open();

    const { lifecycle } = await host.render({ throws: 'adapter broke' });

    expect(lifecycle['state']).toBe('boot-error');
    expect(lifecycle['error']).toBe('adapter broke');
  });

  it('answers a debug request only for the render under way', async () => {
    await host.open();
    const { token } = await host.render({});
    host.post({ type: 'FA_PREVIEW_DEBUG', version: 3, token: 'someone-else' });
    await sleep(100);

    expect(host.of('FA_PREVIEW_DEBUG_REPLY')).toEqual([]);
    expect((await host.debug(token))['storageItems']).toBe(0);
  });
});

import { withPreviewHostId } from './preview-host-protocol';

export type HostMessage = { type?: string; token?: string; [key: string]: unknown };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Statements for a module of a build: it says 'loading' and stays unfinished until the next build renders, so a test can
 * have two builds overlap. It waits without a timer, which the next render would clear.
 */
export const LOAD_UNTIL_THE_NEXT_BUILD = [
  "parent.postMessage({ type: 'loading' }, '*');",
  'const loadingFor = (window as any).__FA_PREVIEW_RENDER_TOKEN;',
  'while ((window as any).__FA_PREVIEW_RENDER_TOKEN === loadingFor) {',
  '  await new Promise((resolve) => { const turn = new MessageChannel(); turn.port1.onmessage = resolve; turn.port2.postMessage(0); });',
  '}',
].join('\n');

/**
 * A persistent preview host in a frame sandboxed like the live preview, driven over protocol version 3. For tests: the
 * frame sits in view, so it gets animation frames, and every message it posts is kept in `messages`.
 */
export class SandboxedPreviewHost {
  readonly messages: HostMessage[] = [];
  private frame?: HTMLIFrameElement;
  private url = '';
  private renders = 0;

  async open(html: string): Promise<void> {
    this.url = URL.createObjectURL(new Blob([withPreviewHostId(html, 'host-under-test')], { type: 'text/html' }));
    this.frame = document.createElement('iframe');
    this.frame.setAttribute('sandbox', 'allow-scripts');
    this.frame.style.cssText = 'position:fixed;left:0;top:0;width:320px;height:240px;border:0;z-index:2147483647;';
    window.addEventListener('message', this.onMessage);
    this.frame.src = this.url;
    document.body.appendChild(this.frame);
    await this.waitFor((message) => message.type === 'FA_PREVIEW_HOST_READY', 30_000);
  }

  close(): void {
    window.removeEventListener('message', this.onMessage);
    this.frame?.remove();
    if (this.url) URL.revokeObjectURL(this.url);
  }

  /** Sends a build without waiting for it, and returns its token. */
  send(payload: unknown): string {
    const token = `render-${++this.renders}`;
    this.frame!.contentWindow!.postMessage({ type: 'FA_PREVIEW_RENDER', version: 3, token, payload }, '*');
    return token;
  }

  /** Posts `data` to the host as it is, as any message the page could send. */
  post(data: unknown): void {
    this.frame!.contentWindow!.postMessage(data, '*');
  }

  /** Sends a build and waits for its first lifecycle report. */
  async render(payload: unknown): Promise<{ token: string; lifecycle: HostMessage }> {
    const token = this.send(payload);
    const lifecycle = await this.waitFor((message) => message.type === 'FA_PREVIEW_LIFECYCLE' && message.token === token);
    return { token, lifecycle };
  }

  of(type: string): HostMessage[] {
    return this.messages.filter((message) => message.type === type);
  }

  async waitFor(predicate: (message: HostMessage) => boolean, timeoutMs = 15_000): Promise<HostMessage> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const found = this.messages.find(predicate);
      if (found) return found;
      await sleep(10);
    }
    throw new Error(`no such message; got ${JSON.stringify(this.messages.map((message) => message.type))}`);
  }

  private onMessage = (event: MessageEvent) => {
    if (this.frame && event.source === this.frame.contentWindow) this.messages.push(event.data);
  };
}

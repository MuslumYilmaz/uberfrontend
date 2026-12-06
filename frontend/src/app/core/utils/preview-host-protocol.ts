import { scriptStringLiteral } from './preview-bridge';
import type { PreviewVendorTech } from './vendor-inline';

/**
 * Protocol version 3, between the workspace and a persistent preview host (preview-host-kernel.ts).
 *
 * The workspace loads one host document for a task and sends it every build. The host takes the last build down,
 * renders the new one and reports with the build's token, as a one-shot document reports over version 2.
 *
 * Host to workspace:
 * - FA_PREVIEW_HOST_READY { hostId }: the host has loaded and takes renders.
 * - FA_PREVIEW_LIFECYCLE { token, state, error }: how the render with that token went; 'needs-reload' asks for a new host.
 * - FA_PREVIEW_CONSOLE { token, level, message }: the render's console.
 * - FA_PREVIEW_DEBUG_REPLY { token, scope, storageItems, customElements, needsReload }: what the render keeps (tests).
 * Workspace to host:
 * - FA_PREVIEW_RENDER { token, payload }: render this build.
 * - FA_PREVIEW_DEBUG { token }: ask what the current render keeps (tests).
 */
export const PREVIEW_HOST_PROTOCOL = 3;

export const PreviewHostMessage = {
  render: 'FA_PREVIEW_RENDER',
  hostReady: 'FA_PREVIEW_HOST_READY',
  lifecycle: 'FA_PREVIEW_LIFECYCLE',
  console: 'FA_PREVIEW_CONSOLE',
  debug: 'FA_PREVIEW_DEBUG',
  debugReply: 'FA_PREVIEW_DEBUG_REPLY',
} as const;

export type PreviewLifecycleState = 'render-ready' | 'compile-error' | 'boot-error' | 'runtime-error' | 'needs-reload';

export type PreviewHostMode = 'reload' | 'persistent';

/**
 * How each framework's live preview reaches its frame. 'reload' loads a new document for every build, as the previews
 * always have. 'persistent' keeps one host document for the task and sends it each build. Checks use one-shot documents
 * either way. A framework moves to 'persistent' together with its host builder in PREVIEW_HOST_BUILDERS.
 */
export const PREVIEW_HOST_MODE: Readonly<Record<PreviewVendorTech, PreviewHostMode>> = {
  react: 'persistent',
  vue: 'persistent',
  angular: 'persistent',
};

/** A framework's persistent host: its document, built once for each host, and the payload of one build. */
export interface PreviewHostBuilder {
  host(assetBase: string): string;
  payload(files: Record<string, string>): unknown;
}

/** Host builders by framework, loaded on demand; each framework adds its own as it moves to 'persistent'. */
export const PREVIEW_HOST_BUILDERS: Partial<Record<PreviewVendorTech, () => Promise<PreviewHostBuilder>>> = {
  react: () => import('./react-preview-builder').then((builder) => ({
    host: builder.makeReactHostHtml,
    payload: builder.makeReactRenderPayload,
  })),
  vue: () => import('./vue-preview-builder').then((builder) => ({
    host: builder.makeVueHostHtml,
    payload: builder.makeVueRenderPayload,
  })),
  angular: () => import('./angular-preview-builder').then((builder) => ({
    host: builder.makeAngularHostHtml,
    payload: builder.makeAngularRenderPayload,
  })),
};

/** The host document with the id the workspace knows it by; the host names it in FA_PREVIEW_HOST_READY. */
export function withPreviewHostId(html: string, hostId: string): string {
  const script = `<script>window.__FA_PREVIEW_HOST_ID=${scriptStringLiteral(hostId)};</script>`;
  const head = /<head[^>]*>/i;
  return head.test(html) ? html.replace(head, (tag) => `${tag}${script}`) : `${script}${html}`;
}

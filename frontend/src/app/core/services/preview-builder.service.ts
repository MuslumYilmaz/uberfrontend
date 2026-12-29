import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PREVIEW_HOST_BUILDERS, PreviewHostBuilder } from '../utils/preview-host-protocol';
import { PreviewVendorTech, inlineVendorScripts } from '../utils/vendor-inline';
import { VendorSourceCacheService } from './vendor-source-cache.service';

type FrameworkTech = PreviewVendorTech;

type Pending = {
  resolve: (html: string) => void;
  reject: (err: Error) => void;
};

@Injectable({ providedIn: 'root' })
export class PreviewBuilderService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly vendorSources = inject(VendorSourceCacheService);
  private worker?: Worker;
  private pending = new Map<string, Pending>();

  /**
   * The preview document for `files`, with the vendor runtimes written into it (vendor-inline.ts). The live preview,
   * the solution preview and every framework check use it, so none of their sandboxed frames downloads a runtime.
   */
  async build(tech: FrameworkTech, files: Record<string, string>): Promise<string> {
    if (!this.isBrowser) return '';
    const assetBase = this.resolveAssetBase();
    // The vendor files come in while the document is built. inlineTags never rejects: a file it lacks keeps its src.
    const vendorTags = this.vendorSources.inlineTags(tech, assetBase);
    const html = await this.buildHtml(tech, files, assetBase);
    return inlineVendorScripts(html, await vendorTags);
  }

  /**
   * The persistent host document of `tech`'s live preview (preview-host-kernel.ts), with the runtimes written in. It is
   * built once for each host the frame loads; a framework without a host builder has none.
   */
  async buildHostDocument(tech: FrameworkTech): Promise<string> {
    if (!this.isBrowser) return '';
    const assetBase = this.resolveAssetBase();
    const vendorTags = this.vendorSources.inlineTags(tech, assetBase);
    const builder = await this.hostBuilder(tech);
    return inlineVendorScripts(builder.host(assetBase), await vendorTags);
  }

  /** What the persistent host is sent to render `files`. */
  async buildRenderPayload(tech: FrameworkTech, files: Record<string, string>): Promise<unknown> {
    return (await this.hostBuilder(tech)).payload(files);
  }

  private async hostBuilder(tech: FrameworkTech): Promise<PreviewHostBuilder> {
    const load = PREVIEW_HOST_BUILDERS[tech];
    if (!load) throw new Error(`The ${tech} preview has no persistent host`);
    return load();
  }

  private async buildHtml(tech: FrameworkTech, files: Record<string, string>, assetBase: string): Promise<string> {
    try {
      const worker = this.ensureWorker();
      const id = this.makeId();
      const html = await new Promise<string>((resolve, reject) => {
        this.pending.set(id, { resolve, reject });
        worker.postMessage({ type: 'build', id, tech, files, assetBase });
      });
      return html;
    } catch {
      return this.buildInMain(tech, files, assetBase);
    }
  }

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(
        new URL('../workers/preview-builder.worker', import.meta.url),
        { type: 'module' }
      );
      this.worker.addEventListener('message', this.onMessage);
      this.worker.addEventListener('error', this.onError);
    }
    return this.worker;
  }

  private onMessage = (event: MessageEvent) => {
    const msg = event.data as { type?: string; id?: string; html?: string; error?: string };
    if (!msg?.id) return;
    const pending = this.pending.get(msg.id);
    if (!pending) return;
    this.pending.delete(msg.id);
    if (msg.type === 'done') {
      pending.resolve(msg.html ?? '');
      return;
    }
    pending.reject(new Error(msg.error || 'Preview worker failed'));
  };

  private onError = () => {
    // A worker whose file is gone (a release replaced it) never answers: the next build must not wait for this one.
    this.worker?.terminate();
    this.worker = undefined;
    for (const pending of this.pending.values()) {
      pending.reject(new Error('Preview worker failed'));
    }
    this.pending.clear();
  };

  private async buildInMain(
    tech: FrameworkTech,
    files: Record<string, string>,
    assetBase: string
  ): Promise<string> {
    if (tech === 'react') {
      const mod = await import('../utils/react-preview-builder');
      return mod.makeReactPreviewHtml(files, assetBase);
    }
    if (tech === 'angular') {
      const mod = await import('../utils/angular-preview-builder');
      return mod.makeAngularPreviewHtmlV1(files, assetBase);
    }
    const mod = await import('../utils/vue-preview-builder');
    return mod.makeVuePreviewHtml(files, assetBase);
  }

  private makeId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  private resolveAssetBase(): string {
    if (typeof window === 'undefined') return '';
    const origin = window.location?.origin || '';
    return origin;
  }
}

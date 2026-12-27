import { Location } from '@angular/common';
import { provideServerRendering } from '@angular/ssr';
import { ApplicationConfig, DOCUMENT, inject, provideAppInitializer } from '@angular/core';
import { BEFORE_APP_SERIALIZED } from '@angular/platform-server';
import { Router } from '@angular/router';
import { serverRoutes } from './app.private-pages.server';
import { ASSET_READER } from './core/services/asset-reader';
import { ServerAssetReader } from './core/services/asset-reader.server';
import { nameThePage } from './core/utils/section-link.util';

/** Changes attributes only, so hydration finds the DOM the templates describe. */
function completeSectionLinks(): () => void {
  const doc = inject(DOCUMENT);
  const location = inject(Location);
  return () => {
    const page = location.path().split(/[?#]/)[0] || '/';
    doc.querySelectorAll('a[href^="#"]').forEach((link) => nameThePage(link, page));
  };
}

export const appConfigServer: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    { provide: ASSET_READER, useClass: ServerAssetReader },
    provideAppInitializer(() => {
      const router = inject(Router);
      router.resetConfig(serverRoutes(router.config));
    }),
    { provide: BEFORE_APP_SERIALIZED, useFactory: completeSectionLinks, multi: true },
  ],
};

import { HttpRequest, provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideClientHydration, withHttpTransferCacheOptions } from '@angular/platform-browser';
import { provideRouter, TitleStrategy, withInMemoryScrolling, withRouterConfig } from '@angular/router';
import { routes } from './app.routes';
import { apiCredentialsInterceptor } from './core/interceptors/api-credentials.interceptor';
import { authRefreshInterceptor } from './core/interceptors/auth-refresh.interceptor';
import { SeoTitleStrategy } from './core/services/seo-title.strategy';
import { providePrimeNG } from 'primeng/config';
import { frontendAtlasPrimeTheme } from './core/config/primeng-theme';

function shouldTransferCacheRequest(req: HttpRequest<unknown>): boolean {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;

  try {
    const url = new URL(req.url, 'https://frontendatlas.com');
    return url.pathname.startsWith('/assets/');
  } catch {
    return req.url.startsWith('assets/') || req.url.startsWith('/assets/');
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection(),
    providePrimeNG({ theme: frontendAtlasPrimeTheme }),
    provideRouter(
      routes,
      // Avoid global same-URL reload churn; opt in per-flow when required.
      withRouterConfig({
        onSameUrlNavigation: 'ignore',
        paramsInheritanceStrategy: 'always',
      }),
      // Back and Forward return to the place the reader left (ScrollReturnService waits for lists that load late);
      // every other navigation starts at the top.
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled',
      }),
    ),
    provideHttpClient(withInterceptors([apiCredentialsInterceptor, authRefreshInterceptor])),
    provideClientHydration(
      withHttpTransferCacheOptions({
        filter: shouldTransferCacheRequest,
      }),
    ),
    { provide: TitleStrategy, useClass: SeoTitleStrategy },
  ],
};

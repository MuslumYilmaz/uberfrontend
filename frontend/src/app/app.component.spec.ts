import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, RouterStateSnapshot, TitleStrategy, UrlTree } from '@angular/router';
import { Component, DOCUMENT, NgZone } from '@angular/core';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { AppComponent } from './app.component';
import { BugReportService } from './core/services/bug-report.service';
import { AuthService, User } from './core/services/auth.service';
import { AppSidebarDrawerService } from './core/services/app-sidebar-drawer.service';
import { AnalyticsService } from './core/services/analytics.service';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

@Component({
  standalone: true,
  template: '',
})
class DummyDashboardComponent {}

/** Records the title the router would set, without touching the test document. */
class RecordingTitleStrategy extends TitleStrategy {
  title = 'Previous page';

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.title = this.buildTitle(snapshot) ?? this.title;
  }
}

function createDocumentAt(pathname: string): Document {
  const testLocation = {
    pathname,
    search: '',
    hash: '',
  };

  return new Proxy(document, {
    get(target, prop) {
      if (prop === 'location') return testLocation;

      const value = Reflect.get(target, prop, target);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  }) as Document;
}

describe('AppComponent', () => {
  async function renderDeferredBlocks(fixture: any): Promise<void> {
    const blocks = await fixture.getDeferBlocks();
    await Promise.all(blocks.map((block: any) => block.render(DeferBlockState.Complete)));
    fixture.detectChanges();
  }

  function mockDesktopViewport(): void {
    spyOn(window, 'matchMedia').and.callFake((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    } as MediaQueryList));
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    deferBlockBehavior: DeferBlockBehavior.Playthrough,
    imports: [AppComponent,
        RouterTestingModule.withRoutes([
            { path: 'dashboard', component: DummyDashboardComponent },
            { path: 'interview/:id', component: DummyDashboardComponent },
            { path: 'coding', component: DummyDashboardComponent },
            { path: 'tracks', component: DummyDashboardComponent },
            { path: 'interview-questions', component: DummyDashboardComponent },
            { path: 'interview-questions/essential', component: DummyDashboardComponent },
            { path: 'admin/users', component: DummyDashboardComponent },
            { path: 'javascript/trivia/:slug', component: DummyDashboardComponent },
            { path: 'javascript/coding/:slug', component: DummyDashboardComponent },
            { path: 'system-design/:id', component: DummyDashboardComponent },
            { path: 'titled', component: DummyDashboardComponent, title: 'Titled page' },
        ]),
        ],
    providers: [
        { provide: DOCUMENT, useValue: createDocumentAt('/') },
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
}).compileComponents();
    mockDesktopViewport();
  });

  describe('page scroll contract', () => {
    it('schedules the midnight rollover outside the zone, so the app can turn stable and the router can scroll', () => {
      const fixture = TestBed.createComponent(AppComponent);
      let scheduledInZone = null as boolean | null;
      spyOn(window, 'setTimeout').and.callFake((() => {
        scheduledInZone = NgZone.isInAngularZone();
        return 1;
      }) as any);

      TestBed.inject(NgZone).run(() => (fixture.componentInstance as any).scheduleToNextMidnight());

      expect(scheduledInZone).toBe(false);
    });

    it('keeps the page being read when a hash link is clicked before the first navigation ends', () => {
      TestBed.overrideProvider(DOCUMENT, { useValue: createDocumentAt('/companies/acme/preview') });
      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      const navigate = spyOn(router, 'navigateByUrl').and.resolveTo(true);
      const link = document.createElement('a');
      link.setAttribute('href', '#target-section');
      document.body.appendChild(link);
      const stopBrowserNavigation = (event: Event) => event.preventDefault();
      window.addEventListener('click', stopBrowserNavigation);

      try {
        // Still '/', the page the plain link used to send readers to.
        expect(router.url).toBe('/');
        link.click();
        expect(router.serializeUrl(navigate.calls.mostRecent().args[0] as UrlTree)).toBe('/companies/acme/preview#target-section');
      } finally {
        window.removeEventListener('click', stopBrowserNavigation);
        link.remove();
        fixture.destroy();
      }
    });

    describe('same-page hash links', () => {
      let fixture: ReturnType<typeof TestBed.createComponent<AppComponent>>;
      let link: HTMLAnchorElement;
      let navigate: jasmine.Spy;
      // Runs after the document listener, so the test page itself never follows a link.
      const stopBrowserNavigation = (event: Event) => event.preventDefault();

      const click = (init: MouseEventInit = {}) => {
        const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
        link.dispatchEvent(event);
        return event;
      };

      beforeEach(() => {
        fixture = TestBed.createComponent(AppComponent);
        fixture.detectChanges();
        navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
        link = document.createElement('a');
        link.setAttribute('href', '#target-section');
        document.body.appendChild(link);
        window.addEventListener('click', stopBrowserNavigation);
      });

      afterEach(() => {
        window.removeEventListener('click', stopBrowserNavigation);
        link.remove();
        fixture.destroy();
      });

      it('go through the router with the fragment instead of following the base href to the home page', () => {
        click();

        expect(navigate).toHaveBeenCalledTimes(1);
        expect(TestBed.inject(Router).serializeUrl(navigate.calls.mostRecent().args[0])).toContain('#target-section');
      });

      it('leave modified clicks, already handled clicks and empty hashes to the browser', () => {
        click({ ctrlKey: true });
        click({ metaKey: true });

        const handled = (event: Event) => event.preventDefault();
        link.addEventListener('click', handled);
        click();
        link.removeEventListener('click', handled);

        link.setAttribute('href', '#');
        click();

        expect(navigate).not.toHaveBeenCalled();
      });

      it('that name their page stay on it, and links to a section of another page leave', () => {
        link.setAttribute('href', '/#target-section');
        expect(click().defaultPrevented).toBeTrue();
        expect(TestBed.inject(Router).serializeUrl(navigate.calls.mostRecent().args[0])).toBe('/#target-section');

        navigate.calls.reset();
        link.setAttribute('href', '/pricing#faq');
        click();
        expect(navigate).not.toHaveBeenCalled();
      });

      it('get the path of the page before a reader opens them in a new tab or copies them', () => {
        for (const reach of [new MouseEvent('pointerdown', { bubbles: true, button: 2 }), new FocusEvent('focusin', { bubbles: true })]) {
          link.setAttribute('href', '#target-section');
          link.dispatchEvent(reach);
          expect(link.getAttribute('href')).withContext(reach.type).toBe('/#target-section');
        }
      });

      it('stop listening when the shell is destroyed', () => {
        fixture.destroy();
        click();

        expect(navigate).not.toHaveBeenCalled();
      });
    });
  });

  it('reports an in-app page view after the router sets the new page title', async () => {
    // The router updates the title right after NavigationEnd; a page view sent inside NavigationEnd carried the
    // previous page's title.
    const titles = new RecordingTitleStrategy();
    TestBed.overrideProvider(TitleStrategy, { useValue: titles });
    const analytics = TestBed.inject(AnalyticsService);
    const reported: Array<{ url: string; title: string }> = [];
    spyOn(analytics, 'trackPageView').and.callFake((url?: string) => {
      reported.push({ url: String(url), title: titles.title });
    });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    await fixture.ngZone!.run(() => router.navigateByUrl('/titled'));
    await Promise.resolve();

    expect(reported.filter((entry) => entry.url === '/titled')).toEqual([{ url: '/titled', title: 'Titled page' }]);
  });

  it('does not mount bug report dialog until requested', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-bug-report-dialog')).toBeNull();

    const bugReport = TestBed.inject(BugReportService);
    bugReport.open({ source: 'spec', url: '/spec' });
    fixture.detectChanges();
    expect(bugReport.visible()).toBeTrue();
  });

  it('switches from marketing header to app header on non-marketing routes', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    let compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-marketing-header')).not.toBeNull();
    expect(compiled.querySelector('app-header')).toBeNull();

    const router = TestBed.inject(Router);
    await fixture.ngZone!.run(() => router.navigateByUrl('/dashboard'));
    fixture.detectChanges();
    compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-marketing-header')).toBeNull();
    expect(compiled.querySelector('app-header')).not.toBeNull();
  });

  it('keeps the compact prep switcher hidden on the homepage', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('[data-testid="prep-roadmap-switcher"]')).toBeNull();
  });

  it('shows the compact prep switcher on prep destination routes', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    await fixture.ngZone!.run(() => router.navigateByUrl('/interview-questions/essential'));
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const switcher = compiled.querySelector('[data-testid="prep-roadmap-switcher"]') as HTMLElement;

    expect(switcher).toBeTruthy();
    expect(switcher.classList.contains('prep-switcher--compact')).toBeTrue();
    expect(switcher.textContent || '').toContain('Prep path');
    expect(switcher.textContent || '').toContain('Essential 60');
    expect(switcher.textContent || '').toContain('More ways to prep');
    expect(switcher.textContent || '').not.toContain('other steps');
  });

  it('starts guest starter routes with a collapsed sidebar rail', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    await fixture.ngZone!.run(() => router.navigateByUrl('/coding?reset=1'));
    fixture.detectChanges();
    await renderDeferredBlocks(fixture);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.sidebar')?.classList.contains('is-collapsed')).toBeTrue();
    expect(compiled.querySelector('[data-testid="prep-roadmap-switcher"]')?.classList.contains('prep-switcher--compact')).toBeTrue();
  });

  it('does not show the prep switcher on guest dashboard without an explicit prep route', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    await fixture.ngZone!.run(() => router.navigateByUrl('/dashboard'));
    fixture.detectChanges();
    await renderDeferredBlocks(fixture);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('[data-testid="prep-roadmap-switcher"]')).toBeNull();
  });

  it('keeps logged-in starter routes in the regular shell density', async () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set({
      _id: 'user-1',
      username: 'member',
      email: 'member@example.com',
      role: 'user',
      prefs: {
        tz: 'UTC',
        theme: 'dark',
        defaultTech: 'javascript',
        keyboard: 'default',
        marketingEmails: false,
      },
      createdAt: '2026-01-01T00:00:00.000Z',
    } as User);

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    await fixture.ngZone!.run(() => router.navigateByUrl('/coding?reset=1'));
    fixture.detectChanges();
    await renderDeferredBlocks(fixture);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.sidebar')?.classList.contains('is-collapsed')).toBeFalse();
    expect(compiled.querySelector('[data-testid="prep-roadmap-switcher"]')?.classList.contains('prep-switcher--compact')).toBeFalse();
  });

  it('renders the site footer on public pages but not on workspace or private routes', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const router = TestBed.inject(Router);

    // Marketing shell: the homepage ends with the footer.
    expect(compiled.querySelector('app-site-footer footer')).not.toBeNull();

    // Regular shell: the footer sits in the main column, after <main>, so it is a landmark of its own.
    await fixture.ngZone!.run(() => router.navigateByUrl('/interview-questions'));
    fixture.detectChanges();
    const footerInColumn = compiled.querySelector('.app-layout .main-col > main.main + app-site-footer footer');
    expect(footerInColumn).not.toBeNull();
    expect(footerInColumn!.classList.contains('site-footer--with-bar')).toBeFalse();

    // System-design detail scrolls under the fixed practice bar, so the footer reserves space for it.
    await fixture.ngZone!.run(() => router.navigateByUrl('/system-design/news-feed'));
    fixture.detectChanges();
    const footerAboveBar = compiled.querySelector('app-site-footer footer');
    expect(footerAboveBar).not.toBeNull();
    expect(footerAboveBar!.classList.contains('site-footer--with-bar')).toBeTrue();

    // Trivia detail owns its vertical scrolling and embeds the footer itself; the shell stays out.
    await fixture.ngZone!.run(() => router.navigateByUrl('/javascript/trivia/js-event-loop'));
    fixture.detectChanges();
    expect(compiled.querySelector('app-site-footer')).toBeNull();

    // Coding workspaces and private app routes keep their own chrome.
    await fixture.ngZone!.run(() => router.navigateByUrl('/javascript/coding/js-throttle'));
    fixture.detectChanges();
    expect(compiled.querySelector('app-site-footer')).toBeNull();

    await fixture.ngZone!.run(() => router.navigateByUrl('/dashboard'));
    fixture.detectChanges();
    expect(compiled.querySelector('app-site-footer')).toBeNull();
  });

  it('uses the focused shell while an interview session is active', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    await fixture.ngZone!.run(() => router.navigateByUrl('/interview/session-1'));
    fixture.detectChanges();
    await renderDeferredBlocks(fixture);

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.app-layout')).toBeNull();
    expect(compiled.querySelector('.main--full')).not.toBeNull();
    expect(compiled.querySelector('.sidebar')).toBeNull();
  });

  it('uses a full-width shell without a persistent sidebar on admin routes', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);

    await fixture.ngZone!.run(() => router.navigateByUrl('/admin/users?source=direct#accounts'));
    fixture.detectChanges();
    await renderDeferredBlocks(fixture);

    let compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-header')).not.toBeNull();
    expect(compiled.querySelector('.app-layout')).toBeNull();
    expect(compiled.querySelector('.main--full')).not.toBeNull();
    expect(compiled.querySelector('.sidebar')).toBeNull();

    // The global mobile drawer remains available on the focused shell.
    const drawer = TestBed.inject(AppSidebarDrawerService);
    drawer.open();
    fixture.detectChanges();
    expect(compiled.querySelector('.sidebar--drawer-only.is-open')).not.toBeNull();
    drawer.close();
  });
});

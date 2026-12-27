// app.component.ts
import { CommonModule, ViewportScroller, isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, Injector, NgZone, OnDestroy, OnInit, PLATFORM_ID, afterNextRender, computed, inject, signal, DOCUMENT } from '@angular/core';
import { NavigationEnd, Router, RouterModule, RouterOutlet } from '@angular/router';
import { filter, take } from 'rxjs';
import { BugReportService } from './core/services/bug-report.service';
import { DailyService } from './core/services/daily.service';
import { PremiumGateService } from './core/services/premium-gate.service';
import { AnalyticsService } from './core/services/analytics.service';
import { ConversionContextService } from './core/services/conversion-context.service';
import { TelemetryBootstrapService } from './core/services/telemetry-bootstrap.service';
import { AppUiStylesService } from './core/services/app-ui-styles.service';
import { AppSidebarDrawerService } from './core/services/app-sidebar-drawer.service';
import { EarlyInputService } from './core/services/early-input.service';
import { ScrollReturnService } from './core/services/scroll-return.service';
import { AuthService } from './core/services/auth.service';
import { isMarketingPath, normalizePathname } from './core/utils/marketing-route.util';
import { isModifiedClick, nameThePage, sectionOf } from './core/utils/section-link.util';
import { hasPracticeBar, shellRendersSiteFooter } from './core/content/site-footer';
import { AppSidebarComponent } from './features/app-sidebar/app-sidebar.component';
import { BugReportDialogComponent } from './shared/components/bug-report-dialog/bug-report-dialog.component';
import { PremiumRequiredDialogComponent } from './shared/components/premium-required-dialog/premium-required-dialog.component';
import { HeaderComponent } from './shared/components/header/header.component';
import { MarketingHeaderComponent } from './shared/components/marketing-header/marketing-header.component';
import { PrepRoadmapSwitcherComponent } from './shared/components/prep-roadmap/prep-roadmap-switcher.component';
import { AchievementToastComponent } from './shared/components/achievement-toast/achievement-toast.component';
import { SiteFooterComponent } from './shared/components/footer/site-footer.component';

/** Clears the fixed header (56px) with some room, so an anchor target is not hidden behind it. */
const ANCHOR_SCROLL_OFFSET_PX = 72;

@Component({
    selector: 'app-root',
    imports: [
        CommonModule,
        RouterOutlet,
        RouterModule,
        HeaderComponent,
        MarketingHeaderComponent,
        AppSidebarComponent,
        BugReportDialogComponent,
        PremiumRequiredDialogComponent,
        PrepRoadmapSwitcherComponent,
        AchievementToastComponent,
        SiteFooterComponent,
    ],
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly viewportScroller = inject(ViewportScroller);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly currentUrl = signal(this.initialUrl());
  bugReport = inject(BugReportService);
  premiumGate = inject(PremiumGateService);
  premiumGateState = this.premiumGate.dialogState;
  private readonly analytics = inject(AnalyticsService);
  private readonly conversionContext = inject(ConversionContextService);
  private readonly telemetry = inject(TelemetryBootstrapService);
  private readonly appUiStyles = inject(AppUiStylesService);
  readonly auth = inject(AuthService);
  readonly sidebarDrawerOpen = inject(AppSidebarDrawerService).isOpen;

  // hide header on /auth/*
  isAuthRoute = computed(() => this.currentUrl().startsWith('/auth'));
  isMarketingRoute = computed(() => isMarketingPath(this.currentUrl()));
  showAppHeader = computed(() => !this.isAuthRoute() && !this.isMarketingRoute());
  showMarketingHeader = computed(() => !this.isAuthRoute() && this.isMarketingRoute());

  // --- HIDE SIDEBAR on guide detail routes ---
  // any of: /guides/interview-blueprint/*, /guides/system-design-blueprint/*, /guides/behavioral/*
  private readonly HIDE_SIDEBAR_PATTERNS = [
    /^\/guides\/interview-blueprint\/.+/,
    /^\/guides\/framework-prep\/.+/,
    /^\/guides\/system-design-blueprint\/.+/,
    /^\/guides\/playbook\/.+/,
    /^\/guides\/system-design\/.+/,
    /^\/guides\/behavioral\/.+/,
    /^\/system-design\/[^/]+\/?$/,
    /^\/incidents\/[^/]+\/?$/,
    /^\/(javascript|angular|react|vue|html|css)\/trivia\/[^/]+$/,
    /^\/coding\/[^/]+$/,
    /^\/(javascript|angular|react|vue|html|css)\/coding\/[^/]+$/,
    /^\/interview\/[^/]+\/?$/,
    /^\/admin(?:\/|$)/,
    /^\/$/,
    /^\/showcase\/?$/,
    // The pricing page reads as a marketing page at full width; the drawer stays reachable from the header.
    /^\/pricing\/?$/,
    // The plan form needs the width, and the company guides below it keep their own links.
    /^\/companies\/?$/,
    /^\/companies\/(?:preview|plan)\/?$/,
  ];

  // strip query/hash before testing
  private pathOnly = computed(() => this.currentUrl().split('?')[0].split('#')[0]);

  readonly isGuestStarterRoute = computed(() => {
    if (this.auth.isLoggedIn()) return false;
    const path = this.pathOnly().replace(/\/+$/, '') || '/';
    return path === '/dashboard'
      || path === '/interview-questions'
      || path === '/interview-questions/essential'
      || path === '/coding'
      || path === '/tracks';
  });

  hideSidebar = computed(() =>
    this.HIDE_SIDEBAR_PATTERNS.some(rx => rx.test(this.pathOnly()))
  );
  showSidebar = computed(() => !this.hideSidebar());
  // False through the server render and hydration, so @defer draws the sidebar's placeholder
  // in prerendered HTML: a `when` that is already true on first render draws nothing there.
  readonly sidebarReady = signal(false);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const injector = inject(Injector);
    const earlyInput = inject(EarlyInputService);
    // The header answers from the first render on, the page itself once its own code has loaded.
    afterNextRender(() => {
      this.sidebarReady.set(true);
      earlyInput.handOver(host.querySelector('app-header, app-marketing-header'));
    });
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd), take(1))
      .subscribe(() => afterNextRender(() => earlyInput.finish(this.doc.documentElement), { injector }));
  }

  // --- SITE FOOTER on public pages ---
  // Route-only decisions (see core/content/site-footer.json), so the server and
  // the browser render the same footer and hydration has nothing to reconcile.
  // Trivia detail embeds the footer in its own scroll panel instead.
  showSiteFooter = computed(() => shellRendersSiteFooter(this.pathOnly()));
  footerAbovePracticeBar = computed(() => hasPracticeBar(this.pathOnly()));

  // --- daily set + rollover ---
  private daily = inject(DailyService);
  private midnightTimer?: number;

  private readonly scrollReturn = inject(ScrollReturnService);
  private stopScrollReturn?: () => void;

  ngOnInit() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        const url = e.urlAfterRedirects || e.url;
        this.currentUrl.set(url);
        this.configureRouteRuntime(url);
        // The router sets the new page's title right after NavigationEnd, in the same task. Reporting the page view
        // a microtask later files it under that title instead of the previous page's.
        queueMicrotask(() => this.analytics.trackPageView(url));
      });

    if (!this.isBrowser) return;

    this.conversionContext.captureFirstTouch();
    const initialUrl = this.initialUrl();
    this.currentUrl.set(initialUrl);
    this.configureRouteRuntime(initialUrl);
    this.analytics.trackPageView(initialUrl);
    this.daily.ensureTodaySet();
    this.scheduleToNextMidnight();
    document.addEventListener('visibilitychange', this.onVisibility);
    this.viewportScroller.setOffset([0, ANCHOR_SCROLL_OFFSET_PX]);
    this.stopScrollReturn = this.scrollReturn.start();
    document.addEventListener('pointerdown', this.onLinkReached, { capture: true, passive: true });
    document.addEventListener('focusin', this.onLinkReached);
    document.addEventListener('click', this.onHashLinkClick);
  }

  ngOnDestroy() {
    if (!this.isBrowser) return;
    if (this.midnightTimer) window.clearTimeout(this.midnightTimer);
    this.stopScrollReturn?.();
    document.removeEventListener('visibilitychange', this.onVisibility);
    document.removeEventListener('pointerdown', this.onLinkReached, { capture: true });
    document.removeEventListener('focusin', this.onLinkReached);
    document.removeEventListener('click', this.onHashLinkClick);
  }

  private onVisibility = () => {
    if (!document.hidden) {
      this.daily.ensureTodaySet();
      this.scheduleToNextMidnight();
    }
  };

  // initialUrl, not router.url: until the first navigation ends router.url is still '/', the page a bare "#id" opens.
  private readonly pagePath = () => this.initialUrl().split(/[?#]/)[0] || '/';

  /** A bare "#id" gets its page before the reader opens it in a new tab or copies it. */
  private onLinkReached = (event: Event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (link) nameThePage(link, this.pagePath());
  };

  /** Same-page links go through the router, which keeps the reader on the page and runs anchor scrolling. */
  private onHashLinkClick = (event: MouseEvent) => {
    if (event.defaultPrevented || isModifiedClick(event)) return;
    const fragment = sectionOf(event.target instanceof Element ? event.target.closest('a[href]') : null, this.pagePath());
    if (!fragment) return;
    event.preventDefault();
    const target = this.router.parseUrl(this.initialUrl());
    target.fragment = fragment;
    // While a page starts, the router changes the address but does not scroll yet.
    void this.router.navigateByUrl(target).then(() => this.viewportScroller.scrollToAnchor(fragment));
  };

  private scheduleToNextMidnight() {
    if (!this.isBrowser) return;
    if (this.midnightTimer) window.clearTimeout(this.midnightTimer);
    const now = new Date();
    const next = new Date(now);
    next.setHours(24, 0, 0, 0);
    // Outside the zone: a timer pending inside it keeps the app from ever turning stable, and the router skips every
    // scroll reset and anchor jump until it does, so a click would open the next page at the old scroll position.
    this.zone.runOutsideAngular(() => {
      this.midnightTimer = window.setTimeout(() => {
        this.zone.run(() => {
          this.daily.ensureTodaySet();
          this.scheduleToNextMidnight();
        });
      }, next.getTime() - now.getTime());
    });
  }

  private configureRouteRuntime(url: string) {
    const path = normalizePathname(url);
    if (!isMarketingPath(path)) {
      this.appUiStyles.ensureCoreLoaded();
      if (this.routeMayUseFontAwesome(path)) {
        this.appUiStyles.ensureIconFontsLoaded({ defer: true });
      }
    }
    this.telemetry.armForUrl(path);
  }

  private routeMayUseFontAwesome(path: string): boolean {
    if (/^\/(javascript|angular|react|vue|html|css)\/trivia\/[^/]+\/?$/.test(path)) {
      return false;
    }

    if (/^\/(javascript|angular|react|vue|html|css)\/coding\/[^/]+\/?$/.test(path) || /^\/coding\/[^/]+\/?$/.test(path)) {
      return false;
    }

    return this.showSidebar()
      || /^\/pricing\/?$/.test(path)
      || /^\/admin(?:\/|$)/.test(path)
      || /^\/system-design\/[^/]+\/?$/.test(path)
      || /^\/guides\//.test(path);
  }

  private initialUrl(): string {
    const routerUrl = this.router.url || '/';
    if (routerUrl !== '/') return routerUrl;
    if (!this.isBrowser) return routerUrl;

    const location = this.doc.location;
    return `${location.pathname || '/'}${location.search || ''}${location.hash || ''}`;
  }
}

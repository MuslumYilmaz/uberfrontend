import { HttpClient, HttpHeaders } from '@angular/common/http';
import type { FreeUnlock } from '../models/free-unlock.model';
import { afterNextRender, computed, effect, inject, Injectable, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, finalize, map, shareReplay, switchMap, tap } from 'rxjs/operators';
import type { SavedCompanyPlan } from '../models/company-plan.model';
import { Entitlements, Tech } from '../models/user.model';
import { environment } from '../../../environments/environment';
import { apiUrl, getFrontendBase } from '../utils/api-base';
import { resolvePaymentsProvider } from '../utils/payments-provider.util';
import { sanitizeRedirectTarget } from '../utils/redirect.util';
import { normalizeAuthAnalyticsSource } from '../utils/auth-analytics.util';
import { AttemptInsightsService } from './attempt-insights.service';
import { AuthSessionAuthorityService, AuthSyncEvent } from './auth-session-authority.service';
import { InterviewRecoveryStore } from './interview-recovery.store';

export type Role = 'user' | 'admin';
export type Theme = 'dark' | 'light' | 'system';
export type AuthUiState = 'pending' | 'authenticated' | 'signed_out';

export interface UserPrefs {
  tz: string;
  theme: Theme;
  defaultTech: Tech;
  keyboard: 'default' | 'vim';
  marketingEmails: boolean;
}

export interface Streak {
  current: number;
  longest: number;
  lastActiveUTCDate: string | null; // app-local day key from backend
}

export interface PerTech { xp: number; completed: number; }
export interface UserStats {
  xpTotal: number;
  completedTotal: number;
  perTech: Record<string, PerTech>;
  streak: Streak;
}

export interface BillingUnit {
  status: 'none' | 'lifetime' | 'active' | 'canceled';
  planId?: string;
  subscriptionId?: string;
  renewsAt?: string;
  canceledAt?: string;
}
export interface Billing {
  stripeCustomerId?: string;
  pro: BillingUnit;
  projects: BillingUnit;
  providers?: {
    gumroad?: {
      saleId?: string;
      purchaserEmail?: string;
      lastEventId?: string;
      lastEventAt?: string;
    };
    lemonsqueezy?: {
      customerId?: string;
      subscriptionId?: string;
      manageUrl?: string;
      lastEventId?: string;
      lastEventAt?: string;
    };
    stripe?: {
      customerId?: string;
      subscriptionId?: string;
      lastEventId?: string;
      lastEventAt?: string;
    };
    polar?: {
      customerId?: string;
      subscriptionId?: string;
      startedAt?: string;
      lastEventId?: string;
      lastEventAt?: string;
    };
  };
}

export interface User {
  _id: string;
  username: string;
  email: string;
  emailVerified?: boolean;
  studentDiscountEligible?: boolean;
  studentEmailPendingVerification?: boolean;
  pendingEmail?: string | null;
  linkedProviders?: Array<'google' | 'github'>;
  bio?: string;
  avatarUrl?: string;
  role: Role;
  accessTier?: 'free' | 'premium';
  entitlements?: Entitlements;
  accessTierEffective?: 'free' | 'premium';
  effectiveProActive?: boolean;
  prefs: UserPrefs;
  stats?: UserStats;
  billing?: Billing;
  coupons?: Array<{ code: string; scope: 'pro' | 'projects'; appliedAt: string }>;
  solvedQuestionIds?: string[];
  companyPlan?: SavedCompanyPlan | null;
  freeUnlock?: FreeUnlock | null;
  createdAt: string;
}

type AuthBootstrapContext = 'login' | 'signup' | 'oauth';

export type OAuthContext = {
  mode: 'login' | 'signup' | 'link' | null;
  provider: 'google' | 'github' | null;
  redirectTo: string;
  source: string;
};

export type SignupResult = {
  user: User;
  accountCreated: boolean;
  verificationEmailRequired: boolean;
};

export type OAuthCompletion = {
  user: User | null;
  action: 'login' | 'signup' | 'link' | null;
};

function buildSessionBootstrapError(context: AuthBootstrapContext) {
  const action =
    context === 'login' ? 'sign you in' :
    context === 'signup' ? 'create your session' :
    'finish authentication';

  return {
    code: 'AUTH_SESSION_BOOTSTRAP_FAILED',
    error: `We could not ${action}. Please try again.`,
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private static readonly AUTH_CONTEXT_HEADER = 'X-Auth-Context-Id';
  private static readonly AUTH_REQUEST_HEADER = 'X-Auth-Request-Id';
  private base = apiUrl('/auth');
  private frontendBase = getFrontendBase();
  private static readonly OAUTH_STATE_KEY = 'oauth:state';
  private static readonly OAUTH_REDIRECT_KEY = 'oauth:redirect';
  private static readonly OAUTH_MODE_KEY = 'oauth:mode';
  private static readonly OAUTH_LEGACY_PROVIDER_KEY = 'oauth:provider';
  private static readonly OAUTH_GOOGLE_PROVIDER_MARKER_KEY = 'oauth:provider:google';
  private static readonly OAUTH_GITHUB_PROVIDER_MARKER_KEY = 'oauth:provider:github';
  private static readonly OAUTH_SOURCE_KEY = 'oauth:source';
  private readonly attemptInsights = inject(AttemptInsightsService, { optional: true });
  private readonly authAuthority = inject(AuthSessionAuthorityService);
  private readonly interviewRecovery = inject(InterviewRecoveryStore);

  /** Reactive user */
  user = signal<User | null>(null);

  /** Browser recovery data is never shared across authenticated principals. */
  private readonly syncInterviewRecoveryScope = effect(() => {
    this.interviewRecovery.setUserScope(this.user()?._id ?? null);
  });

  /** Reactive auth state */
  isLoggedIn = computed(() => !!this.user());

  /** Keeps SSR and the first client render aligned until auth can be resolved safely. */
  private readonly hasCompletedInitialRender = signal(false);

  /** Header-safe auth state that never treats an unknown or refreshing session as signed out. */
  readonly authUiState = computed<AuthUiState>(() => {
    if (!this.hasCompletedInitialRender()) return 'pending';
    if (this.user()) return 'authenticated';
    return this.authAuthority.state() === 'signed_out' ? 'signed_out' : 'pending';
  });

  /** Used to ignore stale in-flight /me responses when newer /me calls complete first. */
  private meSeq = 0;
  private pendingMeRequest$: Observable<User | null> | null = null;
  private pendingMeBroadcast = false;
  private readonly pendingLoginAttempts = new Map<string, Observable<User>>();
  private readonly pendingSignupAttempts = new Map<string, Observable<SignupResult>>();

  constructor(private http: HttpClient) {
    this.authAuthority.events$.subscribe((event) => this.handleAuthorityEvent(event));

    afterNextRender(
      { read: () => this.hasCompletedInitialRender.set(true) },
    );

    // Avoid an eager /me call for logged-out visitors (prevents noisy 401s in the console).
    if (this.authAuthority.hasSessionHint()) {
      this.fetchMe().subscribe({ error: () => undefined });
    }
  }

  public headers(): HttpHeaders {
    // Cookie-based auth: no JS-readable token.
    return new HttpHeaders();
  }

  // ---------- API ----------
  signup(data: { email: string; username: string; password: string }) {
    const key = this.buildSignupAttemptKey(data);
    const existing = this.pendingSignupAttempts.get(key);
    if (existing) return existing;

    const authEpoch = this.authAuthority.captureEpoch();
    const headers = this.buildAuthAttemptHeaders();
    const request$ = this.http
      .post<{
        token?: string;
        user?: User;
        accountCreated?: boolean;
        verificationEmailRequired?: boolean;
      }>(`${this.base}/signup`, data, { withCredentials: true, headers })
      .pipe(
        tap((res) => {
          this.authAuthority.noteSessionHintPresent();
          if (res.user && this.authAuthority.isCurrentEpoch(authEpoch)) {
            this.user.set(this.cloneUser(res.user));
          }
          this.attemptInsights?.notifyAuthSessionStarted();
        }),
        switchMap((res) => {
          const responseUser = res.user ? this.cloneUser(res.user) : null;
          const result = (user: User): SignupResult => ({
            user,
            accountCreated: res.accountCreated === true,
            verificationEmailRequired: res.verificationEmailRequired === true,
          });
          return this.hydrateAuthenticatedUser('signup', { broadcastLogin: true }).pipe(
            map(result),
            // Account creation is backend truth and must not disappear from
            // analytics/UI merely because the follow-up /me hydration failed.
            catchError((error) => responseUser && res.accountCreated === true
              ? of(result(responseUser))
              : throwError(() => error)),
          );
        }),
        finalize(() => this.pendingSignupAttempts.delete(key)),
        shareReplay(1)
      );
    this.pendingSignupAttempts.set(key, request$);
    return request$;
  }

  login(data: { emailOrUsername: string; password: string }) {
    const key = this.buildLoginAttemptKey(data);
    const existing = this.pendingLoginAttempts.get(key);
    if (existing) return existing;

    const authEpoch = this.authAuthority.captureEpoch();
    const headers = this.buildAuthAttemptHeaders();
    const request$ = this.http
      .post<{ token?: string; user?: User }>(`${this.base}/login`, data, { withCredentials: true, headers })
      .pipe(
        tap((res) => {
          this.authAuthority.noteSessionHintPresent();
          // optional: keep UI snappy if backend returns user
          if (res.user && this.authAuthority.isCurrentEpoch(authEpoch)) {
            this.user.set(this.cloneUser(res.user));
          }
          this.attemptInsights?.notifyAuthSessionStarted();
        }),
        // ✅ always hydrate full user (solvedQuestionIds, stats, billing, etc.)
        switchMap(() => this.hydrateAuthenticatedUser('login', { broadcastLogin: true })),
        finalize(() => this.pendingLoginAttempts.delete(key)),
        shareReplay(1)
      );
    this.pendingLoginAttempts.set(key, request$);
    return request$;
  }

  logout() {
    this.authAuthority.forceSignOut('logout');
    this.meSeq++;
    return this.http
      .post<void>(`${this.base}/logout`, {}, { withCredentials: true })
      .pipe(catchError(() => of(void 0)));
  }

  /** GET /api/auth/me */
  fetchMe(options?: { broadcastLogin?: boolean }): Observable<User | null> {
    this.pendingMeBroadcast = this.pendingMeBroadcast || options?.broadcastLogin === true;

    const existing = this.pendingMeRequest$;
    if (existing) return existing;

    const seq = ++this.meSeq;
    const authEpoch = this.authAuthority.captureEpoch();

    const request$ = this.http
      .get<User>(`${this.base}/me`, { withCredentials: true })
      .pipe(
        map((u) => {
          if (!this.canApplyAuthResponse(seq, authEpoch)) return null;
          const cloned = this.cloneUser(u);
          this.authAuthority.commitAuthenticated({ broadcast: this.pendingMeBroadcast });
          this.user.set(cloned);
          this.attemptInsights?.notifyAuthSessionStarted();
          return cloned;
        }),
        catchError((err) => {
          if (!this.canApplyAuthResponse(seq, authEpoch)) return of(null);
          // If session cookie is missing/expired, clear user.
          if (err?.status === 401 || err?.status === 403) {
            this.authAuthority.forceSignOut('session_expired');
            return of(null);
          }
          return throwError(() => err);
        }),
        finalize(() => {
          if (this.pendingMeRequest$ === request$) {
            this.pendingMeRequest$ = null;
            this.pendingMeBroadcast = false;
          }
        }),
        shareReplay(1)
      );

    this.pendingMeRequest$ = request$;
    return request$;
  }

  /** GET /api/auth/me with status (used by billing success polling). */
  fetchMeStatus(): Observable<{ user: User | null; status: number }> {
    const seq = ++this.meSeq;
    const authEpoch = this.authAuthority.captureEpoch();
    return this.http
      .get<User>(`${this.base}/me`, { withCredentials: true, observe: 'response' })
      .pipe(
        map((res) => {
          if (this.canApplyAuthResponse(seq, authEpoch) && res.body) {
            this.authAuthority.commitAuthenticated();
            const cloned = this.cloneUser(res.body);
            this.user.set(cloned);
            this.attemptInsights?.notifyAuthSessionStarted();
            return { user: cloned, status: res.status };
          }
          return { user: null, status: res.status };
        }),
        catchError((err) => {
          if (!this.canApplyAuthResponse(seq, authEpoch)) return of({ user: null, status: err?.status ?? 0 });
          if (err?.status === 401 || err?.status === 403) {
            this.authAuthority.forceSignOut('session_expired');
            return of({ user: null, status: err.status });
          }
          return throwError(() => err);
        })
      );
  }
  
  /** Lazy-load user when needed. */
  ensureMe(): Observable<User | null> {
    if (this.user()) return of(this.user());
    return this.fetchMe();
  }

  private cloneUser(u: User): User {
    return {
      ...u,
      accessTier: u.accessTier ?? 'free',
      entitlements: u.entitlements
        ? {
            ...u.entitlements,
            pro: { ...u.entitlements.pro },
            projects: { ...u.entitlements.projects },
          }
        : u.entitlements,
      prefs: u.prefs ? { ...u.prefs } : u.prefs,
      stats: u.stats ? { ...u.stats } as any : u.stats,
      billing: u.billing ? { ...u.billing } as any : u.billing,
      linkedProviders: Array.isArray(u.linkedProviders) ? [...u.linkedProviders] : [],
      solvedQuestionIds: Array.isArray(u.solvedQuestionIds) ? [...u.solvedQuestionIds] : []
    };
  }

  /** PUT /api/users/:id. It answers with the stored record, without the access that /me works out, so only the profile is taken over. */
  updateProfile(id: string, data: Partial<Pick<User, 'username' | 'bio' | 'avatarUrl' | 'prefs'>>) {
    return this.http
      .put<User>(apiUrl(`/users/${id}`), data, { withCredentials: true })
      .pipe(
        tap(({ username, bio, avatarUrl, prefs }) => this.user.update((u) => u && this.cloneUser({ ...u, username, bio, avatarUrl, prefs }))),
      );
  }

  requestEmailVerification(email?: string) {
    return this.http.post<{ ok: boolean; purpose: 'verify_email' | 'change_email'; expiresAt: string }>(
      `${this.base}/email-verification/request`,
      email ? { email } : {},
      { withCredentials: true },
    );
  }

  confirmEmailVerification(token: string) {
    return this.http.post<{ ok: boolean; user: User }>(
      `${this.base}/email-verification/confirm`,
      { token },
      { withCredentials: true },
    ).pipe(tap(({ user }) => this.user.set(this.cloneUser(user))));
  }

  /** POST /api/auth/change-password */
  changePassword(currentPassword: string, currentPasswordConfirm: string, newPassword: string) {
    return this.http.post<{ ok: boolean }>(
      `${this.base}/change-password`,
      { currentPassword, currentPasswordConfirm, newPassword },
      { withCredentials: true }
    );
  }

  requestPasswordReset(email: string) {
    return this.http.post<{ ok: boolean }>(
      `${this.base}/password-reset/request`,
      { email },
      { withCredentials: true },
    );
  }

  confirmPasswordReset(token: string, newPassword: string) {
    return this.http.post<{ ok: boolean }>(
      `${this.base}/password-reset/confirm`,
      { token, newPassword },
      { withCredentials: true },
    ).pipe(tap(() => this.authAuthority.forceSignOut('session_expired')));
  }

  /** GET /api/billing/manage-url */
  getManageSubscriptionUrl(): Observable<{ url: string }> {
    const provider = resolvePaymentsProvider(environment);
    const query = provider ? `?provider=${encodeURIComponent(provider)}` : '';
    return this.http.get<{ url: string }>(apiUrl(`/billing/manage-url${query}`), { withCredentials: true });
  }

  private isLocalHost(host: string): boolean {
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  }

  private isProdRuntime(): boolean {
    if (environment.production) return true;
    if (typeof window === 'undefined') return false;
    const host = window.location.hostname;
    return !!host && !this.isLocalHost(host);
  }

  private shouldDebugOAuth(): boolean {
    if (environment.production) return false;
    if (typeof window === 'undefined') return false;
    return this.isLocalHost(window.location.hostname);
  }

  /** Start OAuth: redirects to backend which 302s to Google */
  oauthStart(
    provider: 'google' | 'github',
    mode: 'login' | 'signup' | 'link' = 'login',
    redirectTo?: string | null,
    analyticsSource?: string | null,
  ) {
    const base = this.frontendBase || (typeof window !== 'undefined' ? window.location.origin : '');
    const redirectUri = `${base}/auth/callback`;
    const state = (crypto as any).randomUUID ? (crypto as any).randomUUID() : `${Date.now()}-${Math.random()}`;
    const safeRedirect = sanitizeRedirectTarget(redirectTo, '');
    try {
      sessionStorage.setItem(AuthService.OAUTH_STATE_KEY, state);
      sessionStorage.setItem(AuthService.OAUTH_MODE_KEY, mode);
      sessionStorage.removeItem(AuthService.OAUTH_LEGACY_PROVIDER_KEY);
      sessionStorage.removeItem(AuthService.OAUTH_GOOGLE_PROVIDER_MARKER_KEY);
      sessionStorage.removeItem(AuthService.OAUTH_GITHUB_PROVIDER_MARKER_KEY);
      if (provider === 'google') {
        sessionStorage.setItem(AuthService.OAUTH_GOOGLE_PROVIDER_MARKER_KEY, '1');
      } else {
        sessionStorage.setItem(AuthService.OAUTH_GITHUB_PROVIDER_MARKER_KEY, '1');
      }
      sessionStorage.setItem(
        AuthService.OAUTH_SOURCE_KEY,
        normalizeAuthAnalyticsSource(analyticsSource),
      );
      if (safeRedirect) sessionStorage.setItem(AuthService.OAUTH_REDIRECT_KEY, safeRedirect);
      else sessionStorage.removeItem(AuthService.OAUTH_REDIRECT_KEY);
    } catch { }

    // Adjust path if your backend differs (e.g., /auth/google)
    const url =
      `${this.base}/oauth/${provider}/start` +
      `?redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&state=${encodeURIComponent(state)}` +
      `&mode=${encodeURIComponent(mode)}`;

    if (this.isProdRuntime() && !/^https?:\/\//i.test(url)) {
      throw new Error('OAuth start URL must be absolute in production');
    }

    window.location.assign(url);
  }

  /**
   * Finish OAuth on /auth/callback.
   * Primary: backend sets httpOnly cookie and redirects back to the app.
   * Legacy: backend may still include ?token=... or #token=... (we do not store it).
   */
  completeOAuthCallback(qp: Record<string, any>): Observable<OAuthCompletion> {
    const expected = sessionStorage.getItem(AuthService.OAUTH_STATE_KEY);
    if (!qp['state'] || !expected || qp['state'] !== expected) {
      this.scrubOAuthCallbackUrl();
      try {
        sessionStorage.removeItem(AuthService.OAUTH_STATE_KEY);
      } catch { }
      return throwError(() => new Error('Invalid OAuth state'));
    }
    try {
      sessionStorage.removeItem(AuthService.OAUTH_STATE_KEY);
    } catch { }

    const action = qp['action'] === 'login' || qp['action'] === 'signup' || qp['action'] === 'link'
      ? qp['action']
      : null;

    // token may be in query OR in the hash (legacy). Capture it before the URL
    // is scrubbed, and use it only for this single /me request.
    let token: string | null = (qp['token'] as string) || (qp['access_token'] as string) || null;
    if (!token && window.location.hash) {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      token = hash.get('token') || hash.get('access_token');
    }

    // Remove callback state and legacy token material even when the provider
    // reports an error, so cancelled/failed attempts do not linger in the URL.
    this.scrubOAuthCallbackUrl();

    if (qp['error']) {
      return throwError(() => ({
        status: 400,
        error: {
          code: String(qp['code'] || 'OAUTH_ERROR'),
          error: String(qp['error']),
        },
      }));
    }

    // Prefer cookie session (backend should set it). If a legacy token exists, use it once.
    const me$ = token
      ? this.http.get<User>(`${this.base}/me`, {
        withCredentials: true,
        headers: new HttpHeaders({ Authorization: `Bearer ${token}` }),
      })
      : this.http.get<User>(`${this.base}/me`, { withCredentials: true });

    const seq = ++this.meSeq;
    const authEpoch = this.authAuthority.captureEpoch();

    return me$.pipe(
      map((u) => {
        if (!this.canApplyAuthResponse(seq, authEpoch)) return { user: null, action };
        const cloned = this.cloneUser(u);
        this.authAuthority.commitAuthenticated({ broadcast: true });
        this.user.set(cloned);
        return { user: cloned, action };
      }),
      catchError((error) => {
        if (this.canApplyAuthResponse(seq, authEpoch)) {
          this.authAuthority.forceSignOut('session_expired');
        }
        if (error?.status === 401 || error?.status === 403) {
          return throwError(() => ({
            status: error.status,
            error: buildSessionBootstrapError('oauth'),
          }));
        }
        return throwError(() => error);
      }),
    );
  }

  private scrubOAuthCallbackUrl() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('token');
      url.searchParams.delete('access_token');
      url.searchParams.delete('state');
      url.searchParams.delete('mode');
      url.searchParams.delete('action');
      url.hash = '';
      window.history.replaceState({}, document.title, `${url.pathname}${url.search}`);
    } catch { }
  }

  consumeOAuthContext(fallbackRedirect = '/dashboard'): OAuthContext {
    let storedMode: string | null = null;
    let storedProvider: string | null = null;
    let storedRedirect: string | null = null;
    let storedSource: string | null = null;
    try {
      storedMode = sessionStorage.getItem(AuthService.OAUTH_MODE_KEY);
      const hasGoogleMarker = sessionStorage.getItem(
        AuthService.OAUTH_GOOGLE_PROVIDER_MARKER_KEY,
      ) === '1';
      const hasGithubMarker = sessionStorage.getItem(
        AuthService.OAUTH_GITHUB_PROVIDER_MARKER_KEY,
      ) === '1';
      storedProvider = hasGoogleMarker !== hasGithubMarker
        ? (hasGoogleMarker ? 'google' : 'github')
        : sessionStorage.getItem(AuthService.OAUTH_LEGACY_PROVIDER_KEY);
      storedRedirect = sessionStorage.getItem(AuthService.OAUTH_REDIRECT_KEY);
      storedSource = sessionStorage.getItem(AuthService.OAUTH_SOURCE_KEY);
      sessionStorage.removeItem(AuthService.OAUTH_MODE_KEY);
      sessionStorage.removeItem(AuthService.OAUTH_LEGACY_PROVIDER_KEY);
      sessionStorage.removeItem(AuthService.OAUTH_GOOGLE_PROVIDER_MARKER_KEY);
      sessionStorage.removeItem(AuthService.OAUTH_GITHUB_PROVIDER_MARKER_KEY);
      sessionStorage.removeItem(AuthService.OAUTH_REDIRECT_KEY);
      sessionStorage.removeItem(AuthService.OAUTH_SOURCE_KEY);
    } catch { }

    return {
      mode: storedMode === 'login' || storedMode === 'signup' || storedMode === 'link'
        ? storedMode
        : null,
      provider: storedProvider === 'google' || storedProvider === 'github'
        ? storedProvider
        : null,
      redirectTo: sanitizeRedirectTarget(storedRedirect, fallbackRedirect),
      source: normalizeAuthAnalyticsSource(storedSource),
    };
  }

  forceSignOut(reason: 'logout' | 'session_expired' = 'session_expired'): void {
    this.authAuthority.forceSignOut(reason);
  }

  private canApplyAuthResponse(seq: number, authEpoch: number): boolean {
    return this.meSeq === seq && this.authAuthority.isCurrentEpoch(authEpoch);
  }

  private buildAuthAttemptHeaders(): HttpHeaders {
    const requestId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;
    return new HttpHeaders({
      [AuthService.AUTH_CONTEXT_HEADER]: this.authAuthority.getContextId(),
      [AuthService.AUTH_REQUEST_HEADER]: requestId,
    });
  }

  private buildLoginAttemptKey(data: { emailOrUsername: string; password: string }): string {
    return [
      'login',
      String(data.emailOrUsername || '').trim().toLowerCase(),
      String(data.password || ''),
    ].join('|');
  }

  private buildSignupAttemptKey(data: { email: string; username: string; password: string }): string {
    return [
      'signup',
      String(data.email || '').trim().toLowerCase(),
      String(data.username || '').trim(),
      String(data.password || ''),
    ].join('|');
  }

  private hydrateAuthenticatedUser(
    context: AuthBootstrapContext,
    options?: { broadcastLogin?: boolean },
  ): Observable<User> {
    return this.fetchMe(options).pipe(
      switchMap((user) => {
        if (user) return of(user);
        const bootstrapError = buildSessionBootstrapError(context);
        return throwError(() => ({
          status: 401,
          error: bootstrapError,
        }));
      }),
      catchError((error) => {
        if (error?.status === 401 || error?.status === 403) {
          return throwError(() => ({
            status: error.status,
            error: buildSessionBootstrapError(context),
          }));
        }
        return throwError(() => error);
      }),
    );
  }

  private handleAuthorityEvent(event: AuthSyncEvent): void {
    if (event.type === 'login') {
      if (event.local) return;
      this.authAuthority.noteSessionHintPresent();
      this.fetchMe().subscribe({ error: () => undefined });
      return;
    }

    this.meSeq++;
    this.user.set(null);
    this.interviewRecovery.clearAll();
  }

}

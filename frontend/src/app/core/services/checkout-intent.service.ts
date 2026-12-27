import { Injectable } from '@angular/core';
import { PlanId } from '../utils/payments-provider.util';
import { sanitizeRedirectTarget } from '../utils/redirect.util';

export type CheckoutIntent = {
  version: 1;
  planId: PlanId;
  src: string;
  surface: string;
  campaignId?: string;
  returnUrl: string;
  createdAt: number;
  /** The guest chose a way to sign in for this plan, so its checkout may open by itself once they are back. */
  opensAfterSignIn?: true;
};

@Injectable({ providedIn: 'root' })
export class CheckoutIntentService {
  private static readonly STORAGE_KEY = 'fa:checkout:intent:v1';
  private static readonly TTL_MS = 30 * 60 * 1000;
  private static readonly TOKEN_PATTERN = /^[a-z0-9_-]{1,64}$/;
  private static readonly PLAN_IDS: PlanId[] = ['monthly', 'quarterly', 'annual', 'lifetime'];

  save(input: Omit<CheckoutIntent, 'version' | 'createdAt' | 'opensAfterSignIn'>): CheckoutIntent {
    const campaignId = this.normalizeToken(input.campaignId, '');
    const intent: CheckoutIntent = {
      version: 1,
      planId: CheckoutIntentService.PLAN_IDS.includes(input.planId) ? input.planId : 'quarterly',
      src: this.normalizeToken(input.src, 'pricing'),
      surface: this.normalizeToken(input.surface, 'pricing_page'),
      ...(campaignId ? { campaignId } : {}),
      returnUrl: sanitizeRedirectTarget(input.returnUrl, '/pricing'),
      createdAt: Date.now(),
    };
    this.store(intent);
    return intent;
  }

  /** Allows one start without a press, for the sign-in that was chosen for this plan; every other start asks first. */
  allowOpenAfterSignIn(allowed: boolean): void {
    const intent = this.load();
    if (!intent) return;
    const { opensAfterSignIn: _, ...rest } = intent;
    this.store(allowed ? { ...rest, opensAfterSignIn: true } : rest);
  }

  load(): CheckoutIntent | null {
    if (typeof window === 'undefined') return null;
    let parsed: Partial<CheckoutIntent> | null = null;
    try {
      parsed = JSON.parse(sessionStorage.getItem(CheckoutIntentService.STORAGE_KEY) || 'null');
    } catch {
      this.clear();
      return null;
    }

    if (
      !parsed ||
      parsed.version !== 1 ||
      !CheckoutIntentService.PLAN_IDS.includes(parsed.planId as PlanId) ||
      typeof parsed.createdAt !== 'number' ||
      parsed.createdAt > Date.now() + 60_000 ||
      Date.now() - parsed.createdAt > CheckoutIntentService.TTL_MS
    ) {
      this.clear();
      return null;
    }

    const campaignId = this.normalizeToken(parsed.campaignId, '');
    return {
      version: 1,
      planId: parsed.planId as PlanId,
      src: this.normalizeToken(parsed.src, 'pricing'),
      surface: this.normalizeToken(parsed.surface, 'pricing_page'),
      ...(campaignId ? { campaignId } : {}),
      returnUrl: sanitizeRedirectTarget(parsed.returnUrl, '/pricing'),
      createdAt: parsed.createdAt,
      ...(parsed.opensAfterSignIn === true ? { opensAfterSignIn: true } : {}),
    };
  }

  clear(): void {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.removeItem(CheckoutIntentService.STORAGE_KEY);
    } catch { }
  }

  private store(intent: CheckoutIntent): void {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(CheckoutIntentService.STORAGE_KEY, JSON.stringify(intent));
    } catch { }
  }

  private normalizeToken(value: unknown, fallback: string): string {
    const normalized = String(value || '').trim().toLowerCase();
    return CheckoutIntentService.TOKEN_PATTERN.test(normalized) ? normalized : fallback;
  }
}

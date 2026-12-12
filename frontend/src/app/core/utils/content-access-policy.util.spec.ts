import {
  INDEXABLE_PREMIUM_CODING_TECHNOLOGIES,
  isContentAccessibleForFree,
  isPremiumContentIndexable,
  normalizeContentAccess,
  robotsForContentAccess,
} from './content-access-policy.util';

describe('content-access-policy.util', () => {
  it('opens JavaScript Premium coding pages to search and nothing else yet (K1, stage 1)', () => {
    expect(INDEXABLE_PREMIUM_CODING_TECHNOLOGIES).toEqual(['javascript']);
    expect(isPremiumContentIndexable({ kind: 'coding', technology: 'javascript' })).toBeTrue();
    expect(isPremiumContentIndexable({ kind: 'coding', technology: ' JavaScript ' })).toBeTrue();
    expect(isPremiumContentIndexable({ kind: 'coding', technology: 'react' })).toBeFalse();
    expect(isPremiumContentIndexable({ kind: 'debug', technology: 'javascript' })).toBeFalse();
    expect(isPremiumContentIndexable({ kind: 'trivia', technology: 'javascript' })).toBeFalse();
    expect(isPremiumContentIndexable({ kind: 'system-design' })).toBeFalse();
    expect(isPremiumContentIndexable(null)).toBeFalse();
  });

  it('keeps Premium pages noindex,follow except the ones open to search; free pages take the default', () => {
    expect(robotsForContentAccess('premium')).toBe('noindex,follow');
    expect(robotsForContentAccess('premium', { kind: 'coding', technology: 'react' })).toBe('noindex,follow');
    expect(robotsForContentAccess('premium', { kind: 'debug', technology: 'javascript' })).toBe('noindex,follow');
    expect(robotsForContentAccess('premium', { kind: 'coding', technology: 'javascript' })).toBeUndefined();
    expect(robotsForContentAccess('free', { kind: 'coding', technology: 'javascript' })).toBeUndefined();
    expect(robotsForContentAccess('free')).toBeUndefined();
    expect(robotsForContentAccess(undefined)).toBeUndefined();
  });

  it('normalizes access and keeps "accessible for free" tied to the access level, not the index policy', () => {
    expect(normalizeContentAccess(' premium ')).toBe('premium');
    expect(normalizeContentAccess('anything')).toBe('free');
    expect(normalizeContentAccess(null)).toBe('free');
    expect(isContentAccessibleForFree('premium')).toBeFalse();
    expect(isContentAccessibleForFree('free')).toBeTrue();
  });
});

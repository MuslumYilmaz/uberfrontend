const { isProEntitlementActive, toDateMs } = require('./entitlements');
const { hasAccess, updateProPurchase } = require('./pro-purchases');

// A charge is stored within moments of the period it pays for, not always after its start.
const CHARGE_SLACK_MS = 60 * 1000;

function ensureEntitlements(user) {
  user.entitlements = user.entitlements || {};
  if (!user.entitlements.pro) {
    user.entitlements.pro = { status: 'none', validUntil: null };
  }
  if (!user.entitlements.projects) {
    user.entitlements.projects = { status: 'none', validUntil: null };
  }
}

function ensureBillingProviders(user) {
  user.billing = user.billing || {};
  user.billing.providers = user.billing.providers || {};
}

// Whether both times are known and the first lies before the second.
function isBefore(time, limit, slackMs = 0) {
  const timeMs = toDateMs(time);
  const limitMs = toDateMs(limit);
  return timeMs != null && limitMs != null && timeMs < limitMs - slackMs;
}

function pickLaterValidUntil(existingValue, incomingValue) {
  const existingMs = toDateMs(existingValue);
  const incomingMs = toDateMs(incomingValue);

  if (existingMs == null) return incomingValue || null;
  if (incomingMs == null) return existingValue || null;
  return incomingMs >= existingMs ? incomingValue : existingValue;
}

function syncAccessTierFromEntitlements(user) {
  const isActive = isProEntitlementActive(user.entitlements?.pro);
  user.accessTier = isActive ? 'premium' : 'free';
  return isActive;
}

// For the providers whose events name no purchase (Gumroad, Stripe): the account has one purchase there, and every
// event replaces what it gives.
function replaceProPurchase(user, provider, entitlement) {
  updateProPurchase(user, provider, {}, () => ({
    status: entitlement?.status || 'none',
    validUntil: entitlement?.validUntil || null,
  }));
}

function applyNormalizedGumroadEventToUser(user, normalized, options = {}) {
  ensureEntitlements(user);
  ensureBillingProviders(user);

  replaceProPurchase(user, 'gumroad', normalized.entitlement);

  const gumroadMeta = user.billing.providers.gumroad || {};
  if (normalized.saleId) gumroadMeta.saleId = normalized.saleId;
  if (options.purchaserEmail) gumroadMeta.purchaserEmail = options.purchaserEmail;
  gumroadMeta.lastEventId = options.eventId || normalized.eventId || gumroadMeta.lastEventId;
  gumroadMeta.lastEventAt = new Date();
  if (options.eventReceivedAt) gumroadMeta.lastEventReceivedAt = options.eventReceivedAt;
  if (options.eventOrderKey) gumroadMeta.lastEventOrderKey = options.eventOrderKey;
  user.billing.providers.gumroad = gumroadMeta;

  syncAccessTierFromEntitlements(user);
  return user;
}

// Shared entitlement rules for the providers that bind events to a user id
// (Lemon Squeezy, Polar): lifetime never drops except on a refund, the later
// paid-through date wins, and a cancel without a date keeps the current one.
// `existing` is the purchase the event is about, not the whole account.
function mergeEntitlement(existing, incoming) {
  if (existing.status === 'lifetime' && incoming.status !== 'lifetime') {
    return { status: 'lifetime', validUntil: null };
  }

  let nextStatus = incoming.status;
  let nextValidUntil = incoming.validUntil;
  if (nextStatus === 'active' || nextStatus === 'cancelled') {
    if (
      nextStatus === 'cancelled' &&
      existing.status === 'active' &&
      isBefore(nextValidUntil, existing.validUntil)
    ) {
      nextStatus = 'active';
    }
    nextValidUntil = pickLaterValidUntil(existing.validUntil, nextValidUntil);
  }

  if (nextStatus === 'cancelled' && !nextValidUntil) return { status: 'none', validUntil: null };
  return { status: nextStatus, validUntil: nextValidUntil };
}

// A full refund ends the purchase. The refund of an earlier charge leaves the period that runs now, which has a charge
// of its own: after a renewal, or after a move to another plan.
function refundPurchase(purchase, chargedAt, refundedAt) {
  if (isBefore(chargedAt, purchase.periodStart, CHARGE_SLACK_MS)) {
    return hasAccess(purchase) ? { validUntil: purchase.periodEnd || purchase.validUntil } : {};
  }
  return { status: 'none', validUntil: null, refundedAt };
}

// The provider keeps reporting a refunded period, for example when the subscription is cancelled at its end. That does
// not give the period back. Only an active period that ends later has been paid again.
function isPaidAgain(purchase, incoming) {
  if (incoming.status !== 'active' || !incoming.validUntil) return false;
  return !purchase.periodEnd || isBefore(purchase.periodEnd, incoming.validUntil);
}

function applyNormalizedProviderEventToUser(user, normalized, options = {}) {
  const provider = String(options.provider || '').trim();
  if (!provider) throw new TypeError('applyNormalizedProviderEventToUser requires options.provider');
  if (normalized?.shouldApplyEntitlement === false) {
    return user;
  }

  ensureEntitlements(user);
  ensureBillingProviders(user);

  const incoming = normalized.entitlement;
  const reference = normalized.purchase || {};
  const eventTypeLower = String(normalized.eventType || '').toLowerCase();
  const isRefundEvent = eventTypeLower.includes('refund') || eventTypeLower.includes('chargeback');

  updateProPurchase(user, provider, reference, (purchase) => {
    if (isRefundEvent) {
      return refundPurchase(purchase, reference.chargedAt, options.eventReceivedAt || new Date());
    }
    if (purchase.refundedAt && !isPaidAgain(purchase, incoming)) return {};

    const next = { ...mergeEntitlement(purchase, incoming), refundedAt: undefined };
    // An event that comes late can still name the period before the one that runs now.
    if (isBefore(reference.periodStart, purchase.periodStart)) return next;
    return {
      ...next,
      periodStart: reference.periodStart || purchase.periodStart,
      periodEnd: incoming.validUntil || purchase.periodEnd,
    };
  });

  const meta = user.billing.providers[provider] || {};
  if (normalized.customerId) meta.customerId = normalized.customerId;
  if (normalized.subscriptionId) meta.subscriptionId = normalized.subscriptionId;
  if (normalized.startedAt && (!meta.startedAt || normalized.startedAt < meta.startedAt)) {
    meta.startedAt = normalized.startedAt;
  }
  if (normalized.manageUrl) meta.manageUrl = normalized.manageUrl;
  if (options.purchaseEmail) meta.purchaserEmail = options.purchaseEmail;
  meta.lastEventId = options.eventId || normalized.eventId || meta.lastEventId;
  meta.lastEventAt = new Date();
  if (options.eventReceivedAt) meta.lastEventReceivedAt = options.eventReceivedAt;
  if (options.eventOrderKey) meta.lastEventOrderKey = options.eventOrderKey;
  user.billing.providers[provider] = meta;

  syncAccessTierFromEntitlements(user);
  return user;
}

function applyNormalizedLemonSqueezyEventToUser(user, normalized, options = {}) {
  return applyNormalizedProviderEventToUser(user, normalized, { ...options, provider: 'lemonsqueezy' });
}

function applyNormalizedPolarEventToUser(user, normalized, options = {}) {
  return applyNormalizedProviderEventToUser(user, normalized, { ...options, provider: 'polar' });
}

module.exports = {
  applyNormalizedGumroadEventToUser,
  applyNormalizedLemonSqueezyEventToUser,
  applyNormalizedPolarEventToUser,
  applyNormalizedProviderEventToUser,
  replaceProPurchase,
  syncAccessTierFromEntitlements,
};

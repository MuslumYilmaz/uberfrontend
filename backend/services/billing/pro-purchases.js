// An account can hold several Premium purchases at once: an old plan that runs out next to a new one, or a subscription
// next to Lifetime. `billing.proPurchases` keeps what each of them gives, and `entitlements.pro` is the best of them.
// An event changes the purchase it is about and leaves the others alone.

const { accessEndMs, isSameEntitlement, pickBestEntitlement, toDateMs } = require('./entitlements');

const BILLING_PROVIDERS = Object.freeze(['gumroad', 'lemonsqueezy', 'stripe', 'polar']);

function hasAccess(entitlement) {
  return accessEndMs(entitlement) !== -Infinity;
}

function toPlainPurchase(purchase) {
  return typeof purchase?.toObject === 'function' ? purchase.toObject() : { ...purchase };
}

// The provider the account bought from last. Gumroad and Stripe store no start date, so their last event stands in.
function findLatestProvider(user) {
  let latest = null;
  for (const provider of BILLING_PROVIDERS) {
    const metadata = user.billing.providers[provider];
    if (!metadata?.lastEventId) continue;
    const sinceMs = toDateMs(metadata.startedAt) ?? toDateMs(metadata.lastEventAt) ?? 0;
    if (!latest || sinceMs > latest.sinceMs) latest = { provider, sinceMs, subscriptionId: metadata.subscriptionId };
  }
  return latest;
}

// An account that is older than these records, or whose access was set by hand, has access that they do not explain.
// Its access then counts as one purchase from the provider it bought from last.
function readPurchases(user) {
  const stored = Array.from(user.billing.proPurchases || [], toPlainPurchase);
  const { status, validUntil } = user.entitlements.pro;
  const access = { status, validUntil: validUntil || null };
  if (isSameEntitlement(pickBestEntitlement(stored), access)) return stored;

  const ended = stored.filter((purchase) => !hasAccess(purchase));
  if (!hasAccess(access)) return ended;
  const lifetime = status === 'lifetime';
  const latest = findLatestProvider(user);
  return [...ended, {
    provider: latest?.provider,
    // The stored subscription may be an older one than the Lifetime purchase.
    subscriptionId: lifetime ? undefined : latest?.subscriptionId,
    lifetime,
    periodEnd: access.validUntil,
    ...access,
  }];
}

// Whether an event is about this purchase: yes, no, or null when the two have nothing to compare.
function isAbout(purchase, reference) {
  // A subscription and a Lifetime purchase are never the same one.
  if (
    typeof purchase.lifetime === 'boolean'
    && typeof reference.lifetime === 'boolean'
    && purchase.lifetime !== reference.lifetime
  ) {
    return false;
  }
  if (purchase.subscriptionId && reference.subscriptionId) {
    return purchase.subscriptionId === reference.subscriptionId;
  }
  if (purchase.orderId && reference.orderId) return purchase.orderId === reference.orderId;
  return null;
}

// Without ids to compare, an event is about the provider's newest purchase that still runs.
function findPurchase(purchases, provider, reference) {
  const newestFirst = purchases
    .filter((purchase) => !purchase.provider || purchase.provider === provider)
    .reverse();
  return newestFirst.find((purchase) => isAbout(purchase, reference))
    || newestFirst.find((purchase) => hasAccess(purchase) && isAbout(purchase, reference) === null);
}

// Applies `change` to the purchase that `reference` ({ subscriptionId, orderId, lifetime }) names, then works out
// `entitlements.pro` again. `change` gets the purchase and returns the fields that are different afterwards.
function updateProPurchase(user, provider, reference, change) {
  const purchases = readPurchases(user);
  let purchase = findPurchase(purchases, provider, reference);
  if (!purchase) {
    purchase = { status: 'none', validUntil: null };
    purchases.push(purchase);
  }

  purchase.provider = provider;
  purchase.subscriptionId = purchase.subscriptionId || reference.subscriptionId || undefined;
  purchase.orderId = purchase.orderId || reference.orderId || undefined;
  purchase.lifetime = purchase.lifetime ?? reference.lifetime;
  Object.assign(purchase, change(purchase));

  // A purchase stays on the list after it has ended, so that a late event or a refund still finds it by its ids.
  user.billing.proPurchases = purchases
    .filter((entry) => hasAccess(entry) || entry.subscriptionId || entry.orderId);
  user.entitlements.pro = pickBestEntitlement(purchases);
}

module.exports = {
  BILLING_PROVIDERS,
  hasAccess,
  updateProPurchase,
};

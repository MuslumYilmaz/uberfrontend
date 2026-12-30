// The statuses that give access, from the weakest to the strongest.
const ACCESS_STATUSES = ['cancelled', 'active', 'lifetime'];

function isProEntitlementActive(entitlement, now = new Date()) {
  if (!entitlement || typeof entitlement !== 'object') return false;
  const status = entitlement.status;
  if (!ACCESS_STATUSES.includes(status)) return false;
  if (!entitlement.validUntil) return true;
  const validUntil = entitlement.validUntil instanceof Date
    ? entitlement.validUntil
    : new Date(entitlement.validUntil);
  // A malformed timestamp must never grant paid access. Undated lifetime
  // entitlements are handled by the explicit null branch above.
  if (Number.isNaN(validUntil.getTime())) return false;
  const evaluatedAt = now instanceof Date ? now : new Date(now);
  const evaluatedAtMs = evaluatedAt.getTime();
  return Number.isFinite(evaluatedAtMs) && validUntil.getTime() > evaluatedAtMs;
}

function toDateMs(value) {
  if (!value) return null;
  const asDate = value instanceof Date ? value : new Date(value);
  const ms = asDate.getTime();
  return Number.isNaN(ms) ? null : ms;
}

// When the access ends: never without a date, and before everything else when there is no access.
function accessEndMs(entitlement) {
  if (!ACCESS_STATUSES.includes(entitlement?.status)) return -Infinity;
  return toDateMs(entitlement.validUntil) ?? Infinity;
}

// Of several entitlements, the one that lasts longest. When two end together, lifetime counts more than active and
// active more than cancelled. The clock plays no part, so the same entitlements always give the same answer.
function pickBestEntitlement(entitlements) {
  let best = { status: 'none', validUntil: null };
  for (const entitlement of entitlements) {
    const endMs = accessEndMs(entitlement);
    const bestEndMs = accessEndMs(best);
    const isBetter = endMs === bestEndMs
      ? ACCESS_STATUSES.indexOf(entitlement.status) > ACCESS_STATUSES.indexOf(best.status)
      : endMs > bestEndMs;
    if (isBetter) best = entitlement;
  }
  return { status: best.status, validUntil: best.validUntil || null };
}

function isSameEntitlement(left, right) {
  const endMs = accessEndMs(left);
  return endMs === accessEndMs(right) && (endMs === -Infinity || left.status === right.status);
}

module.exports = {
  accessEndMs,
  isProEntitlementActive,
  isSameEntitlement,
  pickBestEntitlement,
  toDateMs,
};

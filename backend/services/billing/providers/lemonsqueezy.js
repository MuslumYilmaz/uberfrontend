const crypto = require('crypto');

const KNOWN_EVENT_TYPES = new Set([
  'order_created',
  'order_refunded',
  'subscription_created',
  'subscription_updated',
  'subscription_cancelled',
  'subscription_canceled',
  'subscription_payment_success',
  'subscription_payment_failed',
]);

function normalizeSignature(sig) {
  if (!sig) return '';
  const raw = String(sig).trim();
  const parts = raw.split('=');
  return parts.length === 2 ? parts[1].trim() : raw;
}

function timingSafeEqual(a, b) {
  const aBuf = Buffer.from(String(a));
  const bBuf = Buffer.from(String(b));
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function verifyLemonSqueezySignature({ rawBody, signature, secret }) {
  if (!signature || !secret) return false;
  const normalized = normalizeSignature(signature);
  const payload = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody || ''));
  const computed = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return timingSafeEqual(normalized, computed);
}

function parseDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'number') {
    const ms = value > 1e12 ? value : value * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const str = String(value).trim();
  if (!str) return null;
  const num = Number(str);
  if (!Number.isNaN(num) && /^\d+$/.test(str)) {
    const ms = num > 1e12 ? num : num * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? null : d;
}

function pickDate(attrs, keys) {
  for (const key of keys) {
    const candidate = attrs?.[key];
    const parsed = parseDateValue(candidate);
    if (parsed) return parsed;
  }
  return null;
}

function extractEventType(body) {
  const raw =
    body?.meta?.event_name ||
    body?.meta?.event ||
    body?.event_name ||
    body?.event ||
    body?.type ||
    '';
  return String(raw).trim().toLowerCase();
}

function isEventTypeKnown(eventType) {
  if (!eventType) return false;
  if (KNOWN_EVENT_TYPES.has(eventType)) return true;
  return ['order', 'subscription', 'refund', 'payment'].some((needle) => eventType.includes(needle));
}

function payloadHash(body, rawBody) {
  const payload = Buffer.isBuffer(rawBody)
    ? rawBody
    : Buffer.from(String(rawBody || JSON.stringify(body || {})));
  return crypto.createHash('sha256').update(payload).digest('hex');
}

function firstNonEmpty(candidates) {
  for (const c of candidates) {
    if (c !== undefined && c !== null && String(c).trim()) {
      return String(c).trim();
    }
  }
  return '';
}

function extractEventId(body, rawBody, eventType) {
  const explicitEventId = firstNonEmpty([
    body?.meta?.event_id,
    body?.meta?.eventId,
  ]);
  if (explicitEventId) return explicitEventId;

  const objectId = firstNonEmpty([
    body?.data?.id,
    body?.data?.attributes?.order_id,
    body?.data?.attributes?.subscription_id,
    body?.data?.attributes?.id,
    body?.id,
  ]);
  const eventName = String(eventType || 'unknown').trim().toLowerCase() || 'unknown';
  const hash = payloadHash(body, rawBody);
  return objectId ? `${eventName}:${objectId}:${hash}` : `${eventName}:${hash}`;
}

function extractEmail(body) {
  const attrs = body?.data?.attributes || {};
  const email =
    attrs.user_email ||
    attrs.customer_email ||
    attrs.email ||
    attrs.billing_email ||
    body?.email ||
    body?.customer_email;
  if (!email) return '';
  return String(email).trim().toLowerCase();
}

function parseCustomData(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    try {
      return JSON.parse(trimmed);
    } catch {
      return null;
    }
  }
  return null;
}

function extractCustomData(body) {
  const candidates = [
    body?.meta?.custom_data,
    body?.meta?.customData,
    body?.meta?.custom,
    body?.data?.attributes?.custom_data,
    body?.data?.attributes?.customData,
    body?.data?.attributes?.custom,
    body?.data?.attributes?.checkout_data,
    body?.data?.attributes?.checkoutData,
    body?.data?.attributes?.checkout?.custom,
    body?.data?.attributes?.checkout?.custom_data,
    body?.data?.attributes?.checkout?.customData,
  ];
  for (const candidate of candidates) {
    const parsed = parseCustomData(candidate);
    if (parsed && typeof parsed === 'object') return parsed;
  }
  return null;
}

function extractCustomValue(customData, keys) {
  if (!customData || typeof customData !== 'object') return '';
  for (const key of keys) {
    const raw = customData[key];
    if (raw !== undefined && raw !== null && String(raw).trim()) {
      return String(raw).trim();
    }
  }
  return '';
}

function extractCustomUserId(body) {
  const customData = extractCustomData(body);
  return extractCustomValue(customData, [
    'fa_user_id',
    'faUserId',
    'user_id',
    'userId',
    'uid',
  ]);
}

function extractCustomAttemptId(body) {
  const customData = extractCustomData(body);
  return extractCustomValue(customData, [
    'fa_checkout_attempt_id',
    'faCheckoutAttemptId',
    'checkout_attempt_id',
    'checkoutAttemptId',
    'attempt_id',
    'attemptId',
  ]);
}

function extractCustomEmail(body) {
  const customData = extractCustomData(body);
  return extractCustomValue(customData, [
    'fa_user_email',
    'faUserEmail',
    'user_email',
    'userEmail',
    'email',
  ]).toLowerCase();
}

function extractCustomerId(body) {
  const rel = body?.data?.relationships?.customer?.data?.id;
  const attr = body?.data?.attributes?.customer_id;
  const candidate = rel || attr;
  return candidate ? String(candidate).trim() : '';
}

function extractSubscriptionId(body) {
  const rel = body?.data?.relationships?.subscription?.data?.id;
  const attr = body?.data?.attributes?.subscription_id;
  const candidate = rel || attr;
  return candidate ? String(candidate).trim() : '';
}

function extractManageUrl(body) {
  const urls = body?.data?.attributes?.urls || {};
  const direct = body?.data?.attributes?.manage_url || body?.data?.attributes?.portal_url;
  const candidates = [
    direct,
    urls.customer_portal,
    urls.portal,
    urls.manage,
    urls.update,
    urls.update_payment_method,
    urls.payment_method,
    urls.cancel,
  ];
  for (const candidate of candidates) {
    if (candidate && String(candidate).trim()) {
      return String(candidate).trim();
    }
  }
  return '';
}

function extractOrderId(body, eventType) {
  const attr = body?.data?.attributes?.order_id || body?.data?.attributes?.order_number;
  const candidate = attr || (isOrderCreatedEvent(eventType) ? body?.data?.id : '');
  return candidate ? String(candidate).trim() : '';
}

function extractVariantId(body) {
  const attr = body?.data?.attributes?.variant_id;
  return attr ? String(attr).trim() : '';
}

function extractProductId(body) {
  const attr = body?.data?.attributes?.product_id;
  return attr ? String(attr).trim() : '';
}

function isLifetimePurchase(attrs) {
  const rawName = `${attrs?.product_name || ''} ${attrs?.variant_name || ''}`.toLowerCase();
  return rawName.includes('lifetime');
}

// The purchase an event is about (services/billing/pro-purchases.js). `data` is an order, a subscription, or for
// subscription_payment_* the invoice of a subscription, so `data.id` means something else in each of them. An order
// carries its product name in the first item; an invoice carries none.
function extractPurchase(body, eventType) {
  const attrs = body?.data?.attributes || {};
  const objectId = firstNonEmpty([body?.data?.id]);
  const isOrder = eventType.startsWith('order_');
  const isSubscription = eventType.startsWith('subscription_') && !eventType.startsWith('subscription_payment_');
  const productNames = [attrs, attrs.first_order_item || {}]
    .flatMap((item) => [item.product_name, item.variant_name])
    .filter(Boolean);
  return {
    subscriptionId: extractSubscriptionId(body) || (isSubscription ? objectId : ''),
    orderId: isOrder ? objectId : firstNonEmpty([attrs.order_id]),
    lifetime: productNames.length ? /lifetime/i.test(productNames.join(' ')) : undefined,
  };
}

function isOrderCreatedEvent(eventType) {
  return String(eventType || '').toLowerCase() === 'order_created';
}

function parseCentAmount(value) {
  if (value === null || value === undefined || value === '') return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

function extractOrderPayment(eventType, attrs) {
  const currency = String(attrs?.currency || '').trim().toUpperCase();
  const subtotalCents = parseCentAmount(attrs?.subtotal);
  const discountCents = parseCentAmount(attrs?.discount_total);
  const taxCents = parseCentAmount(attrs?.tax);
  const totalCents = parseCentAmount(attrs?.total);
  const status = String(attrs?.status || '').trim().toLowerCase();
  const amounts = [subtotalCents, discountCents, taxCents, totalCents];
  const amountsPresent = amounts.every((amount) => amount !== null);
  const expectedTotal = amountsPresent
    ? subtotalCents - discountCents + taxCents
    : null;
  const totalsReconcile = expectedTotal !== null
    && Math.abs(expectedTotal - totalCents) <= 0.01;

  return {
    status,
    currency,
    subtotalCents,
    discountCents,
    taxCents,
    totalCents,
    verified: isOrderCreatedEvent(eventType)
      && status === 'paid'
      && /^[A-Z]{3}$/.test(currency)
      && amountsPresent
      && totalCents > 0
      && discountCents <= subtotalCents
      && totalCents >= taxCents
      && totalsReconcile,
  };
}

// Refund events are sent for partial refunds too. Those leave the purchase as it is, like on Polar.
function isPartialRefund(eventType, attrs) {
  return eventType.includes('refund') && String(attrs?.status || '').toLowerCase() === 'partial_refund';
}

function resolveStatus(eventType, attrs, lifetime) {
  const normalized = String(eventType || '').toLowerCase();
  const statusRaw = String(attrs?.status || '').toLowerCase();

  if (normalized.includes('refund') || normalized.includes('refunded')) return 'none';
  if (normalized.includes('payment_failed')) return 'cancelled';
  if (lifetime) return 'lifetime';
  if (normalized.includes('cancel')) return 'cancelled';
  if (normalized.includes('expired')) return 'none';

  if (statusRaw === 'cancelled' || statusRaw === 'canceled') return 'cancelled';
  if (statusRaw === 'failed') return 'cancelled';
  if (['expired', 'unpaid', 'void', 'refunded'].includes(statusRaw)) return 'none';

  return lifetime ? 'lifetime' : 'active';
}

function resolveValidUntil(status, attrs) {
  if (status === 'lifetime') return { value: null, inferred: false };
  if (status === 'none') return { value: null, inferred: false };
  if (status === 'cancelled') {
    const value = pickDate(attrs, [
      'ends_at',
      'renews_at',
      'trial_ends_at',
      'trial_end_at',
      'current_period_end',
      'current_period_end_at',
      'current_period_ends_at',
      'next_payment_at',
      'next_payment_date',
      'renewal_date',
    ]);
    if (value) return { value, inferred: false };
    return { value: null, inferred: true };
  }
  return {
    value: pickDate(attrs, [
      'renews_at',
      'ends_at',
      'trial_ends_at',
      'trial_end_at',
      'current_period_end',
      'current_period_end_at',
      'current_period_ends_at',
      'next_payment_at',
      'next_payment_date',
      'renewal_date',
    ]),
    inferred: false,
  };
}

function extractStartedAt(attrs) {
  return pickDate(attrs, [
    'created_at',
    'createdAt',
    'started_at',
    'startedAt',
    'activated_at',
    'activatedAt',
    'trial_started_at',
  ]);
}

function normalizeLemonSqueezyEvent(body, rawBody) {
  const eventType = extractEventType(body);
  const attrs = body?.data?.attributes || {};
  const lifetime = isLifetimePurchase(attrs);
  const shouldApplyEntitlement = !(isOrderCreatedEvent(eventType) && !lifetime)
    && !isPartialRefund(eventType, attrs);
  const status = shouldApplyEntitlement ? resolveStatus(eventType, attrs, lifetime) : 'none';
  const validUntilResult = resolveValidUntil(status, attrs);
  const startedAt = extractStartedAt(attrs);
  const purchaseEmail = extractEmail(body);
  const customEmail = extractCustomEmail(body);
  const email = customEmail || purchaseEmail;
  const orderPayment = extractOrderPayment(eventType, attrs);

  return {
    eventId: extractEventId(body, rawBody, eventType),
    eventType,
    email,
    purchaseEmail,
    customEmail,
    userId: extractCustomUserId(body),
    attemptId: extractCustomAttemptId(body),
    startedAt,
    customerId: extractCustomerId(body),
    subscriptionId: extractSubscriptionId(body),
    manageUrl: extractManageUrl(body),
    orderId: extractOrderId(body, eventType),
    variantId: extractVariantId(body),
    productId: extractProductId(body),
    orderPayment,
    purchase: extractPurchase(body, eventType),
    entitlement: { status, validUntil: validUntilResult.value },
    shouldApplyEntitlement,
    eventTypeKnown: isEventTypeKnown(eventType),
    validUntilInferred: validUntilResult.inferred,
  };
}

module.exports = {
  normalizeLemonSqueezyEvent,
  verifyLemonSqueezySignature,
  parseDateValue,
  resolveStatus,
  isEventTypeKnown,
  extractOrderPayment,
};

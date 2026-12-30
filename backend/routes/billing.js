const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const BillingEvent = require('../models/BillingEvent');
const CheckoutAttempt = require('../models/CheckoutAttempt');
const { resolveStudentEligibility } = require('../services/billing/student-eligibility');
const PendingEntitlement = require('../models/PendingEntitlement');
const { createBillingEventStore } = require('../services/billing/billing-events');
const {
  CheckoutStartError,
  createCheckoutAttempt,
  normalizeAnalyticsSource,
  resolveCheckoutConfig,
  resolveMode,
} = require('../services/billing/checkout-start');
const { isProEntitlementActive } = require('../services/billing/entitlements');
const { applyPendingEntitlementsForUser, normalizeEmail } = require('../services/billing/pending-entitlements');
const {
  applyNormalizedGumroadEventToUser,
  applyNormalizedProviderEventToUser,
} = require('../services/billing/user-billing-state');
const { normalizeGumroadEvent, verifyGumroadSignature } = require('../services/billing/providers/gumroad');
const {
  normalizeLemonSqueezyEvent,
  verifyLemonSqueezySignature,
} = require('../services/billing/providers/lemonsqueezy');
const {
  normalizePolarEvent,
  verifyPolarSignature,
} = require('../services/billing/providers/polar');
const {
  resolvePolarAccessToken,
  resolvePolarLifetimeProductIds,
  resolvePolarPlanByProductId,
  resolvePolarWebhookSecrets,
} = require('../services/billing/providers/polar-config');
const { createPolarCustomerSession } = require('../services/billing/providers/polar-portal');
const { recordPendingEntitlement } = require('../services/billing/pending-entitlements');
const { applyOrderedProviderEvent } = require('../services/billing/ordered-user-event');

const router = express.Router();
const { requireAuth } = require('../middleware/Auth');
const SUPPORTED_PROVIDERS = new Set(['gumroad', 'lemonsqueezy', 'stripe', 'polar']);
const DEFAULT_PROVIDER = String(process.env.BILLING_PROVIDER || 'gumroad').toLowerCase();

function normalizeProvider(raw) {
  const candidate = String(raw || '').toLowerCase();
  return SUPPORTED_PROVIDERS.has(candidate) ? candidate : null;
}

function resolveProvider(raw) {
  if (!raw) {
    return normalizeProvider(DEFAULT_PROVIDER) || 'gumroad';
  }
  return normalizeProvider(raw);
}

const gumroadParsers = [
  express.urlencoded({
    extended: false,
    verify: (req, _res, buf) => {
      if (buf?.length) req.rawBody = buf;
    },
  }),
  express.json({
    verify: (req, _res, buf) => {
      if (buf?.length) req.rawBody = buf;
    },
  }),
];

const eventStore = createBillingEventStore(BillingEvent);
const NONTERMINAL_ATTEMPT_STATUSES = [
  'created',
  'webhook_received',
  'pending_user_match',
  'success_redirected',
  'cancel_redirected',
  'failed',
];
const CLIENT_ATTEMPT_STATES = Object.freeze({
  provider_opened: { timestampField: 'providerOpenedAt' },
  popup_blocked: { timestampField: 'popupBlockedAt' },
  success_redirected: {
    timestampField: 'successRedirectedAt',
    status: 'success_redirected',
    previousStatuses: ['created', 'cancel_redirected', 'success_redirected'],
  },
  cancel_redirected: {
    timestampField: 'cancelRedirectedAt',
    status: 'cancel_redirected',
    previousStatuses: ['created', 'cancel_redirected'],
  },
});

function respondToUnacquiredEvent(res, acquisition) {
  if (acquisition?.busy) {
    res.set('Retry-After', String(acquisition.retryAfterSeconds || 5));
    return res.status(503).json({ error: 'Webhook event is already processing', retryable: true });
  }
  return res.status(200).json({ ok: true, duplicate: true });
}

function isGrantingEntitlement(normalized) {
  return ['active', 'lifetime'].includes(String(normalized?.entitlement?.status || '').toLowerCase());
}

async function completeClaimedEvent(data) {
  const result = await eventStore.completeEvent(data);
  if (!result.completed) {
    const error = new Error('Billing event lease was lost before completion');
    error.code = 'BILLING_EVENT_LEASE_LOST';
    throw error;
  }
}

async function updateCheckoutAttempt(attemptId, updates = {}, conditions = {}) {
  const normalizedAttemptId = String(attemptId || '').trim();
  if (!normalizedAttemptId) return;
  const patch = Object.fromEntries(
    Object.entries({ ...updates }).filter(([, value]) => value !== undefined)
  );
  if (!patch.updatedAt) patch.updatedAt = new Date();
  return CheckoutAttempt.updateOne(
    { attemptId: normalizedAttemptId, ...conditions },
    { $set: patch }
  );
}

async function failCheckoutAttemptForOwnedEvent(attemptId, eventId, error) {
  const normalizedAttemptId = String(attemptId || '').trim();
  if (!normalizedAttemptId) return;
  const message = String(error?.message || 'Webhook processing failed').slice(0, 1000);
  await CheckoutAttempt.updateOne(
    {
      attemptId: normalizedAttemptId,
      status: { $in: NONTERMINAL_ATTEMPT_STATUSES },
      $or: [
        { billingEventId: eventId },
        { billingEventId: null },
        { billingEventId: { $exists: false } },
      ],
    },
    {
      $set: {
        status: 'failed',
        lastErrorCode: 'WEBHOOK_PROCESSING_FAILED',
        lastErrorMessage: message,
        updatedAt: new Date(),
      },
    }
  );
}

function toAttemptPublicState(attempt) {
  switch (attempt?.status) {
    case 'applied':
      return 'applied';
    case 'pending_user_match':
      return 'pending_user_match';
    case 'failed':
      return 'failed';
    case 'expired':
      return 'expired';
    default:
      return 'awaiting_webhook';
  }
}

function serializeCheckoutAttemptStatus(attempt, user) {
  const entitlementActive = isProEntitlementActive(user?.entitlements?.pro);
  return {
    attemptId: attempt.attemptId,
    supportReference: attempt.attemptId,
    provider: attempt.provider,
    planId: attempt.planId,
    mode: attempt.mode,
    analyticsSurface: attempt.analyticsSurface || attempt.analyticsSource || 'pricing',
    analyticsSource: normalizeAnalyticsSource(attempt.analyticsSource || attempt.analyticsSurface),
    analyticsSessionId: attempt.analyticsSessionId || null,
    experimentId: attempt.experimentId || null,
    offerVersion: attempt.offerVersion || 'pricing_baseline_v1',
    campaignId: attempt.campaignId || null,
    providerDiscountId: attempt.providerDiscountId || null,
    checkoutSurface: attempt.checkoutSurface || 'hosted_new_tab',
    state: toAttemptPublicState(attempt),
    rawStatus: attempt.status,
    entitlementActive,
    accessTierEffective: entitlementActive ? 'premium' : 'free',
    billingEventId: attempt.billingEventId || null,
    lastErrorCode: attempt.lastErrorCode || null,
    lastErrorMessage: attempt.lastErrorMessage || null,
    providerOpenedAt: attempt.providerOpenedAt || null,
    popupBlockedAt: attempt.popupBlockedAt || null,
    successRedirectedAt: attempt.successRedirectedAt || null,
    cancelRedirectedAt: attempt.cancelRedirectedAt || null,
    purchase: serializeVerifiedPurchase(attempt),
  };
}

function validateCheckoutAttemptForWebhook(
  attempt,
  { provider = 'lemonsqueezy', eventMode, normalizedUserId, normalized }
) {
  if (!attempt) return null;
  if (attempt.provider !== provider) {
    return {
      code: 'CHECKOUT_ATTEMPT_PROVIDER_MISMATCH',
      message: 'Webhook provider does not match the checkout attempt provider.',
    };
  }
  if (!['test', 'live'].includes(eventMode) || attempt.mode !== eventMode) {
    return {
      code: 'CHECKOUT_ATTEMPT_MODE_MISMATCH',
      message: 'Webhook mode does not match the checkout attempt mode.',
    };
  }
  if (normalizedUserId && String(attempt.userId) !== normalizedUserId) {
    return {
      code: 'CHECKOUT_ATTEMPT_USER_MISMATCH',
      message: 'Webhook user does not own the checkout attempt.',
    };
  }
  if (isGrantingEntitlement(normalized)) {
    const attemptIsLifetime = attempt.planId === 'lifetime';
    const eventIsLifetime = normalized?.entitlement?.status === 'lifetime';
    if (attemptIsLifetime !== eventIsLifetime) {
      return {
        code: 'CHECKOUT_ATTEMPT_PLAN_MISMATCH',
        message: 'Webhook lifetime status does not match the checkout attempt plan.',
      };
    }
    // Providers that name the product (Polar) must match the plan the attempt sold. That holds for the purchase
    // itself: an applied attempt's subscription can move to another plan later, in the provider's portal.
    const eventPlanId = String(normalized?.planId || '').trim();
    if (attempt.status !== 'applied' && eventPlanId && attempt.planId !== eventPlanId) {
      return {
        code: 'CHECKOUT_ATTEMPT_PLAN_MISMATCH',
        message: 'Webhook product does not match the checkout attempt plan.',
      };
    }
  }
  return null;
}

function validateRuntimeModeForWebhook(eventMode, normalized) {
  if (normalized?.shouldApplyEntitlement === false) return null;
  const runtimeMode = resolveMode();
  if (['test', 'live'].includes(eventMode) && eventMode === runtimeMode) return null;
  return {
    code: 'BILLING_RUNTIME_MODE_MISMATCH',
    message: 'Webhook mode does not match the configured payments mode.',
  };
}

function centsToCurrencyValue(cents) {
  return Number((Number(cents) / 100).toFixed(6));
}

function serializeVerifiedPurchase(attempt) {
  if (attempt?.mode !== 'live' || !attempt?.paymentVerifiedAt) return null;
  const transactionId = String(attempt.providerOrderId || '').trim();
  const currency = String(attempt.paymentCurrency || '').trim().toUpperCase();
  const subtotalCents = Number(attempt.paymentSubtotalCents);
  const discountCents = Number(attempt.paymentDiscountCents);
  const taxCents = Number(attempt.paymentTaxCents);
  const totalCents = Number(attempt.paymentTotalCents);
  const amounts = [subtotalCents, discountCents, taxCents, totalCents];
  const validAmounts = amounts.every((amount) => Number.isFinite(amount) && amount >= 0);
  const totalsReconcile = validAmounts
    && Math.abs((subtotalCents - discountCents + taxCents) - totalCents) <= 0.01;
  if (
    !attempt.paymentEventId
    || !transactionId
    || !/^[A-Z]{3}$/.test(currency)
    || !validAmounts
    || totalCents <= 0
    || discountCents > subtotalCents
    || totalCents < taxCents
    || !totalsReconcile
  ) {
    return null;
  }

  const value = centsToCurrencyValue(totalCents - taxCents);
  const planId = String(attempt.planId || 'premium');
  const planName = `${planId.charAt(0).toUpperCase()}${planId.slice(1)} Premium`;
  return {
    transactionId,
    currency,
    value,
    discount: centsToCurrencyValue(discountCents),
    tax: centsToCurrencyValue(taxCents),
    total: centsToCurrencyValue(totalCents),
    campaignId: attempt.campaignId || null,
    providerDiscountId: attempt.providerDiscountId || null,
    items: [
      {
        item_id: `frontendatlas_${planId}`,
        item_name: planName,
        affiliation: 'FrontendAtlas',
        price: value,
        quantity: 1,
      },
    ],
    source: normalizeAnalyticsSource(attempt.analyticsSource),
    verifiedAt: new Date(attempt.paymentVerifiedAt).toISOString(),
  };
}

async function persistVerifiedOrderPayment({
  provider = 'lemonsqueezy',
  attemptId,
  customerUserId,
  eventId,
  eventMode,
  normalized,
  verifiedAt,
}) {
  const payment = normalized?.orderPayment;
  const transactionId = String(normalized?.orderId || '').trim();
  if (
    !attemptId
    || !customerUserId
    || !eventId
    || !transactionId
    || !['test', 'live'].includes(eventMode)
    || payment?.verified !== true
  ) {
    return;
  }

  await CheckoutAttempt.updateOne(
    {
      attemptId,
      provider,
      mode: eventMode,
      customerUserId,
      $or: [
        { paymentEventId: eventId },
        { paymentEventId: null },
        { paymentEventId: { $exists: false } },
      ],
    },
    {
      $set: {
        paymentEventId: eventId,
        providerOrderId: transactionId,
        paymentCurrency: payment.currency,
        paymentSubtotalCents: payment.subtotalCents,
        paymentDiscountCents: payment.discountCents,
        paymentTaxCents: payment.taxCents,
        paymentTotalCents: payment.totalCents,
        paymentVerifiedAt: verifiedAt || new Date(),
        updatedAt: new Date(),
      },
    },
  );
}

async function handleGumroadWebhook(req, res) {
  let acquisition = null;
  let normalizedEventId = '';
  try {
    const debug =
      process.env.BILLING_WEBHOOK_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
    const secret = process.env.GUMROAD_WEBHOOK_SECRET;
    if (!secret) {
      console.error('[gumroad] missing GUMROAD_WEBHOOK_SECRET');
      return res.status(500).json({ error: 'Webhook secret missing' });
    }

    const contentType = req.get('content-type') || '(none)';
    const rawBody = req.rawBody || '';
    const rawBodyLength = Buffer.isBuffer(rawBody)
      ? rawBody.length
      : Buffer.byteLength(String(rawBody || ''));
    const headerNames = Array.isArray(req.rawHeaders)
      ? req.rawHeaders.filter((_, i) => i % 2 === 0)
      : [];
    const signatureHeader =
      headerNames.find((name) => String(name).toLowerCase() === 'x-gumroad-signature') || 'none';
    if (debug) {
      console.log('[gumroad] webhook received', { contentType, rawBodyLength, signatureHeader });
    }

    const signature = req.get('x-gumroad-signature') || req.get('X-Gumroad-Signature');
    const valid = verifyGumroadSignature({ rawBody, signature, secret });
    if (!valid) {
      if (debug) {
        console.warn('[gumroad] signature verification failed');
      }
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const normalized = normalizeGumroadEvent(req.body || {}, rawBody);
    if (!normalized.eventTypeKnown) {
      console.warn('[gumroad] unknown event type', {
        eventId: normalized.eventId,
        eventType: normalized.eventType,
        keys: Object.keys(req.body || {}),
      });
    }
    if (normalized.validUntilInferred && normalized.entitlement.status === 'cancelled') {
      console.warn('[gumroad] cancelled event missing end date; expiring immediately', {
        eventId: normalized.eventId,
        eventType: normalized.eventType,
      });
    }
    const normalizedEmail = normalized.email ? normalized.email.trim().toLowerCase() : '';
    if (!normalized.eventId) {
      if (debug) {
        console.warn('[gumroad] missing event id');
      }
      return res.status(400).json({ error: 'Missing event id' });
    }
    if (!normalizedEmail) {
      if (debug) {
        console.warn('[gumroad] missing email');
      }
      return res.status(400).json({ error: 'Missing email' });
    }

    normalizedEventId = normalized.eventId;
    acquisition = await eventStore.acquireEvent({
      provider: 'gumroad',
      eventId: normalized.eventId,
      eventType: normalized.eventType,
      email: normalizedEmail,
      payload: req.body,
    });

    if (!acquisition.acquired) {
      return respondToUnacquiredEvent(res, acquisition);
    }

    const userQuery = { email: normalizedEmail };
    if (isGrantingEntitlement(normalized)) {
      userQuery.emailVerifiedAt = { $type: 'date' };
    }
    let user = await User.findOne(userQuery);
    if (!user) {
      if (debug) {
        console.warn(`[gumroad] user not found for event ${normalized.eventId}`);
      }
      await recordPendingEntitlement(PendingEntitlement, {
        provider: 'gumroad',
        eventId: normalized.eventId,
        eventType: normalized.eventType,
        email: normalizedEmail,
        entitlement: normalized.entitlement,
        saleId: normalized.saleId,
        payload: req.body,
        eventReceivedAt: acquisition.event.receivedAt,
        eventOrderKey: acquisition.eventOrderKey,
      });
      await completeClaimedEvent({
        provider: 'gumroad',
        eventId: normalized.eventId,
        leaseToken: acquisition.leaseToken,
        processingStatus: 'pending_user',
      });
      return res.status(200).json({ ok: true, userFound: false });
    }

    const orderedUpdate = await applyOrderedProviderEvent({
      user,
      provider: 'gumroad',
      eventId: normalized.eventId,
      eventOrderKey: acquisition.eventOrderKey,
      mutate: (currentUser) => {
        applyNormalizedGumroadEventToUser(currentUser, normalized, {
          eventId: normalized.eventId,
          purchaserEmail: normalizedEmail,
          eventReceivedAt: acquisition.event.receivedAt,
          eventOrderKey: acquisition.eventOrderKey,
        });
      },
    });
    user = orderedUpdate.user;
    let processedStatus = normalized.eventTypeKnown ? 'processed' : 'processed_unknown_type';
    if (orderedUpdate.outcome === 'stale') {
      processedStatus = 'processed_stale';
    }

    await completeClaimedEvent({
      provider: 'gumroad',
      eventId: normalized.eventId,
      leaseToken: acquisition.leaseToken,
      processingStatus: processedStatus,
      userId: user._id,
    });
    if (debug) {
      console.log(`[gumroad] updated user ${user._id} -> ${user.entitlements.pro.status}`);
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[gumroad] webhook error:', err);
    if (acquisition?.acquired && normalizedEventId) {
      try {
        await eventStore.failEvent({
          provider: 'gumroad',
          eventId: normalizedEventId,
          leaseToken: acquisition.leaseToken,
          error: err,
        });
      } catch (failErr) {
        console.error('[gumroad] failed to persist retryable event state:', failErr);
      }
    }
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}

// Everything after signature verification is provider-agnostic: claim the event
// once, correlate it with the checkout attempt, record the verified payment,
// defer to a pending entitlement when the user is unknown, then apply the
// entitlement in order. `normalized` is the provider module's output and
// `eventMode` the mode its secret proved.
async function processVerifiedProviderEvent({ provider, req, res, normalized, eventMode, debug }) {
  let normalizedAttemptId = '';
  let acquisition = null;
  let acquiredEventId = '';
  try {
    if (!normalized.eventTypeKnown) {
      console.warn(`[${provider}] unknown event type`, {
        eventId: normalized.eventId,
        eventType: normalized.eventType,
        keys: Object.keys(req.body || {}),
      });
    }
    if (normalized.validUntilInferred && normalized.entitlement.status === 'cancelled') {
      console.warn(`[${provider}] cancelled event missing end date; preserving existing validUntil`, {
        eventId: normalized.eventId,
        eventType: normalized.eventType,
      });
    }
    const normalizedEmail = normalized.email ? normalized.email.trim().toLowerCase() : '';
    const purchaseEmail = normalized.purchaseEmail ? normalized.purchaseEmail.trim().toLowerCase() : '';
    const rawUserId = normalized.userId ? String(normalized.userId).trim() : '';
    // A foreign customer reference that is not one of our ids cannot be looked up; the
    // event then waits as a pending entitlement instead of crashing the webhook.
    const normalizedUserId = rawUserId && mongoose.isValidObjectId(rawUserId) ? rawUserId : '';
    if (rawUserId && !normalizedUserId && debug) {
      console.warn(`[${provider}] customer reference is not a user id; deferring`, { eventType: normalized.eventType });
    }
    normalizedAttemptId = normalized.attemptId ? String(normalized.attemptId).trim() : '';
    const eventId = normalized.eventId ? `${eventMode}:${normalized.eventId}` : '';
    if (!normalized.eventId) {
      if (debug) {
        console.warn(`[${provider}] missing event id`);
      }
      return res.status(400).json({ error: 'Missing event id' });
    }
    if (!normalizedEmail && !normalizedUserId) {
      if (debug) {
        console.warn(`[${provider}] missing email and user id`);
      }
      return res.status(400).json({ error: 'Missing email' });
    }

    acquiredEventId = eventId;
    acquisition = await eventStore.acquireEvent({
      provider,
      eventId,
      eventType: normalized.eventType,
      email: normalizedEmail || purchaseEmail || undefined,
      payload: req.body,
    });

    if (!acquisition.acquired) {
      return respondToUnacquiredEvent(res, acquisition);
    }

    let checkoutAttempt = normalizedAttemptId
      ? await CheckoutAttempt.findOne({ attemptId: normalizedAttemptId }).lean()
      : null;
    // Polar copies the checkout id onto the order and the subscription, so an event
    // without our metadata still finds the attempt that created the session.
    const providerCheckoutId = normalized.checkoutId ? String(normalized.checkoutId).trim() : '';
    if (!checkoutAttempt && providerCheckoutId) {
      checkoutAttempt = await CheckoutAttempt.findOne({ provider, providerCheckoutId }).lean();
      if (checkoutAttempt?.attemptId) normalizedAttemptId = checkoutAttempt.attemptId;
    }
    const checkoutMismatch =
      validateRuntimeModeForWebhook(eventMode, normalized) ||
      validateCheckoutAttemptForWebhook(checkoutAttempt, {
        provider,
        eventMode,
        normalizedUserId,
        normalized,
      });
    if (checkoutMismatch) {
      await updateCheckoutAttempt(normalizedAttemptId, {
        status: 'failed',
        billingEventId: eventId,
        lastErrorCode: checkoutMismatch.code,
        lastErrorMessage: checkoutMismatch.message,
      }, { status: { $in: NONTERMINAL_ATTEMPT_STATUSES } });
      await completeClaimedEvent({
        provider,
        eventId,
        leaseToken: acquisition.leaseToken,
        processingStatus: 'processed_checkout_mismatch',
      });
      return res.status(200).json({
        ok: true,
        ignored: true,
        code: checkoutMismatch.code,
      });
    }

    await persistVerifiedOrderPayment({
      provider,
      attemptId: normalizedAttemptId,
      customerUserId: normalizedUserId,
      eventId,
      eventMode,
      normalized,
      verifiedAt: acquisition.event.receivedAt,
    });

    await updateCheckoutAttempt(normalizedAttemptId, {
      status: 'webhook_received',
      billingEventId: eventId,
      providerOrderId: normalized.orderId || undefined,
      providerSubscriptionId: normalized.subscriptionId || undefined,
    }, { status: { $in: NONTERMINAL_ATTEMPT_STATUSES } });

    if (normalized.shouldApplyEntitlement === false) {
      await completeClaimedEvent({
        provider,
        eventId,
        leaseToken: acquisition.leaseToken,
        processingStatus: 'processed_no_entitlement',
      });
      return res.status(200).json({ ok: true, ignored: true });
    }

    let user = null;
    if (normalizedUserId) {
      user = await User.findById(normalizedUserId);
    }

    if (!normalizedUserId && normalizedEmail) {
      if (debug) {
        console.warn(`[${provider}] missing user id; deferring to pending entitlement`, {
          eventId,
          eventType: normalized.eventType,
        });
      }
      await recordPendingEntitlement(PendingEntitlement, {
        provider,
        eventId,
        eventType: normalized.eventType,
        userId: normalizedUserId || undefined,
        email: normalizedEmail,
        entitlement: normalized.entitlement,
        orderId: normalized.orderId,
        subscriptionId: normalized.subscriptionId,
        customerId: normalized.customerId,
        purchase: normalized.purchase,
        manageUrl: normalized.manageUrl,
        payload: req.body,
        eventReceivedAt: acquisition.event.receivedAt,
        eventOrderKey: acquisition.eventOrderKey,
      });
      await updateCheckoutAttempt(normalizedAttemptId, {
        status: 'pending_user_match',
        billingEventId: eventId,
        providerOrderId: normalized.orderId || undefined,
        providerSubscriptionId: normalized.subscriptionId || undefined,
        lastErrorCode: 'PENDING_USER_MATCH',
        lastErrorMessage: 'Payment received, but we could not safely match it to this account yet.',
      }, { status: { $in: NONTERMINAL_ATTEMPT_STATUSES } });
      await completeClaimedEvent({
        provider,
        eventId,
        leaseToken: acquisition.leaseToken,
        processingStatus: 'pending_user',
      });
      return res.status(200).json({ ok: true, userFound: false });
    }

    if (!user) {
      if (debug) {
        console.warn(`[${provider}] user not found for event ${eventId}`);
      }
      if (normalizedEmail || normalizedUserId) {
        await recordPendingEntitlement(PendingEntitlement, {
          provider,
          eventId,
          eventType: normalized.eventType,
          userId: normalizedUserId || undefined,
          email: normalizedEmail,
          entitlement: normalized.entitlement,
          orderId: normalized.orderId,
          subscriptionId: normalized.subscriptionId,
          customerId: normalized.customerId,
          purchase: normalized.purchase,
          manageUrl: normalized.manageUrl,
          payload: req.body,
          eventReceivedAt: acquisition.event.receivedAt,
          eventOrderKey: acquisition.eventOrderKey,
        });
        await updateCheckoutAttempt(normalizedAttemptId, {
          status: 'pending_user_match',
          billingEventId: eventId,
          providerOrderId: normalized.orderId || undefined,
          providerSubscriptionId: normalized.subscriptionId || undefined,
          lastErrorCode: 'PENDING_USER_MATCH',
          lastErrorMessage: 'Payment received, but the referenced account could not be found yet.',
        }, { status: { $in: NONTERMINAL_ATTEMPT_STATUSES } });
      }
      await completeClaimedEvent({
        provider,
        eventId,
        leaseToken: acquisition.leaseToken,
        processingStatus: 'pending_user',
      });
      return res.status(200).json({ ok: true, userFound: false });
    }

    const orderedUpdate = await applyOrderedProviderEvent({
      user,
      provider,
      eventId,
      eventOrderKey: acquisition.eventOrderKey,
      mutate: (currentUser) => {
        applyNormalizedProviderEventToUser(currentUser, normalized, {
          provider,
          eventId,
          purchaseEmail,
          eventReceivedAt: acquisition.event.receivedAt,
          eventOrderKey: acquisition.eventOrderKey,
        });
      },
    });
    user = orderedUpdate.user;
    let processedStatus = normalized.eventTypeKnown ? 'processed' : 'processed_unknown_type';
    if (orderedUpdate.outcome === 'stale') {
      processedStatus = 'processed_stale';
    }
    await updateCheckoutAttempt(normalizedAttemptId, {
      status: 'applied',
      billingEventId: eventId,
      providerOrderId: normalized.orderId || undefined,
      providerSubscriptionId: normalized.subscriptionId || undefined,
      completedAt: new Date(),
      customerEmail: user.email,
      customerUserId: String(user._id),
      lastErrorCode: null,
      lastErrorMessage: null,
    }, { status: { $in: NONTERMINAL_ATTEMPT_STATUSES } });
    await completeClaimedEvent({
      provider,
      eventId,
      leaseToken: acquisition.leaseToken,
      processingStatus: processedStatus,
      userId: user._id,
    });
    if (debug) {
      console.log(`[${provider}] updated user ${user._id} -> ${user.entitlements.pro.status}`);
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(`[${provider}] webhook error:`, err);
    let failureOwned = false;
    if (acquisition?.acquired && acquiredEventId) {
      try {
        const failureResult = await eventStore.failEvent({
          provider,
          eventId: acquiredEventId,
          leaseToken: acquisition.leaseToken,
          error: err,
        });
        failureOwned = failureResult.failed;
      } catch (failErr) {
        console.error(`[${provider}] failed to persist retryable event state:`, failErr);
      }
    }
    if (normalizedAttemptId && failureOwned) {
      try {
        await failCheckoutAttemptForOwnedEvent(normalizedAttemptId, acquiredEventId, err);
      } catch (attemptErr) {
        console.error(`[${provider}] failed to persist checkout attempt failure:`, attemptErr);
      }
    }
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}

async function handleLemonSqueezyWebhook(req, res) {
  try {
    const debug =
      process.env.BILLING_WEBHOOK_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
    const legacySecret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
    const testSecret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET_TEST || legacySecret;
    const liveSecret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET_LIVE;
    const modeHint = resolveLemonSqueezyMode(req.body || {});
    const hasLegacy = !!legacySecret;
    const hasTest = !!testSecret;
    const hasLive = !!liveSecret;
    const expectedMode = modeHint === 'test' ? 'test' : modeHint === 'live' ? 'live' : 'unknown';
    const missingExpected =
      (expectedMode === 'test' && !testSecret && !legacySecret) ||
      // The legacy secret is test-only. Never authenticate a signed live event
      // without the explicitly configured live secret.
      (expectedMode === 'live' && !liveSecret);
    if (!hasTest && !hasLive || missingExpected) {
      if (debug) {
        console.warn('[lemonsqueezy] webhook secrets missing', {
          hasLegacy,
          hasTest,
          hasLive,
          modeHint: expectedMode,
        });
      }
      return res.status(500).json({ error: `Webhook secret missing (mode: ${expectedMode})` });
    }

    const contentType = req.get('content-type') || '(none)';
    const rawBody = req.rawBody || '';
    const rawBodyLength = Buffer.isBuffer(rawBody)
      ? rawBody.length
      : Buffer.byteLength(String(rawBody || ''));
    const headerNames = Array.isArray(req.rawHeaders)
      ? req.rawHeaders.filter((_, i) => i % 2 === 0)
      : [];
    const signatureHeader =
      headerNames.find((name) => String(name).toLowerCase() === 'x-signature') || 'none';
    if (debug) {
      console.log('[lemonsqueezy] webhook received', { contentType, rawBodyLength, signatureHeader });
    }

    const signature = req.get('x-signature') || req.get('X-Signature');
    let verifiedMode = null;
    let valid = false;

    const verifyWithSecret = (secret, modeLabel) => {
      if (!secret) return false;
      const ok = verifyLemonSqueezySignature({ rawBody, signature, secret });
      if (ok) {
        verifiedMode = modeLabel;
      }
      return ok;
    };

    if (expectedMode === 'test') {
      valid = verifyWithSecret(testSecret, 'test') || verifyWithSecret(legacySecret, 'legacy');
    } else if (expectedMode === 'live') {
      valid = verifyWithSecret(liveSecret, 'live');
    } else {
      // Unknown mode: try test, then live, then legacy.
      valid =
        verifyWithSecret(testSecret, 'test') ||
        verifyWithSecret(liveSecret, 'live') ||
        verifyWithSecret(legacySecret, 'legacy');
    }

    // Payload mode is authoritative once its corresponding secret verifies.
    // The secret label remains a fallback for older payloads without test_mode.
    const chosenMode = expectedMode !== 'unknown' ? expectedMode : verifiedMode;
    if (debug) {
      const eventName =
        req.body?.meta?.event_name ||
        req.body?.meta?.event ||
        req.body?.event_name ||
        req.body?.event ||
        req.body?.type ||
        'unknown';
      const requestId =
        req.get('x-vercel-id') || req.get('x-request-id') || req.get('x-amzn-trace-id') || 'none';
      console.log('[lemonsqueezy] webhook secret status', {
        hasLegacy,
        hasTest,
        hasLive,
        chosenMode,
        expectedMode,
        eventName,
        requestId,
      });
    }

    if (!valid) {
      if (debug) {
        console.warn('[lemonsqueezy] signature verification failed');
      }
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const normalized = normalizeLemonSqueezyEvent(req.body || {}, rawBody);
    return processVerifiedProviderEvent({
      provider: 'lemonsqueezy',
      req,
      res,
      normalized,
      eventMode: chosenMode || 'unknown',
      debug,
    });
  } catch (err) {
    console.error('[lemonsqueezy] webhook error:', err);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}

// Polar signs with Standard Webhooks and has no test flag in the payload: the
// sandbox and the production organization are different servers with their own
// secrets, so the secret that verifies the signature names the mode.
function resolvePolarWebhookHeaders(req) {
  return {
    webhookId: req.get('webhook-id') || '',
    webhookTimestamp: req.get('webhook-timestamp') || '',
    webhookSignature: req.get('webhook-signature') || '',
  };
}

async function handlePolarWebhook(req, res) {
  try {
    const debug =
      process.env.BILLING_WEBHOOK_DEBUG === 'true' || process.env.NODE_ENV !== 'production';
    const secrets = resolvePolarWebhookSecrets();
    if (!secrets.test && !secrets.live) {
      if (debug) console.warn('[polar] webhook secrets missing');
      return res.status(500).json({ error: 'Webhook secret missing' });
    }

    const rawBody = req.rawBody || '';
    const headers = resolvePolarWebhookHeaders(req);
    if (debug) {
      console.log('[polar] webhook received', {
        contentType: req.get('content-type') || '(none)',
        rawBodyLength: Buffer.isBuffer(rawBody) ? rawBody.length : Buffer.byteLength(String(rawBody || '')),
        hasId: Boolean(headers.webhookId),
        hasTimestamp: Boolean(headers.webhookTimestamp),
        hasSignature: Boolean(headers.webhookSignature),
      });
    }

    const verifiedModes = [];
    for (const mode of ['test', 'live']) {
      if (!secrets[mode]) continue;
      if (mode === 'live' && secrets.live === secrets.test && verifiedModes.includes('test')) {
        verifiedModes.push('live');
        continue;
      }
      if (verifyPolarSignature({ rawBody, secret: secrets[mode], ...headers })) verifiedModes.push(mode);
    }
    if (!verifiedModes.length) {
      if (debug) console.warn('[polar] signature verification failed');
      return res.status(401).json({ error: 'Invalid signature' });
    }
    // One secret shared by both modes cannot tell them apart; the runtime mode decides.
    const eventMode = verifiedModes.length === 1 ? verifiedModes[0] : resolveMode();

    const normalized = normalizePolarEvent(req.body || {}, rawBody, {
      webhookId: headers.webhookId,
      lifetimeProductIds: resolvePolarLifetimeProductIds(eventMode),
      planByProductId: resolvePolarPlanByProductId(eventMode),
    });
    if (debug) {
      console.log('[polar] webhook verified', {
        eventMode,
        eventType: normalized.eventType,
        eventId: normalized.eventId,
        requestId: req.get('x-vercel-id') || req.get('x-request-id') || 'none',
      });
    }
    return processVerifiedProviderEvent({ provider: 'polar', req, res, normalized, eventMode, debug });
  } catch (err) {
    console.error('[polar] webhook error:', err);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}

// The customer's address for the provider's tax and currency detection: the first
// hop of X-Forwarded-For behind the edge, otherwise the socket address.
function resolveClientIp(req) {
  const forwarded = String(req.get('x-forwarded-for') || '').split(',')[0].trim();
  return forwarded || String(req.ip || '').trim();
}

router.post('/checkout/start', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.auth.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found', code: 'USER_NOT_FOUND' });
    }

    const {
      attemptId,
      provider,
      planId,
      mode,
      checkoutUrl,
      successUrl,
      cancelUrl,
      analyticsSurface,
      analyticsSource,
      analyticsSessionId,
      experimentId,
      offerVersion,
      campaignId,
      providerDiscountId,
      campaignEligibility,
      pricing,
      checkoutSurface,
      reused,
    } =
      await createCheckoutAttempt(CheckoutAttempt, {
        user,
        planId: req.body?.planId,
        analyticsSurface: req.body?.analyticsSurface,
        analyticsSource: req.body?.analyticsSource,
        analyticsSessionId: req.body?.analyticsSessionId,
        experimentId: req.body?.experimentId,
        offerVersion: req.body?.offerVersion,
        campaignId: req.body?.campaignId,
        checkoutSurface: req.body?.checkoutSurface,
        landingPath: req.body?.landingPath,
        referrerHost: req.body?.referrerHost,
        countryCode: req.headers['x-vercel-ip-country'],
        studentEligible: resolveStudentEligibility(user).eligible,
        clientIp: resolveClientIp(req),
      });

    return res.status(200).json({
      attemptId,
      provider,
      planId,
      mode,
      checkoutUrl,
      successUrl,
      cancelUrl,
      analyticsSurface,
      analyticsSource,
      analyticsSessionId,
      experimentId,
      offerVersion,
      campaignId,
      providerDiscountId,
      campaignEligibility,
      pricing,
      checkoutSurface,
      reused,
    });
  } catch (err) {
    if (err instanceof CheckoutStartError) {
      return res.status(err.status).json({ error: err.message, code: err.code });
    }
    console.error('[billing] checkout/start error:', err);
    return res.status(500).json({ error: 'Failed to start checkout', code: 'CHECKOUT_START_FAILED' });
  }
});

router.get('/checkout/config', async (req, res) => {
  try {
    // Regional prices depend on the edge country, so the response varies on it.
    res.set('Vary', 'x-vercel-ip-country');
    return res.status(200).json(resolveCheckoutConfig(undefined, {
      countryCode: req.headers['x-vercel-ip-country'],
    }));
  } catch (err) {
    console.error('[billing] checkout/config error:', err);
    return res.status(500).json({
      error: 'Failed to resolve checkout configuration',
      code: 'CHECKOUT_CONFIG_FAILED',
    });
  }
});

router.get('/checkout/attempts/:attemptId/status', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.auth.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found', code: 'USER_NOT_FOUND' });
    }

    const attemptId = String(req.params.attemptId || '').trim();
    if (!attemptId) {
      return res.status(400).json({ error: 'Attempt id missing', code: 'CHECKOUT_ATTEMPT_ID_MISSING' });
    }

    let attempt = await CheckoutAttempt.findOne({ attemptId, userId: user._id });
    if (!attempt) {
      return res.status(404).json({ error: 'Checkout attempt not found', code: 'CHECKOUT_ATTEMPT_NOT_FOUND' });
    }

    const pendingApply = await applyPendingEntitlementsForUser(PendingEntitlement, user);
    if (pendingApply.applied && attempt.billingEventId && pendingApply.eventId === attempt.billingEventId) {
      await updateCheckoutAttempt(attempt.attemptId, {
        status: 'applied',
        completedAt: attempt.completedAt || new Date(),
        customerEmail: normalizeEmail(user.email),
        customerUserId: String(user._id),
      }, { status: { $in: NONTERMINAL_ATTEMPT_STATUSES } });
      attempt = await CheckoutAttempt.findOne({ attemptId, userId: user._id });
    }

    return res.status(200).json(serializeCheckoutAttemptStatus(attempt, user));
  } catch (err) {
    console.error('[billing] checkout attempt status error:', err);
    return res.status(500).json({
      error: 'Failed to resolve checkout attempt status',
      code: 'CHECKOUT_ATTEMPT_STATUS_FAILED',
    });
  }
});

router.post('/checkout/attempts/:attemptId/client-state', requireAuth, async (req, res) => {
  try {
    const attemptId = String(req.params.attemptId || '').trim();
    const state = String(req.body?.state || '').trim().toLowerCase();
    const transition = CLIENT_ATTEMPT_STATES[state];
    if (!attemptId) {
      return res.status(400).json({ error: 'Attempt id missing', code: 'CHECKOUT_ATTEMPT_ID_MISSING' });
    }
    if (!transition) {
      return res.status(400).json({ error: 'Client state invalid', code: 'CHECKOUT_CLIENT_STATE_INVALID' });
    }

    const user = await User.findById(req.auth.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found', code: 'USER_NOT_FOUND' });
    }

    const now = new Date();
    const timestampField = transition.timestampField;
    const statusExpression = transition.status
      ? {
          $cond: [
            { $in: ['$status', transition.previousStatuses] },
            transition.status,
            '$status',
          ],
        }
      : '$status';
    // A pipeline update, so each timestamp keeps its first value. Mongoose 9
    // refuses an array update unless updatePipeline is set.
    const attempt = await CheckoutAttempt.findOneAndUpdate(
      { attemptId, userId: user._id },
      [
        {
          $set: {
            [timestampField]: { $ifNull: [`$${timestampField}`, now] },
            status: statusExpression,
            updatedAt: now,
          },
        },
      ],
      { returnDocument: 'after', updatePipeline: true }
    );
    if (!attempt) {
      return res.status(404).json({ error: 'Checkout attempt not found', code: 'CHECKOUT_ATTEMPT_NOT_FOUND' });
    }

    return res.status(200).json(serializeCheckoutAttemptStatus(attempt, user));
  } catch (err) {
    console.error('[billing] checkout attempt client-state error:', err);
    return res.status(500).json({
      error: 'Failed to record checkout attempt client state',
      code: 'CHECKOUT_CLIENT_STATE_FAILED',
    });
  }
});

// Which provider owns the billing portal for this account: stored provider
// metadata wins over the configured provider, and when both Lemon Squeezy and
// Polar left metadata (a customer who bought on both) the most recent event
// decides.
function resolveManageProvider({ hasLsMeta, hasPolarMeta, lsMeta, polarMeta, requestedProvider }) {
  if (hasLsMeta && hasPolarMeta) {
    const lsAt = new Date(lsMeta.lastEventAt || 0).getTime();
    const polarAt = new Date(polarMeta.lastEventAt || 0).getTime();
    return polarAt >= lsAt ? 'polar' : 'lemonsqueezy';
  }
  if (hasPolarMeta) return 'polar';
  if (hasLsMeta) return 'lemonsqueezy';
  return requestedProvider || 'gumroad';
}

function normalizeManageUrlCandidate(url) {
  if (!url) return '';
  const str = String(url).trim();
  if (!str) return '';
  if (!/^https?:\/\//i.test(str)) return '';
  return str;
}

function pickManageUrlFromApiPayload(payload) {
  const urls = payload?.data?.attributes?.urls || {};
  const candidates = [
    payload?.data?.attributes?.manage_url,
    payload?.data?.attributes?.portal_url,
    urls.customer_portal,
    urls.portal,
    urls.manage,
    urls.update,
    urls.update_payment_method,
    urls.payment_method,
    urls.cancel,
  ];
  for (const candidate of candidates) {
    const normalized = normalizeManageUrlCandidate(candidate);
    if (normalized) return normalized;
  }
  return '';
}

async function fetchLemonSqueezyManageUrl({ apiKey, subscriptionId, customerId }) {
  if (!apiKey) return { url: '', source: 'missing_api_key' };
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: 'application/vnd.api+json',
    'Content-Type': 'application/vnd.api+json',
  };

  const tryFetch = async (resource, id) => {
    if (!id) return '';
    const url = `https://api.lemonsqueezy.com/v1/${resource}/${id}`;
    try {
      const res = await fetch(url, { headers });
      if (!res.ok) return '';
      const payload = await res.json();
      return pickManageUrlFromApiPayload(payload);
    } catch {
      return '';
    }
  };

  const fromSubscription = await tryFetch('subscriptions', subscriptionId);
  if (fromSubscription) return { url: fromSubscription, source: 'subscription' };

  const fromCustomer = await tryFetch('customers', customerId);
  if (fromCustomer) return { url: fromCustomer, source: 'customer' };

  return { url: '', source: 'not_found' };
}

router.get('/manage-url', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.auth.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found', code: 'USER_NOT_FOUND' });
    }

    const lsMeta = user?.billing?.providers?.lemonsqueezy || {};
    const polarMeta = user?.billing?.providers?.polar || {};
    const requestedProvider = String(req.query.provider || process.env.BILLING_PROVIDER || '').toLowerCase();
    const hasLsMeta = !!(lsMeta.manageUrl || lsMeta.subscriptionId || lsMeta.customerId);
    const hasPolarMeta = !!(polarMeta.subscriptionId || polarMeta.customerId);
    const provider = resolveManageProvider({ hasLsMeta, hasPolarMeta, lsMeta, polarMeta, requestedProvider });

    if (provider === 'polar') {
      // Polar portal links are short-lived sessions, so one is created on every
      // click and never stored. The customer exists only after a confirmed
      // checkout; before that the portal is simply not ready.
      const mode = resolveMode();
      const accessToken = resolvePolarAccessToken(mode);
      if (!accessToken) {
        return res.status(409).json({ error: 'Manage URL unavailable', code: 'MANAGE_URL_UNAVAILABLE' });
      }
      const session = await createPolarCustomerSession({
        accessToken,
        mode,
        externalCustomerId: String(user._id),
        customerId: polarMeta.customerId || undefined,
      });
      if (!session.ok) {
        if (session.reason === 'customer_missing') {
          return res.status(409).json({ error: 'Manage URL not ready for this account', code: 'MANAGE_URL_NOT_READY' });
        }
        console.warn(`[polar] customer session unavailable (${session.reason})`);
        return res.status(409).json({ error: 'Manage URL unavailable', code: 'MANAGE_URL_UNAVAILABLE' });
      }
      return res.status(200).json({ url: session.url });
    }

    if (provider !== 'lemonsqueezy') {
      return res.status(400).json({
        error: 'Provider not supported for manage URL',
        code: 'MANAGE_PROVIDER_UNSUPPORTED',
      });
    }

    if (!lsMeta.subscriptionId && !lsMeta.customerId) {
      return res.status(409).json({
        error: lsMeta.manageUrl
          ? 'Manage URL unavailable'
          : 'Manage URL not ready for this account',
        code: lsMeta.manageUrl ? 'MANAGE_URL_UNAVAILABLE' : 'MANAGE_URL_NOT_READY',
      });
    }

    const apiKey = process.env.LEMONSQUEEZY_API_KEY || '';
    if (!apiKey) {
      return res.status(409).json({
        error: 'Manage URL unavailable',
        code: 'MANAGE_URL_UNAVAILABLE',
      });
    }

    const { url } = await fetchLemonSqueezyManageUrl({
      apiKey,
      subscriptionId: lsMeta.subscriptionId,
      customerId: lsMeta.customerId,
    });

    if (!url) {
      return res.status(409).json({
        error: 'Manage URL unavailable',
        code: 'MANAGE_URL_UNAVAILABLE',
      });
    }

    lsMeta.manageUrl = url;
    lsMeta.lastEventAt = lsMeta.lastEventAt || new Date();
    user.billing.providers.lemonsqueezy = lsMeta;
    await user.save();

    return res.status(200).json({ url });
  } catch (err) {
    console.error('[lemonsqueezy] manage-url error:', err);
    return res.status(500).json({
      error: 'Failed to resolve manage URL',
      code: 'MANAGE_URL_FAILED',
    });
  }
});

function coerceBooleanFlag(value) {
  if (value === true || value === false) return value;
  if (value === null || value === undefined) return null;
  const raw = String(value).trim().toLowerCase();
  if (!raw) return null;
  if (['true', '1', 'yes'].includes(raw)) return true;
  if (['false', '0', 'no'].includes(raw)) return false;
  return null;
}

function resolveLemonSqueezyMode(body) {
  const flag =
    body?.meta?.test_mode ??
    body?.meta?.testMode ??
    body?.data?.attributes?.test_mode ??
    body?.data?.attributes?.testMode ??
    body?.data?.attributes?.is_test_mode;
  const parsed = coerceBooleanFlag(flag);
  if (parsed === true) return 'test';
  if (parsed === false) return 'live';
  return null;
}

router.post('/webhooks/:provider', gumroadParsers, async (req, res) => {
  const provider = resolveProvider(req.params.provider);
  if (!provider) {
    return res.status(404).json({ error: 'Provider not supported' });
  }
  if (provider === 'gumroad') {
    return handleGumroadWebhook(req, res);
  }
  if (provider === 'lemonsqueezy') {
    return handleLemonSqueezyWebhook(req, res);
  }
  if (provider === 'polar') {
    return handlePolarWebhook(req, res);
  }
  return res.status(404).json({ error: `Provider not supported: ${provider}` });
});

module.exports = router;

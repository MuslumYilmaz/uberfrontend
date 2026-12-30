/**
 * Accounts with more than one Premium purchase: an event changes the purchase it is about, and the account keeps the
 * best of what is left. Every event goes through the signed webhook routes.
 *
 * Run: npm test
 * Requires mongodb-memory-server; no local Mongo needed.
 */
const crypto = require('crypto');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const {
  PRODUCT_IDS,
  buildCustomer,
  buildEvent,
  buildOrder,
  buildSubscription,
  signStandardWebhook,
  uuid,
} = require('./helpers/polar-fixtures');

const POLAR_SECRET = `whsec_${Buffer.from('polar-purchases-secret').toString('base64')}`;
const LEMON_SECRET = 'lemon_purchases_secret';
const NO_ACCESS = { status: 'none', validUntil: null, accessTier: 'free' };

jest.setTimeout(120000);

let app;
let User;
let BillingEvent;
let CheckoutAttempt;
let PendingEntitlement;
let disconnectMongo;
let mongoServer;

async function seedUser(overrides = {}) {
  return User.create({ email: 'buyer@example.com', username: 'buyer', passwordHash: 'hash', ...overrides });
}

async function sendPolar(type, data) {
  const rawBody = JSON.stringify(buildEvent(type, data));
  const response = await request(app)
    .post('/api/billing/webhooks/polar')
    .set('Content-Type', 'application/json')
    .set(signStandardWebhook(rawBody, { secret: POLAR_SECRET }))
    .send(rawBody);
  expect(response.status).toBe(200);
  return response.body;
}

// The objects behind the Lemon Squeezy events. Only the subscription names both itself and the order that started it.
function lemonObject(eventName, { variant = 'Monthly', ...fields }) {
  const names = { product_name: 'FrontendAtlas Premium', variant_name: variant };
  if (eventName.startsWith('order_')) {
    const { id = 'ls_order_1', ...attributes } = fields;
    return { id, attributes: { first_order_item: names, ...attributes } };
  }
  if (eventName.startsWith('subscription_payment_')) {
    return { id: 'ls_invoice_1', attributes: { subscription_id: 'ls_sub_1', ...fields } };
  }
  return { id: 'ls_sub_1', attributes: { order_id: 'ls_order_1', ...names, ...fields } };
}

async function sendLemon(user, eventName, fields = {}) {
  const { id, attributes } = lemonObject(eventName, fields);
  const rawBody = JSON.stringify({
    meta: { event_name: eventName, test_mode: true, custom_data: { fa_user_id: String(user._id) } },
    data: { id, attributes: { user_email: user.email, ...attributes } },
  });
  const response = await request(app)
    .post('/api/billing/webhooks/lemonsqueezy')
    .set('Content-Type', 'application/json')
    .set('x-signature', crypto.createHmac('sha256', LEMON_SECRET).update(rawBody).digest('hex'))
    .send(rawBody);
  expect(response.status).toBe(200);
  return response.body;
}

/** Sends the events of one Polar subscription; `until` is the end of its paid period. */
function polarSubscription(user, { id = uuid(), planId = 'monthly' } = {}) {
  const customer = buildCustomer({ externalId: String(user._id), email: user.email });
  const send = (type, fields) => sendPolar(type, buildSubscription({ id, planId, customer, ...fields }));
  return {
    id,
    active: (until, fields = {}) => send('subscription.updated', { currentPeriodEnd: until, ...fields }),
    cancelAtEnd: (until) => send('subscription.canceled', {
      currentPeriodEnd: until, cancelAtPeriodEnd: true, canceledAt: '2026-12-01T00:00:00Z', endsAt: until,
    }),
    failRenewal: (until) => send('subscription.past_due', { status: 'past_due', currentPeriodEnd: until }),
    revoke: () => send('subscription.revoked', { status: 'canceled', endedAt: '2026-12-01T00:00:00Z' }),
    refund: (fields = {}) => sendPolar(
      'order.refunded',
      buildOrder({ customer, subscriptionId: id, status: 'refunded', ...fields })
    ),
  };
}

function polarLifetimeOrder(user) {
  const customer = buildCustomer({ externalId: String(user._id), email: user.email });
  const order = (status) => buildOrder({ id: orderId, planId: 'lifetime', billingReason: 'purchase', customer, status });
  const orderId = uuid();
  return {
    pay: () => sendPolar('order.paid', order('paid')),
    refund: () => sendPolar('order.refunded', order('refunded')),
  };
}

async function readAccess(user) {
  const { entitlements, accessTier } = await User.findById(user._id).lean();
  const { status, validUntil } = entitlements.pro;
  return { status, validUntil: validUntil ? validUntil.toISOString().slice(0, 10) : null, accessTier };
}

const premium = (status, validUntil = null) => ({ status, validUntil, accessTier: 'premium' });

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGO_URL_TEST = mongoServer.getUri();
  process.env.PAYMENTS_MODE = 'test';
  process.env.POLAR_WEBHOOK_SECRET_TEST = POLAR_SECRET;
  process.env.POLAR_LIFETIME_PRODUCT_ID_TEST = PRODUCT_IDS.lifetime;
  process.env.LEMONSQUEEZY_WEBHOOK_SECRET_TEST = LEMON_SECRET;

  jest.resetModules();
  app = require('../index');
  const mongo = require('../config/mongo');
  disconnectMongo = mongo.disconnectMongo;
  User = require('../models/User');
  BillingEvent = require('../models/BillingEvent');
  CheckoutAttempt = require('../models/CheckoutAttempt');
  PendingEntitlement = require('../models/PendingEntitlement');

  await mongo.connectToMongo(process.env.MONGO_URL_TEST);
  await BillingEvent.init();
  await PendingEntitlement.init();
});

afterAll(async () => {
  if (disconnectMongo) await disconnectMongo();
  if (mongoServer) await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await BillingEvent.deleteMany({});
  await CheckoutAttempt.deleteMany({});
  await PendingEntitlement.deleteMany({});
});

describe('accounts with several Premium purchases', () => {
  test('a failed Lemon Squeezy plan that expires leaves the Polar plan that replaced it', async () => {
    const user = await seedUser();
    await sendLemon(user, 'subscription_created', { status: 'active', renews_at: '2099-02-01T00:00:00Z' });
    await sendLemon(user, 'subscription_updated', { status: 'unpaid' });
    expect(await readAccess(user)).toEqual(NO_ACCESS);

    await polarSubscription(user, { planId: 'annual' }).active('2099-12-01T00:00:00Z');
    await sendLemon(user, 'subscription_expired', { status: 'expired', ends_at: '2026-12-01T00:00:00Z' });

    expect(await readAccess(user)).toEqual(premium('active', '2099-12-01'));
  });

  test('two plans side by side each end on their own', async () => {
    const user = await seedUser();
    const polar = polarSubscription(user);
    await sendLemon(user, 'subscription_created', { status: 'active', renews_at: '2099-03-01T00:00:00Z' });
    await polar.active('2099-06-01T00:00:00Z');
    expect(await readAccess(user)).toEqual(premium('active', '2099-06-01'));

    await polar.revoke();
    expect(await readAccess(user)).toEqual(premium('active', '2099-03-01'));

    await sendLemon(user, 'subscription_cancelled', { status: 'cancelled', ends_at: '2099-03-01T00:00:00Z' });
    expect(await readAccess(user)).toEqual(premium('cancelled', '2099-03-01'));

    await sendLemon(user, 'subscription_expired', { status: 'expired', ends_at: '2099-03-01T00:00:00Z' });
    expect(await readAccess(user)).toEqual(NO_ACCESS);
  });

  test('an older subscription that ends after a new one began leaves the new one', async () => {
    const user = await seedUser();
    const older = polarSubscription(user);
    const newer = polarSubscription(user, { planId: 'annual' });
    await older.active('2099-01-01T00:00:00Z');
    await newer.active('2099-12-01T00:00:00Z');

    await older.revoke();
    expect(await readAccess(user)).toEqual(premium('active', '2099-12-01'));
    await newer.revoke();
    expect(await readAccess(user)).toEqual(NO_ACCESS);
  });

  test('Lifetime outlasts the refund of another order, and its own refund leaves a plan that still runs', async () => {
    const user = await seedUser();
    const monthly = polarSubscription(user);
    const lifetime = polarLifetimeOrder(user);
    await monthly.active('2099-01-01T00:00:00Z');
    await lifetime.pay();
    await monthly.refund();
    expect(await readAccess(user)).toEqual(premium('lifetime'));

    const annual = polarSubscription(user, { planId: 'annual' });
    await annual.active('2099-12-01T00:00:00Z');
    expect(await readAccess(user)).toEqual(premium('lifetime'));
    await lifetime.refund();
    expect(await readAccess(user)).toEqual(premium('active', '2099-12-01'));
  });

  test('a Lemon Squeezy refund is matched by the order that started the subscription', async () => {
    const user = await seedUser();
    await sendLemon(user, 'subscription_created', { status: 'active', renews_at: '2099-02-01T00:00:00Z' });
    await sendLemon(user, 'order_refunded', { id: 'ls_order_other', status: 'refunded' });
    expect(await readAccess(user)).toEqual(premium('active', '2099-02-01'));

    await sendLemon(user, 'order_refunded', { status: 'refunded' });
    expect(await readAccess(user)).toEqual(NO_ACCESS);
  });

  test('events of two providers at the same time are both kept', async () => {
    const user = await seedUser();
    const lifetime = polarLifetimeOrder(user);
    await lifetime.pay();

    // The Lemon Squeezy event is applied after the Polar event has read the account and before it writes. Lifetime hides
    // both, so the access of the account does not give the change away.
    const updateOne = User.updateOne.bind(User);
    let interrupted = false;
    const spy = jest.spyOn(User, 'updateOne').mockImplementation(async (...args) => {
      if (!interrupted && args[1]?.$set?.['billing.providers.polar.lastEventId']) {
        interrupted = true;
        await sendLemon(user, 'subscription_created', { status: 'active', renews_at: '2099-05-01T00:00:00Z' });
      }
      return updateOne(...args);
    });
    try {
      await polarSubscription(user).active('2099-03-01T00:00:00Z');
    } finally {
      spy.mockRestore();
    }
    expect(interrupted).toBe(true);

    await lifetime.refund();
    expect(await readAccess(user)).toEqual(premium('active', '2099-05-01'));
    await sendLemon(user, 'subscription_expired', { status: 'expired' });
    expect(await readAccess(user)).toEqual(premium('active', '2099-03-01'));
  });
});

describe('refunded purchases', () => {
  test('a refunded period does not come back with later events, a period paid after it does', async () => {
    const user = await seedUser();
    const annual = polarSubscription(user, { planId: 'annual' });
    await annual.active('2099-12-01T00:00:00Z');
    await annual.refund();
    expect(await readAccess(user)).toEqual(NO_ACCESS);

    await annual.cancelAtEnd('2099-12-01T00:00:00Z');
    expect(await readAccess(user)).toEqual(NO_ACCESS);
    await annual.active('2099-12-01T00:00:00Z');
    expect(await readAccess(user)).toEqual(NO_ACCESS);
    await annual.failRenewal('2100-12-01T00:00:00Z');
    expect(await readAccess(user)).toEqual(NO_ACCESS);

    await annual.active('2100-12-01T00:00:00Z');
    expect(await readAccess(user)).toEqual(premium('active', '2100-12-01'));
    await annual.cancelAtEnd('2100-12-01T00:00:00Z');
    expect(await readAccess(user)).toEqual(premium('cancelled', '2100-12-01'));
  });

  test('an invoice event without a date does not reopen refunded Lifetime', async () => {
    const user = await seedUser();
    // Lifetime sold as a subscription product.
    await sendLemon(user, 'subscription_created', { status: 'active', variant: 'Lifetime' });
    expect(await readAccess(user)).toEqual(premium('lifetime'));
    await sendLemon(user, 'order_refunded', { status: 'refunded', variant: 'Lifetime' });
    await sendLemon(user, 'subscription_payment_success', { status: 'paid' });
    expect(await readAccess(user)).toEqual(NO_ACCESS);
  });

  test('a subscription that has already ended is still the one its order refunds', async () => {
    const user = await seedUser();
    await sendLemon(user, 'subscription_created', { status: 'active', renews_at: '2099-02-01T00:00:00Z' });
    await sendLemon(user, 'subscription_expired', { status: 'expired' });
    // The refund names the order and the invoice names the subscription.
    await sendLemon(user, 'order_refunded', { status: 'refunded' });
    await sendLemon(user, 'subscription_payment_success', { status: 'paid' });
    expect(await readAccess(user)).toEqual(NO_ACCESS);
  });

  test('a new subscription after a refund gives access at once', async () => {
    const user = await seedUser();
    const first = polarSubscription(user, { planId: 'annual' });
    await first.active('2099-12-01T00:00:00Z');
    await first.refund();
    await polarSubscription(user).active('2099-01-01T00:00:00Z');
    expect(await readAccess(user)).toEqual(premium('active', '2099-01-01'));
  });

  test('the refund of the charge before a plan change leaves the period of the new plan', async () => {
    const user = await seedUser();
    const subscription = polarSubscription(user);
    await subscription.active('2099-12-01T00:00:00Z', { planId: 'annual', currentPeriodStart: '2026-12-01T10:00:00Z' });
    // The new period starts on the day of the change and ends earlier than the annual one would have.
    await subscription.active('2099-01-15T00:00:00Z', { planId: 'monthly', currentPeriodStart: '2026-12-15T10:00:00Z' });
    // An event of the first period that arrives late does not make it the current one again.
    await subscription.active('2099-12-01T00:00:00Z', { planId: 'annual', currentPeriodStart: '2026-12-01T10:00:00Z' });

    await subscription.refund({ createdAt: '2026-12-01T10:00:01Z' });
    expect(await readAccess(user)).toEqual(premium('active', '2099-01-15'));

    await subscription.refund({ createdAt: '2026-12-15T10:00:01Z' });
    expect(await readAccess(user)).toEqual(NO_ACCESS);
  });
});

// The records start with the first event after they were introduced. Until then an account has only its access and the
// metadata of its providers.
describe('accounts from before the purchase records', () => {
  const seedOlderAccount = (pro, providers) => seedUser({
    accessTier: 'premium',
    entitlements: { pro },
    billing: { providers },
  });
  const lemonMetadata = { lastEventId: 'test:ls_old', lastEventAt: '2026-11-20T00:00:00Z', startedAt: '2026-06-01T00:00:00Z' };
  const polarMetadata = { lastEventId: 'test:polar_old', lastEventAt: '2026-11-10T00:00:00Z', startedAt: '2026-11-10T00:00:00Z' };

  test('access counts as the purchase of the provider the account came to last', async () => {
    // Lemon Squeezy sent the last event, but Polar was bought later.
    const user = await seedOlderAccount(
      { status: 'active', validUntil: '2099-12-01T00:00:00Z' },
      { lemonsqueezy: lemonMetadata, polar: { ...polarMetadata, subscriptionId: 'polar_sub_old' } }
    );
    await sendLemon(user, 'subscription_expired', { status: 'expired' });
    expect(await readAccess(user)).toEqual(premium('active', '2099-12-01'));

    await polarSubscription(user, { id: 'polar_sub_old' }).revoke();
    expect(await readAccess(user)).toEqual(NO_ACCESS);
  });

  test('a refund ends the access of its own provider', async () => {
    const user = await seedOlderAccount({ status: 'active', validUntil: '2099-02-01T00:00:00Z' }, { lemonsqueezy: lemonMetadata });
    await sendLemon(user, 'order_refunded', { status: 'refunded' });
    expect(await readAccess(user)).toEqual(NO_ACCESS);
  });

  test('Lifetime is ended by its own refund only', async () => {
    const user = await seedOlderAccount({ status: 'lifetime', validUntil: null }, { polar: { ...polarMetadata, subscriptionId: 'polar_sub_old' } });
    await polarSubscription(user, { id: 'polar_sub_old' }).refund();
    expect(await readAccess(user)).toEqual(premium('lifetime'));

    await polarLifetimeOrder(user).refund();
    expect(await readAccess(user)).toEqual(NO_ACCESS);
  });

  test('a pending record without ids is not taken for a refunded purchase', async () => {
    const user = await seedUser();
    const annual = polarSubscription(user, { planId: 'annual' });
    await annual.active('2099-12-01T00:00:00Z');
    await annual.refund();
    await PendingEntitlement.create({
      provider: 'polar',
      eventId: 'test:polar_waiting',
      eventType: 'subscription.updated',
      userId: String(user._id),
      entitlement: { status: 'active', validUntil: '2099-01-01T00:00:00Z' },
    });

    const { applyPendingEntitlementsForUser } = require('../services/billing/pending-entitlements');
    await applyPendingEntitlementsForUser(PendingEntitlement, await User.findById(user._id));
    expect(await readAccess(user)).toEqual(premium('active', '2099-01-01'));
  });

  test('access that was changed by hand is what the next event starts from', async () => {
    const user = await seedUser();
    const monthly = polarSubscription(user);
    await monthly.active('2099-01-01T00:00:00Z');
    await User.updateOne({ _id: user._id }, { $set: { 'entitlements.pro': { status: 'lifetime', validUntil: null } } });

    await monthly.revoke();
    expect(await readAccess(user)).toEqual(premium('lifetime'));
  });
});

test('a purchase that waited for its account is matched by later events', async () => {
  const futureUserId = new mongoose.Types.ObjectId();
  const buyer = { _id: futureUserId, email: 'later@example.com' };
  const monthly = polarSubscription(buyer);
  const lifetime = polarLifetimeOrder(buyer);
  await monthly.active('2099-01-01T00:00:00Z');
  expect(await lifetime.pay()).toEqual({ ok: true, userFound: false });

  const { applyPendingEntitlementsForUser } = require('../services/billing/pending-entitlements');
  const user = await seedUser({ _id: futureUserId, email: buyer.email });
  await applyPendingEntitlementsForUser(PendingEntitlement, user);
  expect(await readAccess(user)).toEqual(premium('lifetime'));

  await monthly.refund();
  expect(await readAccess(user)).toEqual(premium('lifetime'));
  await lifetime.refund();
  expect(await readAccess(user)).toEqual(NO_ACCESS);
});

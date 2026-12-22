'use strict';

// Two upserts catch a duplicate-key error (11000) from their unique index:
// services/interview/abandon-limit.js and services/oauth-identities.js. A real
// race reaches that moment only by chance, so these tests force it with a server
// fail point: both upserts pass their query, wait just before the insert, then
// go on together, and the unique index rejects one of the two inserts.
// MongoDB 8.0 then retries the rejected upsert as an update on its own, because
// the filter is an equality match on exactly the unique index fields, so the
// catch blocks do not run today. The tests hold the outcome either way, and they
// send a real 11000 into the catch if a Mongoose or driver change ever stops the
// server from retrying.

const { MongoMemoryServer } = require('mongodb-memory-server');

jest.setTimeout(120000);

const DB_NAME = 'upsert_duplicate_key';
const FAIL_POINT = 'hangBeforeUpsertPerformsInsert';
const ENV_KEYS = ['MONGO_TARGET', 'MONGO_URL_TEST', 'EXPECTED_MONGO_DB_NAME_TEST'];
const ORIGINAL_ENV = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

let mongoServer;
let mongoose;
let connectToMongo;
let disconnectMongo;
let InterviewAbandonWindow;
let OAuthIdentity;
let User;
let claimAbandonSlot;
let claimOAuthIdentity;

function restoreEnvironment() {
  for (const key of ENV_KEYS) {
    if (ORIGINAL_ENV[key] === undefined) delete process.env[key];
    else process.env[key] = ORIGINAL_ENV[key];
  }
}

// Starts both calls, waits until each has stopped before its upsert insert, then
// lets them go on together.
async function runBothAtTheInsert(startCalls) {
  const admin = mongoose.connection.db.admin();
  const { count } = await admin.command({ configureFailPoint: FAIL_POINT, mode: 'alwaysOn' });
  let settled;
  try {
    settled = Promise.allSettled(startCalls());
    await admin.command({ waitForFailPoint: FAIL_POINT, timesEntered: count + 2, maxTimeMS: 10000 });
  } finally {
    await admin.command({ configureFailPoint: FAIL_POINT, mode: 'off' });
  }
  return settled;
}

beforeAll(async () => {
  process.env.MONGO_TARGET = 'test';
  process.env.EXPECTED_MONGO_DB_NAME_TEST = DB_NAME;

  // Fail points need the server's test commands.
  mongoServer = await MongoMemoryServer.create({
    instance: { args: ['--setParameter', 'enableTestCommands=1'] },
  });
  process.env.MONGO_URL_TEST = mongoServer.getUri(DB_NAME);

  mongoose = require('mongoose');
  ({ connectToMongo, disconnectMongo } = require('../config/mongo'));
  InterviewAbandonWindow = require('../models/InterviewAbandonWindow');
  OAuthIdentity = require('../models/OAuthIdentity');
  User = require('../models/User');
  ({ claimAbandonSlot } = require('../services/interview/abandon-limit'));
  ({ claimOAuthIdentity } = require('../services/oauth-identities'));

  await connectToMongo(process.env.MONGO_URL_TEST);
});

afterAll(async () => {
  if (disconnectMongo) await disconnectMongo();
  if (mongoServer) await mongoServer.stop();
  restoreEnvironment();
});

describe('upserts at the duplicate-key moment', () => {
  test('two abandon claims for one user both count when their window inserts collide', async () => {
    const userId = new mongoose.Types.ObjectId();
    const sessionIds = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()];
    const now = new Date();

    const results = await runBothAtTheInsert(() => sessionIds.map(
      (sessionId) => claimAbandonSlot(userId, sessionId, { limit: 3, now })
    ));

    const accepted = { accepted: true, replayed: false, retryAfter: null };
    expect(results).toEqual([
      { status: 'fulfilled', value: accepted },
      { status: 'fulfilled', value: accepted },
    ]);
    const windows = await InterviewAbandonWindow.find({ userId }).lean();
    expect(windows).toHaveLength(1);
    expect(windows[0].events.map((event) => String(event.sessionId)).sort())
      .toEqual(sessionIds.map(String).sort());
  });

  test('two accounts claiming one provider identity at once leave a single owner', async () => {
    const userIds = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()];
    const providerId = 'collision-provider-id';

    const results = await runBothAtTheInsert(() => userIds.map(
      (userId) => claimOAuthIdentity(OAuthIdentity, User, 'github', providerId, userId)
    ));

    const rejected = results.filter((result) => result.status === 'rejected');
    expect(rejected.map((result) => result.reason?.code)).toEqual(['OAUTH_PROVIDER_LINK_CONFLICT']);
    const fulfilled = results.filter((result) => result.status === 'fulfilled');
    expect(fulfilled).toHaveLength(1);
    const ownerId = String(fulfilled[0].value.userId);
    expect(userIds.map(String)).toContain(ownerId);
    const identities = await OAuthIdentity.find({ provider: 'github', providerId }).lean();
    expect(identities.map((identity) => String(identity.userId))).toEqual([ownerId]);
  });
});

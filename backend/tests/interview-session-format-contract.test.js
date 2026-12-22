'use strict';

// Pins the format contract that InterviewSession checks before validation: a
// coding session must carry its bank, coding registry, variant and MCQ timing,
// and a System Design session its registry, scenario and timing. The route and
// service suites only ever save complete sessions, so they would not notice the
// check rejecting nothing, or rejecting every save.

const { MongoMemoryServer } = require('mongodb-memory-server');

jest.setTimeout(120000);

const DB_NAME = 'interview_session_format_contract';
const CODING_MESSAGE = 'Coding interview snapshot is incomplete';
const SYSTEM_DESIGN_MESSAGE = 'System Design interview snapshot is incomplete';
const NOW = new Date();
const RETENTION_SECONDS = 365 * 24 * 60 * 60;

const ENV_KEYS = ['MONGO_TARGET', 'MONGO_URL_TEST', 'EXPECTED_MONGO_DB_NAME_TEST'];
const ORIGINAL_ENV = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

let mongoServer;
let connectToMongo;
let disconnectMongo;
let mongoose;
let InterviewSession;
let requestCount = 0;

function restoreEnvironment() {
  for (const key of ENV_KEYS) {
    if (ORIGINAL_ENV[key] === undefined) delete process.env[key];
    else process.env[key] = ORIGINAL_ENV[key];
  }
}

function addSeconds(date, seconds) {
  return new Date(date.getTime() + seconds * 1000);
}

function artifactIdentity(id) {
  return {
    id,
    version: '2026.12.01',
    contentHash: `sha256-${id}`,
    status: 'editorial-gold',
  };
}

function questionSnapshot(number) {
  return {
    id: `format-contract-q${number}`,
    revision: 1,
    contentHash: `sha256-format-contract-q${number}`,
    technology: 'javascript',
    level: 'mid',
    difficultyBand: 'core',
    format: 'conceptual',
    competency: 'closures',
    prompt: `Question ${number}`,
    estimatedSeconds: 60,
    options: [
      { id: 'a', label: 'Option A' },
      { id: 'b', label: 'Option B' },
      { id: 'c', label: 'Option C' },
    ],
  };
}

function answerKeyEntry(number) {
  return { id: `format-contract-q${number}`, revision: 1, correctOptionId: 'a' };
}

function sessionIdentity() {
  requestCount += 1;
  return {
    userId: new mongoose.Types.ObjectId(),
    protocolVersion: 2,
    createRequestId: `format-contract-request-${requestCount}`,
    createRequestHash: `format-contract-hash-${requestCount}`,
    active: true,
    level: 'mid',
    track: 'core-web',
    timingMode: 'standard',
    selectionSeed: 'format-contract-seed',
    entitlementSnapshot: {
      tier: 'premium',
      status: 'lifetime',
      validUntil: null,
      capturedAt: NOW,
    },
    expiresAt: addSeconds(NOW, RETENTION_SECONDS),
  };
}

// Mirrors the coding document that createSession builds.
function completeCodingSession() {
  const timingPolicy = {
    mcqSeconds: 600,
    mcqMaxIngressSeconds: 5,
    codingReadySeconds: 120,
    codingSeconds: 1800,
    capturedAt: NOW,
  };
  return {
    ...sessionIdentity(),
    format: 'coding',
    status: 'mcq_active',
    timingPolicy,
    bank: artifactIdentity('format-contract-bank'),
    codingRegistry: artifactIdentity('format-contract-coding-registry'),
    questions: [1, 2, 3, 4, 5].map(questionSnapshot),
    answerKey: [1, 2, 3, 4, 5].map(answerKeyEntry),
    mcqResponses: [],
    mcqStartedAt: NOW,
    mcqDeadlineAt: addSeconds(NOW, timingPolicy.mcqSeconds),
    codingVariant: {
      id: 'format-contract-variant',
      revision: 1,
      contentHash: 'sha256-format-contract-variant',
      track: 'core-web',
      level: 'mid',
      sourceQuestionId: 'format-contract-source',
      sourceContentVersion: '2026.12.01',
      title: 'Format contract variant',
      prompt: 'Build the component.',
      runner: 'js-tests',
      timeLimitSeconds: timingPolicy.codingSeconds,
    },
    codingPrivate: { checks: [] },
  };
}

// Mirrors the System Design document that createSession builds.
function completeSystemDesignSession() {
  const designSeconds = 2700;
  return {
    ...sessionIdentity(),
    format: 'system-design',
    status: 'system_design_active',
    timingPolicy: { systemDesignSeconds: designSeconds, capturedAt: NOW },
    systemDesignRegistry: artifactIdentity('format-contract-system-design-registry'),
    questions: [],
    answerKey: [],
    mcqResponses: [],
    systemDesignScenario: { id: 'format-contract-scenario', revision: 1, title: 'Design a feed' },
    systemDesignPresentationOrder: { requirementIds: [] },
    systemDesignPrivate: { rubric: [] },
    systemDesignRevealedClarificationIds: [],
    systemDesignStartedAt: NOW,
    systemDesignDeadlineAt: addSeconds(NOW, designSeconds),
    systemDesignOutcome: 'pending',
  };
}

function withTiming(fields, timing) {
  fields.timingPolicy = { ...fields.timingPolicy, ...timing };
}

async function expectSaved(fields) {
  const document = new InterviewSession(fields);
  await document.save();
  const stored = await InterviewSession.findById(document._id).lean();
  expect(stored).not.toBeNull();
  return stored;
}

async function expectFormatRejected(fields, message) {
  const error = await new InterviewSession(fields).save().then(() => null, (err) => err);
  expect(error).toBeInstanceOf(mongoose.Error.ValidationError);
  expect(Object.keys(error.errors)).toEqual(['format']);
  expect(error.errors.format.message).toBe(message);
  expect(await InterviewSession.countDocuments({ userId: fields.userId })).toBe(0);
}

beforeAll(async () => {
  process.env.MONGO_TARGET = 'test';
  process.env.EXPECTED_MONGO_DB_NAME_TEST = DB_NAME;

  mongoServer = await MongoMemoryServer.create();
  process.env.MONGO_URL_TEST = mongoServer.getUri(DB_NAME);

  mongoose = require('mongoose');
  ({ connectToMongo, disconnectMongo } = require('../config/mongo'));
  InterviewSession = require('../models/InterviewSession');

  await connectToMongo(process.env.MONGO_URL_TEST);
});

afterAll(async () => {
  if (disconnectMongo) await disconnectMongo();
  if (mongoServer) await mongoServer.stop();
  restoreEnvironment();
});

describe('InterviewSession format contract', () => {
  describe('coding sessions', () => {
    test('saves a complete protocol 2 session', async () => {
      const stored = await expectSaved(completeCodingSession());
      expect(stored.format).toBe('coding');
    });

    test('saves a protocol 1 session without the MCQ ingress window', async () => {
      const fields = completeCodingSession();
      fields.protocolVersion = 1;
      withTiming(fields, { mcqMaxIngressSeconds: null });

      const stored = await expectSaved(fields);
      expect(stored.protocolVersion).toBe(1);
    });

    test.each([
      ['bank has no id', (fields) => { fields.bank.id = null; }],
      ['bank has no version', (fields) => { fields.bank.version = null; }],
      ['bank has no content hash', (fields) => { fields.bank.contentHash = null; }],
      ['bank has no status', (fields) => { fields.bank.status = null; }],
      ['coding registry is missing', (fields) => { delete fields.codingRegistry; }],
      ['coding variant is missing', (fields) => { fields.codingVariant = null; }],
      ['MCQ start time is missing', (fields) => { fields.mcqStartedAt = null; }],
      ['MCQ deadline is missing', (fields) => { fields.mcqDeadlineAt = null; }],
      ['MCQ duration is missing', (fields) => withTiming(fields, { mcqSeconds: null })],
      ['protocol 2 MCQ ingress window is missing', (fields) => withTiming(fields, { mcqMaxIngressSeconds: null })],
      ['coding ready window is missing', (fields) => withTiming(fields, { codingReadySeconds: null })],
      ['coding duration is missing', (fields) => withTiming(fields, { codingSeconds: null })],
    ])('rejects a session whose %s', async (_label, makeIncomplete) => {
      const fields = completeCodingSession();
      makeIncomplete(fields);
      await expectFormatRejected(fields, CODING_MESSAGE);
    });
  });

  describe('System Design sessions', () => {
    test('saves a complete session that has no coding snapshot', async () => {
      const stored = await expectSaved(completeSystemDesignSession());
      expect(stored.format).toBe('system-design');
    });

    test.each([
      ['registry has no content hash', (fields) => { fields.systemDesignRegistry.contentHash = null; }],
      ['registry is missing', (fields) => { delete fields.systemDesignRegistry; }],
      ['scenario is missing', (fields) => { fields.systemDesignScenario = null; }],
      ['private scenario is missing', (fields) => { fields.systemDesignPrivate = null; }],
      ['start time is missing', (fields) => { fields.systemDesignStartedAt = null; }],
      ['deadline is missing', (fields) => { fields.systemDesignDeadlineAt = null; }],
      ['duration is missing', (fields) => withTiming(fields, { systemDesignSeconds: null })],
    ])('rejects a session whose %s', async (_label, makeIncomplete) => {
      const fields = completeSystemDesignSession();
      makeIncomplete(fields);
      await expectFormatRejected(fields, SYSTEM_DESIGN_MESSAGE);
    });
  });
});

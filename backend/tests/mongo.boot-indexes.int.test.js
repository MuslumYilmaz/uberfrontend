'use strict';

// Each new serverless instance builds the indexes of every loaded model when its
// first request opens the database connection (connectToMongo ->
// ensureLoadedModelIndexes). If that build fails, every request that needs the
// database answers 503. This suite boots the app against an empty database, then
// boots a fresh copy of it against the same database, as the next instance does.

const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

jest.setTimeout(120000);

const DB_NAME = 'mongo_boot_indexes';
const MODELS_DIR = path.join(__dirname, '..', 'models');
// A migration script owns these indexes (autoIndex: false), so a boot must not build them.
const MIGRATION_MANAGED_MODELS = new Set(['InterviewContentExposure']);
// What the boot builds besides _id_. Update it together with a schema index change.
const EXPECTED_BOOT_INDEXES = { total: 79, unique: 26, ttl: 9, partial: 1, sparse: 1 };

const ENV_KEYS = ['MONGO_TARGET', 'MONGO_URL_TEST', 'EXPECTED_MONGO_DB_NAME_TEST'];
const ORIGINAL_ENV = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

let mongoServer;
let disconnectCurrentBoot = null;
let firstBoot;
let firstInventory;

function restoreEnvironment() {
  for (const key of ENV_KEYS) {
    if (ORIGINAL_ENV[key] === undefined) delete process.env[key];
    else process.env[key] = ORIGINAL_ENV[key];
  }
}

// Loads the app from scratch, the way a new serverless instance does, and opens
// the connection that builds the indexes.
async function bootApp() {
  jest.resetModules();
  require('../app');
  const mongoose = require('mongoose');
  const { connectToMongo, disconnectMongo } = require('../config/mongo');
  disconnectCurrentBoot = disconnectMongo;
  await connectToMongo(process.env.MONGO_URL_TEST);
  return mongoose;
}

async function nonIdIndexes(mongoose, collectionName) {
  const { db } = mongoose.connection;
  const collections = await db.listCollections({ name: collectionName }).toArray();
  if (!collections.length) return [];
  const indexes = await db.collection(collectionName).listIndexes().toArray();
  return indexes.filter((index) => index.name !== '_id_');
}

function bootBuiltModels(mongoose) {
  return Object.values(mongoose.models).filter((model) => !MIGRATION_MANAGED_MODELS.has(model.modelName));
}

async function bootIndexInventory(mongoose) {
  const inventory = [];
  for (const model of bootBuiltModels(mongoose)) {
    const { collectionName } = model.collection;
    for (const index of await nonIdIndexes(mongoose, collectionName)) {
      inventory.push({ collection: collectionName, ...index });
    }
  }
  return inventory.sort((a, b) => `${a.collection}.${a.name}`.localeCompare(`${b.collection}.${b.name}`));
}

function countInventory(inventory) {
  return {
    total: inventory.length,
    unique: inventory.filter((index) => index.unique).length,
    ttl: inventory.filter((index) => index.expireAfterSeconds !== undefined).length,
    partial: inventory.filter((index) => index.partialFilterExpression).length,
    sparse: inventory.filter((index) => index.sparse).length,
  };
}

async function expectSchemasToMatchDatabase(mongoose) {
  for (const model of bootBuiltModels(mongoose)) {
    const diff = await model.diffIndexes();
    expect({ model: model.modelName, toDrop: diff.toDrop, toCreate: diff.toCreate })
      .toEqual({ model: model.modelName, toDrop: [], toCreate: [] });
  }
}

beforeAll(async () => {
  process.env.MONGO_TARGET = 'test';
  process.env.EXPECTED_MONGO_DB_NAME_TEST = DB_NAME;

  mongoServer = await MongoMemoryServer.create();
  process.env.MONGO_URL_TEST = mongoServer.getUri(DB_NAME);

  firstBoot = await bootApp();
  firstInventory = await bootIndexInventory(firstBoot);
});

afterAll(async () => {
  if (disconnectCurrentBoot) await disconnectCurrentBoot();
  if (mongoServer) await mongoServer.stop();
  restoreEnvironment();
});

describe('boot index build', () => {
  test('builds the indexes of every model on an empty database', async () => {
    const modelFiles = fs.readdirSync(MODELS_DIR)
      .filter((file) => file.endsWith('.js'))
      .map((file) => path.basename(file, '.js'))
      .sort();
    expect(Object.keys(firstBoot.models).sort()).toEqual(modelFiles);

    await expectSchemasToMatchDatabase(firstBoot);
    expect(countInventory(firstInventory)).toEqual(EXPECTED_BOOT_INDEXES);

    for (const modelName of MIGRATION_MANAGED_MODELS) {
      const { collectionName } = firstBoot.models[modelName].collection;
      expect(await nonIdIndexes(firstBoot, collectionName)).toEqual([]);
    }
  });

  test('boots again against the same database without changing an index', async () => {
    await disconnectCurrentBoot();

    const secondBoot = await bootApp();
    expect(secondBoot).not.toBe(firstBoot);

    await expectSchemasToMatchDatabase(secondBoot);
    expect(await bootIndexInventory(secondBoot)).toEqual(firstInventory);
  });
});

'use strict';

// Production runs the activity routes inside a MongoDB transaction (Atlas is a
// replica set). The single-node server in activity.complete.int.test.js cannot
// open one, so the routes fall back to plain writes there. This suite runs the
// transactional path on a one-node replica set.

const request = require('supertest');
const jwt = require('jsonwebtoken');
const { MongoMemoryReplSet } = require('mongodb-memory-server');

jest.setTimeout(120000);

const JWT_SECRET = 'test_jwt_secret_activity_transactions';
// A completion that hangs is withTransaction retrying an aborted transaction
// until the driver's 120 s limit. Fail fast instead.
const REQUEST_TIMEOUT_MS = 10000;

let app;
let User;
let ActivityCompletion;
let ActivityCompletionRequest;
let ActivityEvent;
let DailyChallengeCompletion;
let FirstCompletionCredit;
let UserAchievement;
let WeeklyGoalBonusCredit;
let WeeklyGoalState;
let XpCredit;
let WEEKLY_GOAL_BONUS_XP;
let connectToMongo;
let disconnectMongo;
let replSet;
let warnSpy;

function authHeader(userId) {
    const token = jwt.sign({ sub: userId.toString(), role: 'user' }, JWT_SECRET, { expiresIn: '1h' });
    return `Bearer ${token}`;
}

function post(path, user, body) {
    return request(app)
        .post(path)
        .set('Authorization', authHeader(user._id))
        .timeout(REQUEST_TIMEOUT_MS)
        .send(body);
}

function complete(user, body) {
    return post('/api/activity/complete', user, { tech: 'javascript', difficulty: 'easy', ...body });
}

function fallbackWarnings() {
    return warnSpy.mock.calls.filter((args) => String(args[0] || '').includes('Transactions are unavailable')).length;
}

beforeAll(async () => {
    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
    process.env.MONGO_URL_TEST = replSet.getUri();
    process.env.JWT_SECRET = JWT_SECRET;

    jest.resetModules();
    app = require('../index');
    ({ connectToMongo, disconnectMongo } = require('../config/mongo'));
    User = require('../models/User');
    ActivityCompletion = require('../models/ActivityCompletion');
    ActivityCompletionRequest = require('../models/ActivityCompletionRequest');
    ActivityEvent = require('../models/ActivityEvent');
    DailyChallengeCompletion = require('../models/DailyChallengeCompletion');
    FirstCompletionCredit = require('../models/FirstCompletionCredit');
    UserAchievement = require('../models/UserAchievement');
    WeeklyGoalBonusCredit = require('../models/WeeklyGoalBonusCredit');
    WeeklyGoalState = require('../models/WeeklyGoalState');
    XpCredit = require('../models/XpCredit');
    ({ WEEKLY_GOAL_BONUS_XP } = require('../services/gamification/constants'));

    await connectToMongo(process.env.MONGO_URL_TEST);
    warnSpy = jest.spyOn(console, 'warn');
});

afterAll(async () => {
    if (warnSpy) warnSpy.mockRestore();
    if (disconnectMongo) await disconnectMongo();
    if (replSet) await replSet.stop();
});

beforeEach(async () => {
    await Promise.all([
        User.deleteMany({}),
        ActivityCompletion.deleteMany({}),
        ActivityCompletionRequest.deleteMany({}),
        ActivityEvent.deleteMany({}),
        DailyChallengeCompletion.deleteMany({}),
        FirstCompletionCredit.deleteMany({}),
        UserAchievement.deleteMany({}),
        WeeklyGoalBonusCredit.deleteMany({}),
        WeeklyGoalState.deleteMany({}),
        XpCredit.deleteMany({}),
    ]);
});

describe('activity routes inside a transaction', () => {
    test('records a second completion of the same kind on the same day', async () => {
        const user = await User.create({
            email: 'tx-same-day@example.com',
            username: 'tx_same_day',
            passwordHash: 'hash',
        });

        const first = await complete(user, { kind: 'coding', itemId: 'tx-same-day-a' });
        const second = await complete(user, { kind: 'coding', itemId: 'tx-same-day-b' });

        expect(first.status).toBe(200);
        expect(second.status).toBe(200);
        expect(second.body?.logicalCompletionCreated).toBe(true);
        expect(second.body?.xpAwarded).toBe(10);

        const [events, xpCredits, firstCredits, reloaded] = await Promise.all([
            ActivityEvent.find({ userId: user._id }).lean(),
            XpCredit.countDocuments({ userId: String(user._id) }),
            FirstCompletionCredit.countDocuments({ userId: user._id }),
            User.findById(user._id).lean(),
        ]);
        expect(events).toHaveLength(2);
        // One legacy credit per UTC day and kind; two only if the run crossed midnight UTC.
        expect(xpCredits).toBe(new Set(events.map((event) => event.dayUTC)).size);
        expect(firstCredits).toBe(2);
        expect(reloaded?.stats?.completedTotal).toBe(2);
        expect(reloaded?.stats?.xpTotal).toBe(20);
        expect(reloaded?.solvedQuestionIds).toEqual(expect.arrayContaining(['tx-same-day-a', 'tx-same-day-b']));
        expect(fallbackWarnings()).toBe(0);
    });

    test('re-completes an item after a rollback', async () => {
        const user = await User.create({
            email: 'tx-recomplete@example.com',
            username: 'tx_recomplete',
            passwordHash: 'hash',
        });

        const completed = await complete(user, { kind: 'coding', itemId: 'tx-recomplete' });
        expect(completed.status).toBe(200);

        const rollback = await post('/api/activity/uncomplete', user, {
            kind: 'coding',
            tech: 'javascript',
            itemId: 'tx-recomplete',
        });
        expect(rollback.status).toBe(200);
        expect(rollback.body?.rollbackApplied).toBe(true);

        const again = await complete(user, { kind: 'coding', itemId: 'tx-recomplete' });
        expect(again.status).toBe(200);
        expect(again.body?.logicalCompletionCreated).toBe(true);
        expect(again.body?.xpAwarded).toBe(10);

        const [firstCredits, completion, reloaded] = await Promise.all([
            FirstCompletionCredit.countDocuments({ userId: user._id }),
            ActivityCompletion.findOne({ userId: user._id, kind: 'coding', itemId: 'tx-recomplete' }).lean(),
            User.findById(user._id).lean(),
        ]);
        expect(firstCredits).toBe(1);
        expect(completion?.active).toBe(true);
        expect(reloaded?.stats?.xpTotal).toBe(10);
        expect(reloaded?.stats?.completedTotal).toBe(1);
        expect(fallbackWarnings()).toBe(0);
    });

    test('keeps recording completions after the weekly goal bonus was granted', async () => {
        const user = await User.create({
            email: 'tx-weekly@example.com',
            username: 'tx_weekly',
            passwordHash: 'hash',
            prefs: { gamification: { weeklyGoalEnabled: true, weeklyGoalTarget: 3 } },
        });
        const now = new Date();
        await ActivityCompletion.create(['tx-weekly-seed-1', 'tx-weekly-seed-2'].map((itemId) => ({
            userId: user._id,
            kind: 'coding',
            tech: 'javascript',
            itemId,
            source: 'tech',
            durationMin: 3,
            difficultySnapshot: 'easy',
            xpAwarded: 10,
            completedAt: now,
            dayUTC: now.toISOString().slice(0, 10),
            active: true,
            lastAttemptAt: now,
        })));

        const reaching = await complete(user, { kind: 'coding', itemId: 'tx-weekly-third' });
        expect(reaching.status).toBe(200);
        expect(reaching.body?.weeklyGoal?.reached).toBe(true);
        expect(reaching.body?.xpAwarded).toBe(10 + WEEKLY_GOAL_BONUS_XP);

        // Another kind, so the legacy daily credit cannot collide: only the bonus credit can.
        const after = await complete(user, { kind: 'trivia', itemId: 'tx-weekly-fourth' });
        expect(after.status).toBe(200);
        expect(after.body?.weeklyGoal?.reached).toBe(true);
        expect(after.body?.weeklyGoal?.bonusGranted).toBe(true);
        expect(after.body?.xpAwarded).toBe(5);

        const [bonusCredits, reloaded] = await Promise.all([
            WeeklyGoalBonusCredit.countDocuments({ userId: user._id }),
            User.findById(user._id).lean(),
        ]);
        expect(bonusCredits).toBe(1);
        expect(reloaded?.stats?.xpTotal).toBe(10 + WEEKLY_GOAL_BONUS_XP + 5);
        expect(fallbackWarnings()).toBe(0);
    });
});

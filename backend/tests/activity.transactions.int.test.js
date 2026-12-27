'use strict';

// Production runs the activity routes inside a MongoDB transaction (Atlas is a
// replica set). The single-node server in activity.complete.int.test.js cannot
// open one, so the routes fall back to plain writes there. This suite runs the
// transactional path on a one-node replica set.

const http = require('http');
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
let DailyChallengeAssignment;
let DailyChallengeCompletion;
let FirstCompletionCredit;
let UserAchievement;
let WeeklyGoalBonusCredit;
let WeeklyGoalState;
let XpCredit;
let WEEKLY_GOAL_BONUS_XP;
let dayKeyInTimezone;
let connectToMongo;
let disconnectMongo;
let replSet;
let server;
let warnSpy;

function authHeader(userId) {
    const token = jwt.sign({ sub: userId.toString(), role: 'user' }, JWT_SECRET, { expiresIn: '1h' });
    return `Bearer ${token}`;
}

function post(path, user, body) {
    return request(server)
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

function createWeeklyGoalUser(name) {
    return User.create({
        email: `${name}@example.com`,
        username: name.replace(/-/g, '_'),
        passwordHash: 'hash',
        prefs: { gamification: { weeklyGoalEnabled: true, weeklyGoalTarget: 3 } },
    });
}

// The weekly goal target cannot go below 3, so a test that needs the goal reached
// on its next completion seeds completions of the current week first.
async function seedWeekCompletions(user, itemIds) {
    const now = new Date();
    await ActivityCompletion.create(itemIds.map((itemId) => ({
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
    DailyChallengeAssignment = require('../models/DailyChallengeAssignment');
    DailyChallengeCompletion = require('../models/DailyChallengeCompletion');
    FirstCompletionCredit = require('../models/FirstCompletionCredit');
    UserAchievement = require('../models/UserAchievement');
    WeeklyGoalBonusCredit = require('../models/WeeklyGoalBonusCredit');
    WeeklyGoalState = require('../models/WeeklyGoalState');
    XpCredit = require('../models/XpCredit');
    ({ WEEKLY_GOAL_BONUS_XP } = require('../services/gamification/constants'));
    ({ dayKeyInTimezone } = require('../services/gamification/timezone'));

    await connectToMongo(process.env.MONGO_URL_TEST);
    // One server for the whole file rather than one per request (the supertest
    // default), so the burst test does not open five listeners at once.
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    warnSpy = jest.spyOn(console, 'warn');
});

afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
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
        DailyChallengeAssignment.deleteMany({}),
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
        const user = await createWeeklyGoalUser('tx-weekly');
        await seedWeekCompletions(user, ['tx-weekly-seed-1', 'tx-weekly-seed-2']);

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

    test('writes every record of a first completion together', async () => {
        const user = await createWeeklyGoalUser('tx-full');
        await seedWeekCompletions(user, ['tx-full-seed-1', 'tx-full-seed-2']);

        const res = await complete(user, { kind: 'coding', itemId: 'tx-full' });

        expect(res.body).toMatchObject({
            logicalCompletionCreated: true,
            xpAwarded: 10 + WEEKLY_GOAL_BONUS_XP,
            weeklyGoal: { reached: true, bonusGranted: true },
        });
        expect(res.status).toBe(200);

        const itemFilter = { userId: user._id, kind: 'coding', itemId: 'tx-full' };
        const [completion, firstCredits, xpCredits, events, weeklyStates, bonusCredits, achievements, reloaded] = await Promise.all([
            ActivityCompletion.findOne(itemFilter).lean(),
            FirstCompletionCredit.countDocuments(itemFilter),
            XpCredit.countDocuments({ userId: String(user._id), kind: 'coding' }),
            ActivityEvent.find({ userId: user._id }).lean(),
            WeeklyGoalState.countDocuments({ userId: user._id }),
            WeeklyGoalBonusCredit.find({ userId: user._id }).lean(),
            UserAchievement.find({ userId: user._id }).lean(),
            User.findById(user._id).lean(),
        ]);
        expect(completion).toMatchObject({ active: true, xpAwarded: 10 });
        expect(firstCredits).toBe(1);
        expect(xpCredits).toBe(1);
        expect(events).toHaveLength(1);
        expect(events[0]).toMatchObject({ itemId: 'tx-full', xp: 10 });
        expect(weeklyStates).toBe(1);
        expect(bonusCredits.map((credit) => credit.xp)).toEqual([WEEKLY_GOAL_BONUS_XP]);
        const achievementIds = achievements.map((record) => record.achievementId).sort();
        expect(achievementIds).toContain('weekly-finisher');
        expect(achievementIds).toEqual(res.body.achievementAwards.map((award) => award.id).sort());
        expect(reloaded?.stats).toMatchObject({
            xpTotal: 10 + WEEKLY_GOAL_BONUS_XP,
            completedTotal: 1,
            perTech: { javascript: { xp: 10, completed: 1 } },
            streak: { current: 1, longest: 1, lastActiveUTCDate: dayKeyInTimezone(events[0].completedAt) },
        });
        expect(reloaded?.solvedQuestionIds).toEqual(['tx-full']);
        expect(fallbackWarnings()).toBe(0);
    });

    test('leaves no record behind when a completion fails before it commits', async () => {
        const user = await createWeeklyGoalUser('tx-abort');
        await seedWeekCompletions(user, ['tx-abort-seed-1', 'tx-abort-seed-2']);

        // The achievement award is the last write of the transaction. Make it fail.
        const awardSpy = jest.spyOn(UserAchievement, 'updateOne')
            .mockImplementation(() => Promise.reject(new Error('injected achievement write failure')));
        let failed;
        let awardAttempts;
        try {
            failed = await complete(user, { kind: 'coding', itemId: 'tx-abort' });
            awardAttempts = awardSpy.mock.calls.length;
        } finally {
            awardSpy.mockRestore();
        }

        expect(failed.body).toEqual({ error: 'injected achievement write failure' });
        expect(failed.status).toBe(500);
        expect(awardAttempts).toBe(1);
        const written = {
            completions: await ActivityCompletion.countDocuments({ userId: user._id, itemId: 'tx-abort' }),
            firstCredits: await FirstCompletionCredit.countDocuments({ userId: user._id }),
            xpCredits: await XpCredit.countDocuments({ userId: String(user._id) }),
            events: await ActivityEvent.countDocuments({ userId: user._id }),
            weeklyStates: await WeeklyGoalState.countDocuments({ userId: user._id }),
            bonusCredits: await WeeklyGoalBonusCredit.countDocuments({ userId: user._id }),
            achievements: await UserAchievement.countDocuments({ userId: user._id }),
        };
        expect(written).toEqual({
            completions: 0,
            firstCredits: 0,
            xpCredits: 0,
            events: 0,
            weeklyStates: 0,
            bonusCredits: 0,
            achievements: 0,
        });
        const untouched = await User.findById(user._id).lean();
        expect(untouched?.stats?.xpTotal || 0).toBe(0);
        expect(untouched?.stats?.completedTotal || 0).toBe(0);
        expect(untouched?.solvedQuestionIds || []).toEqual([]);
        expect(fallbackWarnings()).toBe(0);

        // Without the failure the same completion goes through and writes each record once.
        const retried = await complete(user, { kind: 'coding', itemId: 'tx-abort' });
        expect(retried.body).toMatchObject({ logicalCompletionCreated: true, xpAwarded: 10 + WEEKLY_GOAL_BONUS_XP });
        expect(retried.status).toBe(200);
        const [events, bonusCredits, reloaded] = await Promise.all([
            ActivityEvent.countDocuments({ userId: user._id }),
            WeeklyGoalBonusCredit.countDocuments({ userId: user._id }),
            User.findById(user._id).lean(),
        ]);
        expect(events).toBe(1);
        expect(bonusCredits).toBe(1);
        expect(reloaded?.stats?.xpTotal).toBe(10 + WEEKLY_GOAL_BONUS_XP);
        expect(fallbackWarnings()).toBe(0);
    });

    test('rolls back a completion with its weekly bonus and daily challenge, keeping its history', async () => {
        const user = await createWeeklyGoalUser('tx-undo');
        await seedWeekCompletions(user, ['tx-undo-seed-1', 'tx-undo-seed-2']);
        const dayKey = dayKeyInTimezone(new Date());
        // Make the item this user's daily challenge for today.
        await DailyChallengeAssignment.create({
            userId: user._id,
            dayKey,
            questionId: 'tx-undo',
            title: 'Rollback daily challenge',
            kind: 'coding',
            tech: 'javascript',
            difficulty: 'easy',
            route: '/javascript/coding/tx-undo',
        });

        const completed = await complete(user, { kind: 'coding', itemId: 'tx-undo' });
        expect(completed.body).toMatchObject({ xpAwarded: 10 + WEEKLY_GOAL_BONUS_XP });
        expect(completed.status).toBe(200);
        // The solve completed the day with it.
        expect(completed.body.dailyChallenge).toMatchObject({ completed: true, dayKey });
        expect(await DailyChallengeCompletion.countDocuments({ userId: user._id, dayKey, questionId: 'tx-undo' })).toBe(1);

        const rollback = await post('/api/activity/uncomplete', user, {
            kind: 'coding',
            tech: 'javascript',
            itemId: 'tx-undo',
        });

        expect(rollback.body).toMatchObject({
            rollbackApplied: true,
            xpRemoved: 10 + WEEKLY_GOAL_BONUS_XP,
            weeklyGoal: { reached: false, bonusRevoked: true },
            dailyChallenge: { revoked: true },
        });
        expect(rollback.status).toBe(200);

        const [completion, bonusCredits, dailyCompletions, events, firstCredits, xpCredits, reloaded] = await Promise.all([
            ActivityCompletion.findOne({ userId: user._id, kind: 'coding', itemId: 'tx-undo' }).lean(),
            WeeklyGoalBonusCredit.countDocuments({ userId: user._id }),
            DailyChallengeCompletion.countDocuments({ userId: user._id }),
            ActivityEvent.countDocuments({ userId: user._id }),
            FirstCompletionCredit.countDocuments({ userId: user._id }),
            XpCredit.countDocuments({ userId: String(user._id) }),
            User.findById(user._id).lean(),
        ]);
        expect(completion?.active).toBe(false);
        expect(bonusCredits).toBe(0);
        expect(dailyCompletions).toBe(0);
        expect(reloaded?.stats).toMatchObject({
            xpTotal: 0,
            completedTotal: 0,
            perTech: { javascript: { xp: 0, completed: 0 } },
        });
        expect(reloaded?.solvedQuestionIds).toEqual([]);
        // History stays: the event, both credits and the streak.
        expect(events).toBe(1);
        expect(firstCredits).toBe(1);
        expect(xpCredits).toBe(1);
        expect(reloaded?.stats?.streak).toMatchObject({ current: 1, longest: 1 });
        expect(fallbackWarnings()).toBe(0);
    });

    test('records one completion when the same item arrives several times at once', async () => {
        const user = await User.create({
            email: 'tx-burst@example.com',
            username: 'tx_burst',
            passwordHash: 'hash',
        });

        const responses = await Promise.all(
            Array.from({ length: 5 }, () => complete(user, { kind: 'coding', itemId: 'tx-burst' }))
        );

        // Booleans sort as strings, so the single first completion lands last.
        expect(responses.map((res) => res.body?.logicalCompletionCreated).sort()).toEqual([false, false, false, false, true]);
        expect(responses.map((res) => res.status)).toEqual([200, 200, 200, 200, 200]);
        expect(responses.reduce((sum, res) => sum + Number(res.body?.xpAwarded || 0), 0)).toBe(10);

        const itemFilter = { userId: user._id, kind: 'coding', itemId: 'tx-burst' };
        const [completions, firstCredits, xpCredits, events, reloaded] = await Promise.all([
            ActivityCompletion.countDocuments(itemFilter),
            FirstCompletionCredit.countDocuments(itemFilter),
            XpCredit.countDocuments({ userId: String(user._id) }),
            ActivityEvent.countDocuments({ userId: user._id }),
            User.findById(user._id).lean(),
        ]);
        expect({ completions, firstCredits, xpCredits, events }).toEqual({
            completions: 1,
            firstCredits: 1,
            xpCredits: 1,
            events: 1,
        });
        expect(reloaded?.stats?.xpTotal).toBe(10);
        expect(reloaded?.stats?.completedTotal).toBe(1);
        expect(reloaded?.solvedQuestionIds).toEqual(['tx-burst']);
        expect(fallbackWarnings()).toBe(0);
    });
});

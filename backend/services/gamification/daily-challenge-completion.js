const User = require('../../models/User');
const DailyChallengeAssignment = require('../../models/DailyChallengeAssignment');
const DailyChallengeCompletion = require('../../models/DailyChallengeCompletion');
const { applyChallengeStreak } = require('./engine');
const { dayKeyInTimezone } = require('./timezone');

/**
 * Solving the item of the day completes the day. Returns null when the item is not the one this user got today, or
 * when the day is complete already.
 */
async function completeDailyChallengeOnSolve({ userId, kind, itemId, now = new Date() }) {
  const dayKey = dayKeyInTimezone(now);
  const assigned = await DailyChallengeAssignment.exists({ userId, dayKey, kind, questionId: itemId });
  if (!assigned) return null;

  let first = true;
  try {
    await DailyChallengeCompletion.create({ userId, dayKey, questionId: itemId, completedAt: now });
  } catch (error) {
    if (error?.code !== 11000) throw error;
    first = false;
  }

  const user = await User.findById(userId).select('stats.challengeStreak').lean();
  const { next, changed, incremented, broken } = applyChallengeStreak(user?.stats?.challengeStreak, dayKey);
  // A day that is stored without its streak lost the write below: the next solve makes up for it.
  if (!first && !changed) return null;
  await User.updateOne({ _id: userId }, { $set: { 'stats.challengeStreak': next } });
  return { completed: true, dayKey, streak: next, streakIncremented: incremented, streakBroken: broken };
}

module.exports = { completeDailyChallengeOnSolve };

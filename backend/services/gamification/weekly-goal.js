const WeeklyGoalBonusCredit = require('../../models/WeeklyGoalBonusCredit');
const { WEEKLY_GOAL_BONUS_XP, APP_TIMEZONE } = require('./constants');
const { countWeeklySolvedUnique } = require('./dashboard');
const { ensureCurrentWeeklyGoalState } = require('./weekly-goal-state');

async function awardWeeklyGoalBonusIfEligible(user, { timeZone = APP_TIMEZONE, session = null } = {}) {
  const { settings, weekBounds } = await ensureCurrentWeeklyGoalState(user, { timeZone, session });
  const weeklyCompleted = await countWeeklySolvedUnique(user._id, weekBounds, { timeZone, session });
  const reached = settings.enabled && weeklyCompleted >= settings.target;

  let awarded = false;
  let bonusXp = 0;

  if (reached) {
    try {
      // An upsert, not create(): every completion after the goal hits the existing
      // credit, and inside a transaction a duplicate-key error aborts it even when
      // caught, so withTransaction would retry the completion until it times out.
      const options = { upsert: true, setDefaultsOnInsert: true };
      if (session) options.session = session;
      const result = await WeeklyGoalBonusCredit.updateOne(
        { userId: user._id, weekKey: weekBounds.weekKey },
        { $setOnInsert: { xp: WEEKLY_GOAL_BONUS_XP } },
        options
      );
      if (Number(result?.upsertedCount || 0) > 0 || result?.upsertedId) {
        user.stats = user.stats || {};
        user.stats.xpTotal = Number(user.stats.xpTotal || 0) + WEEKLY_GOAL_BONUS_XP;
        awarded = true;
        bonusXp = WEEKLY_GOAL_BONUS_XP;
      }
    } catch (error) {
      if (!(error && error.code === 11000)) throw error;
    }
  }

  const bonusAlreadyGrantedQuery = WeeklyGoalBonusCredit.exists({
    userId: user._id,
    weekKey: weekBounds.weekKey,
  });
  if (session) bonusAlreadyGrantedQuery.session(session);
  const bonusAlreadyGranted = await bonusAlreadyGrantedQuery;

  return {
    settings,
    weekBounds,
    weeklyCompleted,
    reached,
    awarded,
    bonusXp,
    bonusAlreadyGranted: Boolean(bonusAlreadyGranted),
  };
}

module.exports = {
  awardWeeklyGoalBonusIfEligible,
};

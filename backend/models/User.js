const mongoose = require('mongoose');

const PerTechSchema = new mongoose.Schema(
  {
    xp: { type: Number, default: 0 },
    completed: { type: Number, default: 0 },
  },
  { _id: false }
);

const EntitlementSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['none', 'active', 'lifetime', 'cancelled', 'expired', 'refunded', 'chargeback'],
      default: 'none',
    },
    validUntil: { type: Date, default: null },
  },
  { _id: false }
);

// One Premium purchase and what it gives now. entitlements.pro is the best of them (services/billing/pro-purchases.js).
const ProPurchaseSchema = new mongoose.Schema(
  {
    provider: String,
    subscriptionId: String,
    orderId: String,
    lifetime: Boolean,
    status: {
      type: String,
      enum: ['none', 'active', 'lifetime', 'cancelled'],
      default: 'none',
    },
    validUntil: { type: Date, default: null },
    // The paid period the provider reported last. validUntil can lie after it, because the later date wins.
    periodStart: Date,
    periodEnd: Date,
    // A refunded purchase gives nothing until a later period is paid.
    refundedAt: Date,
  },
  { _id: false }
);

const GumroadProviderSchema = new mongoose.Schema(
  {
    saleId: String,
    purchaserEmail: String,
    lastEventId: String,
    lastEventAt: Date,
    lastEventReceivedAt: Date,
    lastEventOrderKey: String,
  },
  { _id: false }
);

const LemonSqueezyProviderSchema = new mongoose.Schema(
  {
    customerId: String,
    subscriptionId: String,
    startedAt: Date,
    manageUrl: String,
    purchaserEmail: String,
    lastEventId: String,
    lastEventAt: Date,
    lastEventReceivedAt: Date,
    lastEventOrderKey: String,
  },
  { _id: false }
);

const PolarProviderSchema = new mongoose.Schema(
  {
    customerId: String,
    subscriptionId: String,
    startedAt: Date,
    purchaserEmail: String,
    lastEventId: String,
    lastEventAt: Date,
    lastEventReceivedAt: Date,
    lastEventOrderKey: String,
  },
  { _id: false }
);

const StripeProviderSchema = new mongoose.Schema(
  {
    customerId: String,
    subscriptionId: String,
    lastEventId: String,
    lastEventAt: Date,
    lastEventReceivedAt: Date,
    lastEventOrderKey: String,
  },
  { _id: false }
);

// Answers from the company form, not a task list: the plan is rebuilt from these and the current content.
const CompanyPlanSchema = new mongoose.Schema(
  {
    companies: {
      type: [new mongoose.Schema({ slug: String, list: String }, { _id: false })],
      default: undefined,
    },
    level: { type: String, enum: ['junior', 'mid', 'senior', 'staff'] },
    when: { type: String, enum: ['tomorrow', 'this-week', 'next-week', 'few-weeks', 'later'] },
    // The framework the person chose for the tasks, when it differs from the one the company's reports name.
    framework: { type: String, enum: ['react', 'angular', 'vue'] },
    // "Next week" is turned into a date from this.
    createdAt: Date,
    // Keys of the form <company>/<list>/<round>.
    passedRounds: { type: [String], default: [] },
    // Tasks marked by hand, such as a guide. Separate from solvedQuestionIds, so no XP or dashboard count moves.
    markedDone: { type: [String], default: [] },
  },
  { _id: false }
);

// The one reported question a free account opened on a company guide, for good: its row and the Premium practice task
// behind it (practiceId) read as open. One per account across all guides; it is never moved.
const FreeUnlockSchema = new mongoose.Schema(
  {
    company: String,
    questionId: String,
    practiceId: { type: String, default: null },
    unlockedAt: Date,
  },
  { _id: false }
);

const UserSchema =new mongoose.Schema(
  {
    // identity
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    emailVerifiedAt: { type: Date, default: null },
    pendingEmail: { type: String, lowercase: true, trim: true, default: null },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    accessTier: { type: String, enum: ['free', 'premium'], default: 'free' },

    // profile
    bio: { type: String, maxlength: 280 },
    avatarUrl: { type: String },

    // preferences
    prefs: {
      tz: { type: String, default: 'Europe/Istanbul' },
      theme: { type: String, enum: ['dark', 'light', 'system'], default: 'dark' },
      defaultTech: { type: String, enum: ['javascript', 'angular'], default: 'javascript' },
      keyboard: { type: String, enum: ['default', 'vim'], default: 'default' },
      marketingEmails: { type: Boolean, default: false },
      gamification: {
        weeklyGoalEnabled: { type: Boolean, default: true },
        weeklyGoalTarget: { type: Number, default: 10 },
        showStreakWidget: { type: Boolean, default: true },
        dailyChallengeTech: {
          type: String,
          enum: ['auto', 'javascript', 'react', 'angular', 'vue', 'html', 'css'],
          default: 'auto',
        },
      },
      prepGoal: {
        tech: {
          type: String,
          enum: ['javascript', 'react', 'angular', 'vue', 'html', 'css'],
          default: 'javascript',
        },
        level: {
          type: String,
          enum: ['foundation', 'intermediate', 'senior'],
          default: 'intermediate',
        },
      },
    },

    // aggregates for fast UI
    stats: {
      xpTotal: { type: Number, default: 0 },
      completedTotal: { type: Number, default: 0 },
      perTech: { type: Map, of: PerTechSchema, default: () => ({}) },
      streak: {
        current: { type: Number, default: 0 },
        longest: { type: Number, default: 0 },
        lastActiveUTCDate: { type: String, default: null }, // app-local day key ('YYYY-MM-DD')
      },
      challengeStreak: {
        current: { type: Number, default: 0 },
        longest: { type: Number, default: 0 },
        lastCompletedLocalDate: { type: String, default: null }, // 'YYYY-MM-DD' in Europe/Istanbul
      },
    },

    // social providers (future)
    providers: [
      {
        provider: { type: String, enum: ['github', 'google'] },
        providerId: String,
        linkedAt: { type: Date, default: Date.now },
      },
    ],

    // billing (future / Stripe-ready)
    billing: {
      stripeCustomerId: String,
      // Support-set approval for student pricing when the school address does
      // not match the domain rule (services/billing/student-eligibility.js).
      studentApprovedAt: Date,
      pro: {
        status: { type: String, enum: ['none', 'lifetime', 'active', 'canceled'], default: 'none' },
        planId: String,
        subscriptionId: String,
        renewsAt: Date,
        canceledAt: Date,
      },
      projects: {
        status: { type: String, enum: ['none', 'active', 'canceled'], default: 'none' },
        planId: String,
        subscriptionId: String,
        renewsAt: Date,
        canceledAt: Date,
      },
      providers: {
        gumroad: { type: GumroadProviderSchema, default: () => ({}) },
        lemonsqueezy: { type: LemonSqueezyProviderSchema, default: () => ({}) },
        stripe: { type: StripeProviderSchema, default: () => ({}) },
        polar: { type: PolarProviderSchema, default: () => ({}) },
      },
      proPurchases: { type: [ProPurchaseSchema], default: undefined },
    },

    // entitlements (provider-agnostic)
    entitlements: {
      pro: { type: EntitlementSchema, default: () => ({}) },
      projects: { type: EntitlementSchema, default: () => ({}) },
    },

    coupons: [
      {
        code: String,
        scope: { type: String, enum: ['pro', 'projects'] },
        appliedAt: { type: Date, default: Date.now },
      },
    ],

    // progress
    solvedQuestionIds: { type: [String], default: [] },
    companyPlan: { type: CompanyPlanSchema, default: null },
    freeUnlock: { type: FreeUnlockSchema, default: null },

    // security / housekeeping
    passwordUpdatedAt: Date,
    authInvalidatedAt: Date,
    lastLoginAt: Date,
  },
  { timestamps: true }
);

UserSchema.index(
  { 'providers.provider': 1, 'providers.providerId': 1 },
  { name: 'idx_user_provider_identity' }
);

module.exports = mongoose.model('User', UserSchema);

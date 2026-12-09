const mongoose = require('mongoose');

const AuthSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    secretHash: {
      type: String,
      required: true,
    },
    passwordVersion: {
      type: Number,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
      index: true,
    },
    revokedReason: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
      maxlength: 1024,
    },
    ip: {
      type: String,
      default: '',
      maxlength: 128,
    },
    // The secret the session held before its last rotation. It is still accepted for a short
    // grace window, so tabs that refresh at the same time do not look like a stolen token.
    previousSecretHash: {
      type: String,
      default: null,
    },
    rotatedAt: {
      type: Date,
      default: null,
    },
    graceRefreshCount: {
      type: Number,
      default: 0,
    },
    lastGraceRefreshAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuthSession', AuthSessionSchema);

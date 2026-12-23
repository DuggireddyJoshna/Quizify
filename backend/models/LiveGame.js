const mongoose = require('mongoose');

const liveAnswerSchema = new mongoose.Schema(
  {
    questionIndex: {
      type: Number,
      required: true,
    },
    selectedOptionIndex: {
      type: Number,
      required: true,
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
    pointsAwarded: {
      type: Number,
      default: 0,
    },
    responseTimeMs: {
      type: Number,
      default: 0,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const participantSchema = new mongoose.Schema(
  {
    participantKey: {
      type: String,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: [40, 'Display name cannot exceed 40 characters'],
    },
    isGuest: {
      type: Boolean,
      default: false,
    },
    score: {
      type: Number,
      default: 0,
    },
    correctCount: {
      type: Number,
      default: 0,
    },
    streak: {
      type: Number,
      default: 0,
    },
    connected: {
      type: Boolean,
      default: true,
    },
    socketId: {
      type: String,
      default: '',
    },
    attemptsUsed: {
      type: Number,
      default: 1,
    },
    answers: {
      type: [liveAnswerSchema],
      default: [],
    },
  },
  { _id: false }
);

const leaderboardEntrySchema = new mongoose.Schema(
  {
    participantKey: String,
    displayName: String,
    isGuest: Boolean,
    score: Number,
    correctCount: Number,
    rank: Number,
  },
  { _id: false }
);

const liveGameSchema = new mongoose.Schema(
  {
    pin: {
      type: String,
      required: true,
      unique: true,
      match: [/^\d{6}$/, 'Game PIN must be a 6-digit number'],
      index: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
      index: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['waiting', 'question', 'reveal', 'completed'],
      default: 'waiting',
      index: true,
    },
    attemptLimit: {
      type: Number,
      enum: [0, 1, 2],
      default: 1, // 0 = unlimited, 1 = 1 attempt, 2 = 2 attempts
    },
    questionDuration: {
      type: Number,
      min: 5,
      max: 120,
      default: 20,
    },
    currentQuestionIndex: {
      type: Number,
      default: -1,
    },
    questionStartedAt: {
      type: Date,
      default: null,
    },
    questionEndsAt: {
      type: Date,
      default: null,
    },
    participants: {
      type: [participantSchema],
      default: [],
    },
    leaderboard: {
      type: [leaderboardEntrySchema],
      default: [],
    },
    startedAt: {
      type: Date,
      default: null,
    },
    endedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

liveGameSchema.methods.computeLeaderboard = function () {
  const sorted = [...this.participants].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.correctCount - a.correctCount;
  });

  this.leaderboard = sorted.map((p, idx) => ({
    participantKey: p.participantKey,
    displayName: p.displayName,
    isGuest: p.isGuest,
    score: p.score,
    correctCount: p.correctCount,
    rank: idx + 1,
  }));

  return this.leaderboard;
};

module.exports = mongoose.model('LiveGame', liveGameSchema);

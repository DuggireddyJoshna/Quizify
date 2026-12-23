const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    options: {
      type: [String],
      required: [true, 'Options are required'],
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length === 4 && arr.every((o) => String(o).trim().length > 0);
        },
        message: 'Each question must have exactly 4 non-empty options',
      },
    },
    correctOptionIndex: {
      type: Number,
      required: [true, 'Correct option index is required'],
      min: [0, 'Correct option index must be between 0 and 3'],
      max: [3, 'Correct option index must be between 0 and 3'],
    },
    explanation: {
      type: String,
      trim: true,
      default: '',
    },
    marks: {
      type: Number,
      required: [true, 'Question marks are required'],
      min: [1, 'Marks must be at least 1'],
      default: 1,
    },
    timeLimit: {
      type: Number,
      min: [5, 'Question time limit must be at least 5 seconds'],
      max: [180, 'Question time limit cannot exceed 180 seconds'],
      default: 20,
    },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Quiz description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
      index: true,
    },
    duration: {
      type: Number,
      required: [true, 'Quiz duration (in minutes) is required'],
      min: [1, 'Duration must be at least 1 minute'],
      max: [240, 'Duration cannot exceed 240 minutes'],
    },
    totalMarks: {
      type: Number,
      default: 0,
      min: [0, 'Total marks cannot be negative'],
    },
    attemptLimit: {
      type: Number,
      enum: [0, 1, 2],
      default: 0, // 0 = unlimited, 1 = one attempt, 2 = two attempts
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    questions: {
      type: [questionSchema],
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length >= 1;
        },
        message: 'A quiz must have at least 1 question',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    attemptsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

quizSchema.index({ title: 'text', description: 'text', subject: 'text', category: 'text' });
quizSchema.index({ subject: 1, category: 1, difficulty: 1 });

quizSchema.pre('save', function (next) {
  if (Array.isArray(this.questions) && this.questions.length > 0) {
    this.totalMarks = this.questions.reduce((sum, q) => sum + Number(q.marks || 1), 0);
  }
  next();
});

module.exports = mongoose.model('Quiz', quizSchema);

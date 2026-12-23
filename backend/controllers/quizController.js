const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const { sanitizeQuizForStudent } = require('../utils/evaluateQuiz');

// @desc    Get public platform stats (for landing page)
// @route   GET /api/quizzes/public-stats
// @access  Public
const getPublicStats = async (req, res, next) => {
  try {
    const User = require('../models/User');
    const LiveGame = require('../models/LiveGame');
    const [totalQuizzes, totalStudents, totalHosts, totalAttempts, totalLiveGames] = await Promise.all([
      Quiz.countDocuments({ isPublished: true }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'host' }),
      QuizAttempt.countDocuments(),
      LiveGame.countDocuments(),
    ]);

    res.json({
      totalQuizzes,
      totalStudents,
      totalHosts,
      totalAttempts,
      totalLiveGames,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all available filter facets (subjects, categories)
// @route   GET /api/quizzes/filters
// @access  Public
const getQuizFilters = async (req, res, next) => {
  try {
    const [subjects, categories] = await Promise.all([
      Quiz.distinct('subject', { isPublished: true }),
      Quiz.distinct('category', { isPublished: true }),
    ]);
    res.json({
      subjects: subjects.filter(Boolean).sort(),
      categories: categories.filter(Boolean).sort(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Browse / search quizzes (never exposes answers)
// @route   GET /api/quizzes
// @access  Public
const getQuizzes = async (req, res, next) => {
  try {
    const { search, subject, category, difficulty, page = 1, limit = 12 } = req.query;
    const filter = { isPublished: true };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { subject: regex },
        { category: regex },
      ];
    }
    if (subject && subject !== 'All') filter.subject = subject;
    if (category && category !== 'All') filter.category = category;
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;

    const skip = (Number(page) - 1) * Number(limit);

    const [quizzes, total] = await Promise.all([
      Quiz.find(filter)
        .select('-questions.correctOptionIndex -questions.explanation')
        .populate('createdBy', 'name institution')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Quiz.countDocuments(filter),
    ]);

    // If student is authenticated, annotate how many attempts they already made
    let attemptsMap = new Map();
    if (req.user && req.user.role === 'student') {
      const counts = await QuizAttempt.aggregate([
        { $match: { student: req.user._id, quiz: { $in: quizzes.map((q) => q._id) } } },
        { $group: { _id: '$quiz', count: { $sum: 1 }, bestPercentage: { $max: '$percentage' } } },
      ]);
      attemptsMap = new Map(counts.map((c) => [String(c._id), c]));
    }

    const data = quizzes.map((q) => {
      const meta = attemptsMap.get(String(q._id));
      return {
        ...q,
        questionCount: Array.isArray(q.questions) ? q.questions.length : 0,
        questions: undefined, // keep listing payload light
        myAttemptsCount: meta ? meta.count : 0,
        myBestPercentage: meta ? meta.bestPercentage : null,
      };
    });

    res.json({
      quizzes: data,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get quizzes created by the logged-in host
// @route   GET /api/quizzes/my-quizzes
// @access  Private (host, admin)
const getHostQuizzes = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    const quizzes = await Quiz.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const quizIds = quizzes.map((q) => q._id);
    const stats = await QuizAttempt.aggregate([
      { $match: { quiz: { $in: quizIds } } },
      {
        $group: {
          _id: '$quiz',
          totalAttempts: { $sum: 1 },
          avgPercentage: { $avg: '$percentage' },
          uniqueStudents: { $addToSet: '$student' },
        },
      },
    ]);

    const statMap = new Map(stats.map((s) => [String(s._id), s]));

    const enriched = quizzes.map((q) => {
      const s = statMap.get(String(q._id));
      return {
        ...q,
        questionCount: q.questions?.length || 0,
        totalAttempts: s ? s.totalAttempts : 0,
        uniqueParticipants: s ? s.uniqueStudents.length : 0,
        averageScore: s ? Number(s.avgPercentage.toFixed(1)) : 0,
      };
    });

    res.json({ quizzes: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Get host dashboard analytics
// @route   GET /api/quizzes/host-dashboard
// @access  Private (host)
const getHostDashboard = async (req, res, next) => {
  try {
    const hostQuizzes = await Quiz.find({ createdBy: req.user._id }).sort({ createdAt: -1 }).lean();
    const quizIds = hostQuizzes.map((q) => q._id);

    const [attemptStats, recentAttempts, perQuizStats] = await Promise.all([
      QuizAttempt.aggregate([
        { $match: { quiz: { $in: quizIds } } },
        {
          $group: {
            _id: null,
            totalAttempts: { $sum: 1 },
            avgPercentage: { $avg: '$percentage' },
            uniqueParticipants: { $addToSet: '$student' },
          },
        },
      ]),
      QuizAttempt.find({ quiz: { $in: quizIds } })
        .populate('student', 'name email')
        .populate('quiz', 'title subject difficulty')
        .sort({ completedAt: -1 })
        .limit(8)
        .lean(),
      QuizAttempt.aggregate([
        { $match: { quiz: { $in: quizIds } } },
        {
          $group: {
            _id: '$quiz',
            attempts: { $sum: 1 },
            avgScore: { $avg: '$percentage' },
          },
        },
      ]),
    ]);

    const summary = attemptStats[0] || {
      totalAttempts: 0,
      avgPercentage: 0,
      uniqueParticipants: [],
    };

    const quizMap = new Map(hostQuizzes.map((q) => [String(q._id), q]));
    const chartData = perQuizStats
      .map((s) => {
        const q = quizMap.get(String(s._id));
        if (!q) return null;
        return {
          name: q.title.length > 20 ? `${q.title.slice(0, 20)}...` : q.title,
          attempts: s.attempts,
          avgScore: Number(s.avgScore.toFixed(1)),
        };
      })
      .filter(Boolean)
      .slice(0, 6);

    res.json({
      stats: {
        totalQuizzes: hostQuizzes.length,
        totalParticipants: summary.uniqueParticipants.length,
        totalAttempts: summary.totalAttempts,
        averagePerformance: Number((summary.avgPercentage || 0).toFixed(1)),
      },
      chartData,
      recentActivities: recentAttempts,
      quizzes: hostQuizzes.slice(0, 6).map((q) => ({
        _id: q._id,
        title: q.title,
        subject: q.subject,
        category: q.category,
        difficulty: q.difficulty,
        duration: q.duration,
        totalMarks: q.totalMarks,
        questionCount: q.questions?.length || 0,
        attemptsCount: q.attemptsCount || 0,
        isPublished: q.isPublished,
        createdAt: q.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single quiz details (strips answers unless owner host/admin requests edit view)
// @route   GET /api/quizzes/:id
// @access  Public / Optional Auth
const getQuizById = async (req, res, next) => {
  try {
    const { mode } = req.query; // mode=edit returns answers only for creator/admin
    const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'name email institution');

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const isOwner = req.user && (String(quiz.createdBy._id) === String(req.user._id) || req.user.role === 'admin');

    if (mode === 'edit') {
      if (!isOwner) {
        return res.status(403).json({ message: 'You are not authorized to edit this quiz.' });
      }
      return res.json({ quiz });
    }

    // Never expose correctOptionIndex or explanation to students/public
    const safeQuiz = sanitizeQuizForStudent(quiz);

    let myAttemptsCount = 0;
    if (req.user && req.user.role === 'student') {
      myAttemptsCount = await QuizAttempt.countDocuments({ student: req.user._id, quiz: quiz._id });
    }

    res.json({
      quiz: safeQuiz,
      myAttemptsCount,
      canAttempt: quiz.attemptLimit === 0 || myAttemptsCount < quiz.attemptLimit,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new quiz
// @route   POST /api/quizzes
// @access  Private (host, admin)
const createQuiz = async (req, res, next) => {
  try {
    const { title, description, subject, category, difficulty, duration, attemptLimit, isPublished, questions } = req.body;

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'Please add at least one question.' });
    }

    const normalizedQuestions = questions.map((q) => ({
      questionText: String(q.questionText || '').trim(),
      options: Array.isArray(q.options) ? q.options.map((o) => String(o || '').trim()) : [],
      correctOptionIndex: Number(q.correctOptionIndex),
      explanation: String(q.explanation || '').trim(),
      marks: Math.max(1, Number(q.marks) || 1),
      timeLimit: Math.min(180, Math.max(5, Number(q.timeLimit) || 20)),
    }));

    const totalMarks = normalizedQuestions.reduce((acc, q) => acc + q.marks, 0);

    const quiz = await Quiz.create({
      title: title.trim(),
      description: description.trim(),
      subject: subject.trim(),
      category: category.trim(),
      difficulty: ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium',
      duration: Number(duration),
      totalMarks,
      attemptLimit: [0, 1, 2].includes(Number(attemptLimit)) ? Number(attemptLimit) : 0,
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      questions: normalizedQuestions,
      createdBy: req.user._id,
    });

    res.status(201).json({ message: 'Quiz created successfully.', quiz });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing quiz
// @route   PUT /api/quizzes/:id
// @access  Private (host owner, admin)
const updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const isOwner = String(quiz.createdBy) === String(req.user._id) || req.user.role === 'admin';
    if (!isOwner) {
      return res.status(403).json({ message: 'You are not authorized to update this quiz.' });
    }

    const { title, description, subject, category, difficulty, duration, attemptLimit, isPublished, questions } = req.body;

    if (title !== undefined) quiz.title = title.trim();
    if (description !== undefined) quiz.description = description.trim();
    if (subject !== undefined) quiz.subject = subject.trim();
    if (category !== undefined) quiz.category = category.trim();
    if (difficulty && ['Easy', 'Medium', 'Hard'].includes(difficulty)) quiz.difficulty = difficulty;
    if (duration !== undefined) quiz.duration = Number(duration);
    if (attemptLimit !== undefined && [0, 1, 2].includes(Number(attemptLimit))) quiz.attemptLimit = Number(attemptLimit);
    if (isPublished !== undefined) quiz.isPublished = Boolean(isPublished);

    if (Array.isArray(questions) && questions.length > 0) {
      quiz.questions = questions.map((q) => ({
        ...(q._id ? { _id: q._id } : {}),
        questionText: String(q.questionText || '').trim(),
        options: Array.isArray(q.options) ? q.options.map((o) => String(o || '').trim()) : [],
        correctOptionIndex: Number(q.correctOptionIndex),
        explanation: String(q.explanation || '').trim(),
        marks: Math.max(1, Number(q.marks) || 1),
        timeLimit: Math.min(180, Math.max(5, Number(q.timeLimit) || 20)),
      }));
      quiz.totalMarks = quiz.questions.reduce((acc, q) => acc + q.marks, 0);
    }

    await quiz.save();

    res.json({ message: 'Quiz updated successfully.', quiz });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a quiz and its attempts
// @route   DELETE /api/quizzes/:id
// @access  Private (host owner, admin)
const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const isOwner = String(quiz.createdBy) === String(req.user._id) || req.user.role === 'admin';
    if (!isOwner) {
      return res.status(403).json({ message: 'You are not authorized to delete this quiz.' });
    }

    await QuizAttempt.deleteMany({ quiz: quiz._id });
    await quiz.deleteOne();

    res.json({ message: 'Quiz deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get leaderboard for a specific quiz
// @route   GET /api/quizzes/:id/leaderboard
// @access  Public
const getQuizLeaderboard = async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid quiz ID format.' });
    }
    const attempts = await QuizAttempt.aggregate([
      { $match: { quiz: mongoose.Types.ObjectId.createFromHexString(req.params.id) } },
      { $sort: { percentage: -1, timeTaken: 1 } },
      {
        $group: {
          _id: '$student',
          bestScore: { $first: '$score' },
          totalMarks: { $first: '$totalMarks' },
          bestPercentage: { $first: '$percentage' },
          timeTaken: { $first: '$timeTaken' },
          completedAt: { $first: '$completedAt' },
        },
      },
      { $sort: { bestPercentage: -1, timeTaken: 1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'studentInfo',
        },
      },
      { $unwind: '$studentInfo' },
      {
        $project: {
          studentId: '$_id',
          name: '$studentInfo.name',
          institution: '$studentInfo.institution',
          score: '$bestScore',
          totalMarks: '$totalMarks',
          percentage: '$bestPercentage',
          timeTaken: '$timeTaken',
          completedAt: '$completedAt',
        },
      },
    ]);

    const leaderboard = attempts.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
    res.json({ leaderboard });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicStats,
  getQuizFilters,
  getQuizzes,
  getHostQuizzes,
  getHostDashboard,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  getQuizLeaderboard,
};

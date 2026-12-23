const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const { evaluateQuiz } = require('../utils/evaluateQuiz');

// @desc    Submit a quiz attempt and automatically evaluate it
// @route   POST /api/attempts
// @access  Private (student)
const submitAttempt = async (req, res, next) => {
  try {
    const { quizId, answers, timeTaken = 0 } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz || !quiz.isPublished) {
      return res.status(404).json({ message: 'Quiz not found or unavailable.' });
    }

    // Enforce configured attempt limit
    if (quiz.attemptLimit > 0) {
      const existingCount = await QuizAttempt.countDocuments({
        student: req.user._id,
        quiz: quiz._id,
      });
      if (existingCount >= quiz.attemptLimit) {
        return res.status(403).json({
          message: `You have reached the maximum attempt limit (${quiz.attemptLimit}) for this quiz.`,
        });
      }
    }

    const evaluation = evaluateQuiz(quiz, answers);

    const attempt = await QuizAttempt.create({
      student: req.user._id,
      quiz: quiz._id,
      answers: evaluation.answers,
      totalQuestions: evaluation.totalQuestions,
      correctAnswers: evaluation.correctAnswers,
      incorrectAnswers: evaluation.incorrectAnswers,
      unansweredQuestions: evaluation.unansweredQuestions,
      totalMarks: evaluation.totalMarks,
      score: evaluation.score,
      percentage: evaluation.percentage,
      timeTaken: Math.max(0, Number(timeTaken) || 0),
      completedAt: new Date(),
    });

    await Quiz.findByIdAndUpdate(quiz._id, { $inc: { attemptsCount: 1 } });

    res.status(201).json({
      message: 'Quiz submitted and evaluated successfully.',
      attemptId: attempt._id,
      attempt,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student dashboard statistics, charts & recent activity
// @route   GET /api/attempts/student-dashboard
// @access  Private (student)
const getStudentDashboard = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    const [attempts, availableQuizzes] = await Promise.all([
      QuizAttempt.find({ student: studentId })
        .populate('quiz', 'title subject category difficulty totalMarks duration')
        .sort({ completedAt: -1 })
        .lean(),
      Quiz.find({ isPublished: true })
        .select('-questions.correctOptionIndex -questions.explanation')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const totalAttempted = attempts.length;
    const uniqueQuizIds = new Set(attempts.map((a) => String(a.quiz?._id || a.quiz)));
    const avgScore =
      totalAttempted > 0
        ? Number((attempts.reduce((sum, a) => sum + a.percentage, 0) / totalAttempted).toFixed(1))
        : 0;
    const bestScore =
      totalAttempted > 0 ? Number(Math.max(...attempts.map((a) => a.percentage)).toFixed(1)) : 0;

    // Performance over time (last 10 attempts, chronological)
    const progressData = [...attempts]
      .slice(0, 10)
      .reverse()
      .map((a, idx) => ({
        name: a.quiz?.title ? (a.quiz.title.length > 14 ? `${a.quiz.title.slice(0, 14)}…` : a.quiz.title) : `Quiz ${idx + 1}`,
        percentage: a.percentage,
        score: a.score,
        date: new Date(a.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      }));

    // Subject breakdown
    const subjectAgg = new Map();
    for (const a of attempts) {
      const subj = a.quiz?.subject || 'General';
      const entry = subjectAgg.get(subj) || { subject: subj, total: 0, count: 0 };
      entry.total += a.percentage;
      entry.count += 1;
      subjectAgg.set(subj, entry);
    }
    const subjectData = Array.from(subjectAgg.values()).map((s) => ({
      subject: s.subject,
      average: Number((s.total / s.count).toFixed(1)),
      attempts: s.count,
    }));

    res.json({
      stats: {
        totalAttempted,
        completedQuizzes: uniqueQuizIds.size,
        averageScore: avgScore,
        bestScore,
      },
      progressData,
      subjectData,
      recentActivities: attempts.slice(0, 6),
      availableQuizzes: availableQuizzes.map((q) => ({
        ...q,
        questionCount: q.questions?.length || 0,
        questions: undefined,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current student's quiz attempt history
// @route   GET /api/attempts/my-history
// @access  Private (student)
const getMyHistory = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({ student: req.user._id })
      .populate('quiz', 'title subject category difficulty duration totalMarks')
      .sort({ completedAt: -1 })
      .lean();

    res.json({ attempts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed attempt result with correct answers & explanations
// @route   GET /api/attempts/:id
// @access  Private (student owner, quiz host owner, admin)
const getAttemptById = async (req, res, next) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.id)
      .populate('student', 'name email institution')
      .populate('quiz');

    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found.' });
    }

    const isStudentOwner = String(attempt.student._id) === String(req.user._id);
    const isQuizHost = attempt.quiz && String(attempt.quiz.createdBy) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isStudentOwner && !isQuizHost && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view this result.' });
    }

    // Build detailed question review (safe now because the attempt is already submitted)
    const answerMap = new Map(attempt.answers.map((a) => [String(a.questionId), a]));
    const review = (attempt.quiz?.questions || []).map((q) => {
      const record = answerMap.get(String(q._id)) || {
        selectedOptionIndex: -1,
        isCorrect: false,
        marksObtained: 0,
      };
      return {
        questionId: q._id,
        questionText: q.questionText,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        explanation: q.explanation,
        marks: q.marks,
        selectedOptionIndex: record.selectedOptionIndex,
        isCorrect: record.isCorrect,
        marksObtained: record.marksObtained,
      };
    });

    res.json({
      attempt: {
        _id: attempt._id,
        student: attempt.student,
        quiz: {
          _id: attempt.quiz?._id,
          title: attempt.quiz?.title,
          subject: attempt.quiz?.subject,
          category: attempt.quiz?.category,
          difficulty: attempt.quiz?.difficulty,
          duration: attempt.quiz?.duration,
        },
        totalQuestions: attempt.totalQuestions,
        correctAnswers: attempt.correctAnswers,
        incorrectAnswers: attempt.incorrectAnswers,
        unansweredQuestions: attempt.unansweredQuestions,
        totalMarks: attempt.totalMarks,
        score: attempt.score,
        percentage: attempt.percentage,
        timeTaken: attempt.timeTaken,
        completedAt: attempt.completedAt,
      },
      review,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all student attempts for a specific quiz (for Host/Admin)
// @route   GET /api/attempts/quiz/:quizId
// @access  Private (host owner, admin)
const getQuizResultsForHost = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId).select('title subject category difficulty totalMarks createdBy attemptsCount questions');
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const isOwner = String(quiz.createdBy) === String(req.user._id) || req.user.role === 'admin';
    if (!isOwner) {
      return res.status(403).json({ message: 'Not authorized to view results for this quiz.' });
    }

    const attempts = await QuizAttempt.find({ quiz: quiz._id })
      .populate('student', 'name email institution')
      .sort({ percentage: -1, timeTaken: 1, completedAt: -1 })
      .lean();

    const avgPercentage =
      attempts.length > 0
        ? Number((attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length).toFixed(1))
        : 0;
    const highestPercentage = attempts.length > 0 ? Math.max(...attempts.map((a) => a.percentage)) : 0;

    res.json({
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        subject: quiz.subject,
        category: quiz.category,
        difficulty: quiz.difficulty,
        totalMarks: quiz.totalMarks,
        questionCount: quiz.questions?.length || 0,
      },
      stats: {
        totalAttempts: attempts.length,
        uniqueStudents: new Set(attempts.map((a) => String(a.student?._id))).size,
        averagePercentage: avgPercentage,
        highestPercentage,
      },
      attempts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitAttempt,
  getStudentDashboard,
  getMyHistory,
  getAttemptById,
  getQuizResultsForHost,
};

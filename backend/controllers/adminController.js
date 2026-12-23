const User = require('../models/User');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const LiveGame = require('../models/LiveGame');

// @desc    Get administrator dashboard statistics & charts
// @route   GET /api/admin/stats
// @access  Private (admin)
const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalHosts,
      activeHosts,
      totalQuizzes,
      totalAttempts,
      totalLiveGames,
      avgScoreAgg,
      recentAttempts,
      subjectDistribution,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'host' }),
      User.countDocuments({ role: 'host', status: 'active' }),
      Quiz.countDocuments(),
      QuizAttempt.countDocuments(),
      LiveGame.countDocuments(),
      QuizAttempt.aggregate([{ $group: { _id: null, avg: { $avg: '$percentage' } } }]),
      QuizAttempt.find()
        .populate('student', 'name email')
        .populate('quiz', 'title subject difficulty')
        .sort({ completedAt: -1 })
        .limit(8)
        .lean(),
      Quiz.aggregate([
        { $group: { _id: '$subject', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      User.find({ role: { $ne: 'admin' } })
        .select('-password')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    // Attempts over last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyAttempts = await QuizAttempt.aggregate([
      { $match: { completedAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
          count: { $sum: 1 },
          avgScore: { $avg: '$percentage' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      stats: {
        totalStudents,
        totalHosts,
        activeHosts,
        totalQuizzes,
        totalAttempts,
        totalLiveGames,
        averageScore: avgScoreAgg[0] ? Number(avgScoreAgg[0].avg.toFixed(1)) : 0,
      },
      subjectDistribution: subjectDistribution.map((s) => ({ name: s._id || 'Other', value: s.count })),
      dailyAttempts: dailyAttempts.map((d) => ({
        date: d._id.slice(5),
        attempts: d.count,
        avgScore: Number(d.avgScore.toFixed(1)),
      })),
      recentActivities: recentAttempts,
      recentUsers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all host accounts with quiz counts
// @route   GET /api/admin/hosts
// @access  Private (admin)
const getHosts = async (req, res, next) => {
  try {
    const hosts = await User.find({ role: 'host' }).select('-password').sort({ createdAt: -1 }).lean();
    const hostIds = hosts.map((h) => h._id);

    const quizCounts = await Quiz.aggregate([
      { $match: { createdBy: { $in: hostIds } } },
      { $group: { _id: '$createdBy', count: { $sum: 1 }, totalAttempts: { $sum: '$attemptsCount' } } },
    ]);
    const countMap = new Map(quizCounts.map((c) => [String(c._id), c]));

    const enriched = hosts.map((h) => {
      const c = countMap.get(String(h._id));
      return {
        ...h,
        quizCount: c ? c.count : 0,
        totalAttempts: c ? c.totalAttempts : 0,
      };
    });

    res.json({ hosts: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new host account
// @route   POST /api/admin/hosts
// @access  Private (admin)
const createHost = async (req, res, next) => {
  try {
    const { name, email, password, institution } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const host = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'host',
      status: 'active',
      institution: institution ? institution.trim() : '',
    });

    res.status(201).json({
      message: 'Host account created successfully.',
      host: {
        _id: host._id,
        name: host.name,
        email: host.email,
        role: host.role,
        status: host.status,
        institution: host.institution,
        quizCount: 0,
        totalAttempts: 0,
        createdAt: host.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle host account status (active / inactive)
// @route   PATCH /api/admin/hosts/:id/status
// @access  Private (admin)
const toggleHostStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const host = await User.findOne({ _id: req.params.id, role: 'host' });
    if (!host) {
      return res.status(404).json({ message: 'Host account not found.' });
    }

    host.status = ['active', 'inactive'].includes(status)
      ? status
      : host.status === 'active'
      ? 'inactive'
      : 'active';

    await host.save();

    res.json({
      message: `Host account ${host.status === 'active' ? 'activated' : 'deactivated'}.`,
      host: {
        _id: host._id,
        name: host.name,
        email: host.email,
        status: host.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a host account
// @route   DELETE /api/admin/hosts/:id
// @access  Private (admin)
const deleteHost = async (req, res, next) => {
  try {
    const host = await User.findOne({ _id: req.params.id, role: 'host' });
    if (!host) {
      return res.status(404).json({ message: 'Host account not found.' });
    }

    // Delete quizzes created by host and their attempts
    const quizzes = await Quiz.find({ createdBy: host._id }).select('_id');
    const quizIds = quizzes.map((q) => q._id);
    if (quizIds.length > 0) {
      await QuizAttempt.deleteMany({ quiz: { $in: quizIds } });
      await Quiz.deleteMany({ createdBy: host._id });
    }
    await LiveGame.deleteMany({ host: host._id });
    await host.deleteOne();

    res.json({ message: 'Host account and associated quizzes deleted.' });
  } catch (error) {
    next(error);
  }
};

// @desc    List all users (with role filter)
// @route   GET /api/admin/users
// @access  Private (admin)
const getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = role && ['student', 'host', 'admin'].includes(role) ? { role } : {};
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

// @desc    Monitor all quizzes across the platform
// @route   GET /api/admin/quizzes
// @access  Private (admin)
const getAllQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      quizzes: quizzes.map((q) => ({
        ...q,
        questionCount: q.questions?.length || 0,
        questions: undefined,
      })),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getHosts,
  createHost,
  toggleHostStatus,
  deleteHost,
  getAllUsers,
  getAllQuizzes,
};

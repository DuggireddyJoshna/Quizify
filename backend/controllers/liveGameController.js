const LiveGame = require('../models/LiveGame');
const Quiz = require('../models/Quiz');
const generateUniquePin = require('../utils/generatePin');

// @desc    Create a new live game session from an existing quiz
// @route   POST /api/live
// @access  Private (host, admin)
const createLiveGame = async (req, res, next) => {
  try {
    const { quizId, attemptLimit = 1, questionDuration = 20 } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Selected quiz not found.' });
    }

    const isOwner = String(quiz.createdBy) === String(req.user._id) || req.user.role === 'admin';
    if (!isOwner) {
      return res.status(403).json({ message: 'You can only host live games for your own quizzes.' });
    }

    const pin = await generateUniquePin();

    const liveGame = await LiveGame.create({
      pin,
      quiz: quiz._id,
      host: req.user._id,
      status: 'waiting',
      attemptLimit: [0, 1, 2].includes(Number(attemptLimit)) ? Number(attemptLimit) : 1,
      questionDuration: Math.min(120, Math.max(5, Number(questionDuration) || 20)),
      currentQuestionIndex: -1,
      participants: [],
      leaderboard: [],
    });

    res.status(201).json({
      message: 'Live quiz session created.',
      game: {
        _id: liveGame._id,
        pin: liveGame.pin,
        status: liveGame.status,
        attemptLimit: liveGame.attemptLimit,
        questionDuration: liveGame.questionDuration,
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          subject: quiz.subject,
          difficulty: quiz.difficulty,
          questionCount: quiz.questions.length,
        },
        invitePath: `/join/${liveGame.pin}`,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get live games created by current host
// @route   GET /api/live/my-games
// @access  Private (host, admin)
const getHostLiveGames = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { host: req.user._id };
    const games = await LiveGame.find(filter)
      .populate('quiz', 'title subject difficulty questions')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    const data = games.map((g) => ({
      _id: g._id,
      pin: g.pin,
      status: g.status,
      attemptLimit: g.attemptLimit,
      questionDuration: g.questionDuration,
      participantCount: g.participants?.length || 0,
      quizTitle: g.quiz?.title || 'Deleted Quiz',
      quizSubject: g.quiz?.subject || '',
      questionCount: g.quiz?.questions?.length || 0,
      createdAt: g.createdAt,
      endedAt: g.endedAt,
    }));

    res.json({ games: data });
  } catch (error) {
    next(error);
  }
};

// @desc    Validate a 6-digit PIN before joining (public info only, no answers!)
// @route   GET /api/live/pin/:pin
// @access  Public
const getLiveGameByPin = async (req, res, next) => {
  try {
    const pin = String(req.params.pin || '').trim();
    if (!/^\d{6}$/.test(pin)) {
      return res.status(400).json({ message: 'Please enter a valid 6-digit game PIN.' });
    }

    const game = await LiveGame.findOne({ pin })
      .populate('quiz', 'title subject category difficulty questions')
      .populate('host', 'name')
      .lean();

    if (!game) {
      return res.status(404).json({ message: 'No live quiz found with this PIN.' });
    }

    res.json({
      game: {
        _id: game._id,
        pin: game.pin,
        status: game.status,
        attemptLimit: game.attemptLimit,
        questionDuration: game.questionDuration,
        currentQuestionIndex: game.currentQuestionIndex,
        participantCount: game.participants?.length || 0,
        hostName: game.host?.name || 'Host',
        quiz: {
          title: game.quiz?.title,
          subject: game.quiz?.subject,
          category: game.quiz?.category,
          difficulty: game.quiz?.difficulty,
          questionCount: game.quiz?.questions?.length || 0,
        },
        leaderboard: game.status === 'completed' ? game.leaderboard : [],
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get full host view of a live game session
// @route   GET /api/live/:pin/host
// @access  Private (host owner, admin)
const getHostLiveGameDetails = async (req, res, next) => {
  try {
    const game = await LiveGame.findOne({ pin: req.params.pin })
      .populate('quiz', 'title subject category difficulty questions')
      .lean();

    if (!game) {
      return res.status(404).json({ message: 'Live game not found.' });
    }

    const isOwner = String(game.host) === String(req.user._id) || req.user.role === 'admin';
    if (!isOwner) {
      return res.status(403).json({ message: 'Not authorized to manage this live game.' });
    }

    res.json({
      game: {
        ...game,
        quiz: {
          _id: game.quiz?._id,
          title: game.quiz?.title,
          subject: game.quiz?.subject,
          difficulty: game.quiz?.difficulty,
          questionCount: game.quiz?.questions?.length || 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLiveGame,
  getHostLiveGames,
  getLiveGameByPin,
  getHostLiveGameDetails,
};

const express = require('express');
const { body } = require('express-validator');
const {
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
} = require('../controllers/quizController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

// Public & discovery routes
router.get('/public-stats', getPublicStats);
router.get('/filters', getQuizFilters);

// Host/Admin scoped routes (must come before /:id)
router.get('/my-quizzes', protect, authorize('host', 'admin'), getHostQuizzes);
router.get('/host-dashboard', protect, authorize('host', 'admin'), getHostDashboard);

router.get('/', optionalAuth, getQuizzes);
router.get('/:id/leaderboard', getQuizLeaderboard);
router.get('/:id', optionalAuth, getQuizById);

router.post(
  '/',
  protect,
  authorize('host', 'admin'),
  [
    body('title').trim().isLength({ min: 3, max: 140 }).withMessage('Quiz title must be 3 to 140 characters.'),
    body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be at least 10 characters.'),
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('category').trim().notEmpty().withMessage('Category is required.'),
    body('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty level.'),
    body('duration').isInt({ min: 1, max: 240 }).withMessage('Duration must be between 1 and 240 minutes.'),
    body('questions').isArray({ min: 1 }).withMessage('At least one question is required.'),
  ],
  validateRequest,
  createQuiz
);

router.put('/:id', protect, authorize('host', 'admin'), updateQuiz);
router.delete('/:id', protect, authorize('host', 'admin'), deleteQuiz);

module.exports = router;

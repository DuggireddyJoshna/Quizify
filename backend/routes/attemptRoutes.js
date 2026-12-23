const express = require('express');
const { body } = require('express-validator');
const {
  submitAttempt,
  getStudentDashboard,
  getMyHistory,
  getAttemptById,
  getQuizResultsForHost,
} = require('../controllers/attemptController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/student-dashboard', protect, authorize('student'), getStudentDashboard);
router.get('/my-history', protect, authorize('student'), getMyHistory);
router.get('/quiz/:quizId', protect, authorize('host', 'admin'), getQuizResultsForHost);

router.post(
  '/',
  protect,
  authorize('student'),
  [
    body('quizId').notEmpty().withMessage('Quiz ID is required.'),
    body('answers').isArray().withMessage('Answers must be an array.'),
  ],
  validateRequest,
  submitAttempt
);

router.get('/:id', protect, getAttemptById);

module.exports = router;

const express = require('express');
const { body } = require('express-validator');
const {
  createLiveGame,
  getHostLiveGames,
  getLiveGameByPin,
  getHostLiveGameDetails,
} = require('../controllers/liveGameController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/my-games', protect, authorize('host', 'admin'), getHostLiveGames);
router.get('/pin/:pin', getLiveGameByPin);
router.get('/:pin/host', protect, authorize('host', 'admin'), getHostLiveGameDetails);

router.post(
  '/',
  protect,
  authorize('host', 'admin'),
  [
    body('quizId').notEmpty().withMessage('Quiz ID is required.'),
    body('attemptLimit').optional().isIn([0, 1, 2]).withMessage('Attempt limit must be 0, 1, or 2.'),
    body('questionDuration').optional().isInt({ min: 5, max: 120 }).withMessage('Question duration must be 5-120 seconds.'),
  ],
  validateRequest,
  createLiveGame
);

module.exports = router;

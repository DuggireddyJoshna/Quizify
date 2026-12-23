const express = require('express');
const { body } = require('express-validator');
const {
  getAdminStats,
  getHosts,
  createHost,
  toggleHostStatus,
  deleteHost,
  getAllUsers,
  getAllQuizzes,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/hosts', getHosts);
router.post(
  '/hosts',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
  ],
  validateRequest,
  createHost
);
router.patch('/hosts/:id/status', toggleHostStatus);
router.delete('/hosts/:id', deleteHost);
router.get('/users', getAllUsers);
router.get('/quizzes', getAllQuizzes);

module.exports = router;

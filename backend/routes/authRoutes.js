const express = require('express');
const { body, param } = require('express-validator');
const {
  register,
  login,
  googleAuth,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('email').trim().toLowerCase().isEmail().withMessage('Please enter a valid email address.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
    body('role').optional().isIn(['student', 'host']).withMessage('Role must be student or host.'),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  [
    body('email').trim().toLowerCase().isEmail().withMessage('Please enter a valid email address.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  login
);

router.post(
  '/google',
  [
    body('credential').isString().trim().notEmpty().withMessage('Google ID token is required.'),
  ],
  validateRequest,
  googleAuth
);

router.post(
  '/forgot-password',
  [
    body('email').trim().toLowerCase().isEmail().withMessage('Please enter a valid email address.'),
  ],
  validateRequest,
  forgotPassword
);

router.post(
  '/reset-password/:token',
  [
    param('token').trim().notEmpty().withMessage('Reset token is required.'),
    body('password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long.'),
    body('confirmPassword')
      .optional()
      .custom((value, { req }) => value === req.body.password)
      .withMessage('Passwords do not match.'),
  ],
  validateRequest,
  resetPassword
);

router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

module.exports = router;

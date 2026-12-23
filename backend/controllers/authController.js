const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { sendEmail, buildPasswordResetEmail } = require('../utils/sendEmail');

const RESET_TOKEN_EXPIRY_MINUTES = 15;

const serializeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  institution: user.institution || '',
  bio: user.bio || '',
  profilePicture: user.profilePicture || '',
  authProvider: user.authProvider || 'local',
  createdAt: user.createdAt,
});

// @desc    Register a new user (student or host)
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, institution, bio } = req.body;

    // Only allow student or host registration publicly
    const assignedRole = role === 'host' ? 'host' : 'student';

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: assignedRole,
      authProvider: 'local',
      status: 'active',
      institution: institution ? institution.trim() : '',
      bio: bio ? bio.trim() : '',
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!user.password) {
      return res.status(401).json({
        message: 'This account uses Google Sign-In. Please click "Continue with Google" or reset your password.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        message: 'Your account is currently deactivated. Please contact the administrator.',
      });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate or register a Student using Google Identity Services ID token
// @route   POST /api/auth/google
// @access  Public (Student role ONLY)
const googleAuth = async (req, res, next) => {
  try {
    const { credential } = req.body;

    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ message: 'Google ID token is required.' });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(500).json({
        message: 'Google authentication is not configured on the server. Set GOOGLE_CLIENT_ID in backend/.env.',
      });
    }

    const client = new OAuth2Client(clientId);
    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch (verifyError) {
      return res.status(401).json({
        message: 'Invalid or expired Google authentication token. Please try again.',
      });
    }

    if (!payload || !payload.sub || !payload.email) {
      return res.status(401).json({
        message: 'Unable to retrieve account details from Google token.',
      });
    }

    if (payload.email_verified !== true) {
      return res.status(403).json({
        message: 'Your Google email address must be verified before signing in.',
      });
    }

    const googleId = String(payload.sub);
    const email = String(payload.email).toLowerCase().trim();
    const rawName = String(payload.name || email.split('@')[0] || 'Student').trim();
    const name = rawName.length >= 2 ? rawName.slice(0, 80) : `${rawName} User`.slice(0, 80);
    const picture = typeof payload.picture === 'string' ? payload.picture.trim() : '';

    // Find by googleId or email
    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    let isNewUser = false;

    if (user) {
      // Never allow Google login to access Host or Administrator accounts
      if (user.role !== 'student') {
        return res.status(403).json({
          message: 'Google Sign-In is only available for Student accounts. Please use email and password login.',
        });
      }

      if (user.status !== 'active') {
        return res.status(403).json({
          message: 'Your account is currently deactivated. Please contact the administrator.',
        });
      }

      // If matched by email, verify googleId isn't conflicting with a different Google account
      if (user.googleId && user.googleId !== googleId) {
        return res.status(409).json({
          message: 'This email is already linked to a different Google account.',
        });
      }

      let modified = false;
      if (!user.googleId) {
        user.googleId = googleId;
        modified = true;
      }
      if (picture && user.profilePicture !== picture) {
        user.profilePicture = picture;
        modified = true;
      }
      if (!user.name && name) {
        user.name = name;
        modified = true;
      }
      if (modified) {
        await user.save({ validateBeforeSave: false });
      }
    } else {
      // Always enforce Student role regardless of any client payload
      isNewUser = true;
      user = await User.create({
        name,
        email,
        googleId,
        authProvider: 'google',
        profilePicture: picture,
        role: 'student',
        status: 'active',
      });
    }

    const token = generateToken(user._id, user.role);

    res.status(isNewUser ? 201 : 200).json({
      token,
      user: serializeUser(user),
      isNewUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate a single-use reset token and email reset link (Student accounts only)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  const genericMessage =
    'If an active student account is registered with this email, a password reset link has been sent.';

  try {
    const email = String(req.body.email || '').toLowerCase().trim();

    const user = await User.findOne({ email }).select('+resetPasswordToken +resetPasswordExpire');

    // Never reveal whether an email exists, belongs to host/admin, or is inactive
    if (!user || user.role !== 'student' || user.status !== 'active') {
      return res.status(200).json({ message: genericMessage });
    }

    // Fail honestly if email transport isn't configured (don't fake sending an email)
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(500).json({
        message: 'Email delivery is not configured on the server. Please contact the administrator.',
      });
    }

    const rawToken = user.createPasswordResetToken(RESET_TOKEN_EXPIRY_MINUTES);
    await user.save({ validateBeforeSave: false });

    const frontendBase = (process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173')
      .replace(/\/+$/, '');
    const resetUrl = `${frontendBase}/reset-password/${rawToken}`;

    try {
      const emailContent = buildPasswordResetEmail({
        name: user.name,
        resetUrl,
        expiresMinutes: RESET_TOKEN_EXPIRY_MINUTES,
      });
      await sendEmail({
        to: user.email,
        ...emailContent,
      });
    } catch (mailError) {
      // Roll back stored token if delivery fails
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      if (process.env.NODE_ENV !== 'production') {
        console.error('[Email Error]', mailError.message);
      }

      return res.status(500).json({
        message: 'Unable to send the password reset email right now. Please try again later.',
      });
    }

    res.status(200).json({ message: genericMessage });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Student password using a single-use token
// @route   POST /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const rawToken = String(req.params.token || '').trim();
    const { password, confirmPassword } = req.body;

    if (!rawToken || !/^[a-f0-9]{64}$/i.test(rawToken)) {
      return res.status(400).json({
        message: 'Invalid or expired password reset link. Please request a new one.',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
      role: 'student',
    }).select('+password +resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({
        message: 'Invalid or expired password reset link. Please request a new one.',
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        message: 'Your account is currently deactivated. Please contact the administrator.',
      });
    }

    user.password = password;
    // Invalidate token immediately so it can never be reused
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      message: 'Your password has been reset successfully. You can now sign in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged-in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    res.json({ user: serializeUser(req.user) });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, institution, currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name !== undefined && name.trim().length >= 2) {
      user.name = name.trim();
    }
    if (bio !== undefined) {
      user.bio = bio.trim();
    }
    if (institution !== undefined) {
      user.institution = institution.trim();
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters.' });
      }
      if (user.password) {
        if (!currentPassword) {
          return res.status(400).json({ message: 'Please provide your current password to set a new one.' });
        }
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
          return res.status(400).json({ message: 'Current password is incorrect.' });
        }
      }
      user.password = newPassword;
    }

    await user.save();

    res.json({
      message: 'Profile updated successfully.',
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  googleAuth,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
};

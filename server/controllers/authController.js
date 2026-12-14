const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  validateRegisterInput,
  validateLoginInput,
} = require('../middleware/validation');

/**
 * Generate a signed JWT for the given user ID.
 */
function generateToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * @desc    Register a new user account
 * @route   POST /api/auth/register
 * @access  Public
 */
async function registerUser(req, res, next) {
  try {
    const { isValid, errors, data } = validateRegisterInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: Object.values(errors)[0],
        errors,
      });
    }

    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        errors: { email: 'This email is already registered.' },
      });
    }

    const user = await User.create({
      name: data.name,
      email: data.email,
      password: data.password,
      lastLoginAt: new Date(),
    });

    const token = generateToken(user._id.toString());

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
async function loginUser(req, res, next) {
  try {
    const { isValid, errors, data } = validateLoginInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: Object.values(errors)[0],
        errors,
      });
    }

    const user = await User.findOne({ email: data.email }).select('+password');
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const isPasswordMatch = await user.matchPassword(data.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user._id.toString());

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { registerUser, loginUser };

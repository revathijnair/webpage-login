const User = require('../models/User');
const { validateProfileUpdateInput } = require('../middleware/validation');

/**
 * @desc    Get current authenticated user's profile
 * @route   GET /api/users/profile
 * @access  Private
 */
async function getProfile(req, res) {
  return res.status(200).json({
    user: req.user.toSafeObject(),
  });
}

/**
 * @desc    Update current authenticated user's profile details
 * @route   PUT /api/users/profile
 * @access  Private
 */
async function updateProfile(req, res, next) {
  try {
    const { isValid, errors, data } = validateProfileUpdateInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: Object.values(errors)[0],
        errors,
      });
    }

    // Prevent changing email to an address already used by another user
    if (data.email !== req.user.email) {
      const emailTaken = await User.findOne({
        email: data.email,
        _id: { $ne: req.user._id },
      });

      if (emailTaken) {
        return res.status(409).json({
          message: 'This email address is already used by another account.',
          errors: { email: 'This email address is already in use.' },
        });
      }
    }

    req.user.name = data.name;
    req.user.email = data.email;
    if (req.body.jobTitle !== undefined) {
      req.user.jobTitle = data.jobTitle || 'Product Member';
    }
    if (req.body.location !== undefined) {
      req.user.location = data.location;
    }
    if (req.body.bio !== undefined) {
      req.user.bio = data.bio;
    }

    await req.user.save();

    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: req.user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getProfile, updateProfile };

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper: create a signed JWT token for a user
function generateToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in your .env file.');
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Helper: return only safe user fields (never send the password hash)
function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profileImage: user.profileImage,
    createdAt: user.createdAt,
  };
}

// @desc    Register a new user or host
// @route   POST /api/auth/register
// @access  Public
async function register(req, res, next) {
  try {
    const { name, email, password, role, profileImage } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please provide name, email, and password.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRole = role || 'user';

    if (!['user', 'host'].includes(userRole)) {
      return res.status(400).json({
        message: 'Role must be either "user" or "host".',
      });
    }

    // Check if email already exists in the users collection
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    // Hash password with bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Save new user document to MongoDB
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: userRole,
      profileImage: profileImage ? profileImage.trim() : '',
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Login user or host
// @route   POST /api/auth/login
// @access  Public
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user in MongoDB by email
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    // Compare plain password with hashed password stored in MongoDB
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Logout user (client removes stored JWT)
// @route   POST /api/auth/logout
// @access  Public
function logout(req, res) {
  return res.status(200).json({
    message: 'Logged out successfully. Please remove the token on the client.',
  });
}

// @desc    Get current logged-in user profile
// @route   GET /api/auth/me
// @access  Private
function getMe(req, res) {
  return res.status(200).json({
    user: formatUserResponse(req.user),
  });
}

module.exports = {
  register,
  login,
  logout,
  getMe,
};

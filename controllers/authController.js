const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({
      where: {
        [Op.or]: [{ email }, { username }],
      },
    });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email or username",
      });
    }

    // Create user
    const user = await User.create({
      username,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        success: true,
        data: {
          id: user.id,
          username: user.username,
          email: user.email,
          token: generateToken(user.id),
        },
        message: "User registered successfully",
      });
    }
  } catch (error) {
    console.error("Registration error:", error);
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    console.log("--- Login Attempt Started ---");
    const { email, password } = req.body;
    console.log(`[Login Step 1] Received login request for email: ${email}`);

    console.log("[Login Step 2] Searching for user in the database...");
    const user = await User.findOne({ where: { email } });

    if (user) {
      console.log("[Login Step 3] User found:", user.username);
      console.log("[Login Step 4] Comparing passwords...");
      const isMatch = await user.comparePassword(password);

      if (isMatch) {
        console.log("[Login Step 5] Passwords match. Login successful.");
        res.json({
          success: true,
          data: {
            id: user.id,
            username: user.username,
            email: user.email,
            token: generateToken(user.id),
          },
          message: "Login successful",
        });
        console.log("--- Login Attempt Finished ---");
      } else {
        console.log("[Login Step 5] Passwords do not match. Invalid credentials.");
        res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
        console.log("--- Login Attempt Finished ---");
      }
    } else {
      console.log("[Login Step 3] User not found.");
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      console.log("--- Login Attempt Finished ---");
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(400).json({
      success: false,
      message: error.message,
    });
    console.log("--- Login Attempt Finished with Error ---");
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    // req.user is set by the auth middleware
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (user) {
      res.json({
        success: true,
        data: user,
      });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
};
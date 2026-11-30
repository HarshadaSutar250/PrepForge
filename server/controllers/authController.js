const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserProfile,
} = require("../models/userModel");

const isValidEmail = (email) =>
  email.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// =========================
// REGISTER
// =========================
const register = async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      message: "A JSON object with name, email, and password is required",
    });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body.password;

  if (!name || name.length > 100) {
    return res.status(400).json({
      message: "Name is required and must be 100 characters or fewer",
    });
  }

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({
      message: "A valid email address is required",
    });
  }

  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters",
    });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      message: "Password must be 72 bytes or fewer",
    });
  }

  try {
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser(name, email, hashedPassword);

    res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    if (error.code === "23505" && error.constraint === "users_email_key") {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    console.error("Registration error:", error);
    res.status(500).json({
      message: "Registration failed",
    });
  }
};

// =========================
// LOGIN
// =========================
const login = async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        message: "A JSON object with email and password is required",
      });
    }

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = body.password;

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        message: "A valid email address is required",
      });
    }

    if (
      typeof password !== "string" ||
      password.length === 0 ||
      Buffer.byteLength(password, "utf8") > 1024
    ) {
      return res.status(400).json({
        message: "A valid password is required",
      });
    }

    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed",
    });
  }
};

// =========================
// GET PROFILE
// =========================
const getProfile = async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile accessed successfully",
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      message: "Failed to get profile",
    });
  }
};

const updateProfile = async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      message: "A JSON object with name and email is required",
    });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!name || name.length > 100) {
    return res.status(400).json({
      message: "Name is required and must be 100 characters or fewer",
    });
  }

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({
      message: "A valid email address is required",
    });
  }

  try {
    const existingUser = await findUserByEmail(email);
    if (existingUser && existingUser.id !== req.user.id) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const user = await updateUserProfile(req.user.id, name, email);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    if (error.code === "23505" && error.constraint === "users_email_key") {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    console.error("Update profile error:", error);
    res.status(500).json({
      message: "Failed to update profile",
    });
  }
};

// =========================
// EXPORT CONTROLLERS
// =========================
module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
};
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Resident = require("../models/Resident");

const router = express.Router();

// ================= REGISTER =================
router.post("/register", async (req, res) => {
  try {
    const {
  name,
  email,
  password,
  phone,
  society,
  block,
  floor,
  flatNumber,
} = req.body;

    // Check required fields
    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !society?.trim() ||
      !block?.trim() ||
floor === undefined ||
floor === "" ||
!Number.isInteger(Number(floor)) ||
Number(floor) < 0 ||
!flatNumber?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check password length
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    // Check whether user already has an account
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists. Please login.",
      });
    }

    // Verify resident against official resident records
    const officialResident = await Resident.findOne({
      name: name.trim(),
      email: normalizedEmail,
      society: society.trim(),
      block: block.trim(),
      floor: Number(floor),
      flatNumber: flatNumber.trim(),
    });

    if (!officialResident) {
      return res.status(403).json({
        success: false,
        message:
          "You are not listed as an official resident. Please contact your society admin.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user account
      const user = await User.create({
        name: officialResident.name,
        email: normalizedEmail,
        password: hashedPassword,
        role: "resident",
        isVerifiedResident: true,
        phone: officialResident.phone,
        residence: {
    apartment: officialResident.society,
    block: officialResident.block,
    floor: officialResident.floor,
    roomNumber: officialResident.flatNumber,
  },
      });

    return res.status(201).json({
      success: true,
      message: "Registration successful. You can now login.",
      user: {
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  residence: user.residence,
},
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
});

// ================= LOGIN =================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find registered user
    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare entered password with stored hashed password
    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
// VERIFY AND RESTORE RESIDENT DETAILS FROM OFFICIAL RECORD
if (user.role === "resident") {
  const officialResident = await Resident.findOne({
    name: user.name,
    email: normalizedEmail,
    society: user.residence?.apartment,
    block: user.residence?.block,
    floor: user.residence?.floor,
    flatNumber: user.residence?.roomNumber,
  });

  if (!officialResident) {
    user.isVerifiedResident = false;
    await user.save();

    return res.status(403).json({
      success: false,
      message: "Your resident details could not be verified. Please contact your society admin.",
    });
  }

  user.isVerifiedResident = true;
  user.phone = officialResident.phone || "";

  user.residence = {
    apartment: officialResident.society,
    block: officialResident.block,
    floor: officialResident.floor,
    roomNumber: officialResident.flatNumber,
  };

  await user.save();
}

    // Check JWT secret
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from .env");
    }

    // Generate token
    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  residence: user.residence,
},
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
});

module.exports = router;
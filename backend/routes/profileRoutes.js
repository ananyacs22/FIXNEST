
const express = require("express");
const User = require("../models/User");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

// GET RESIDENT PROFILE
router.get("/", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "resident") {
      return res.status(403).json({
        success: false,
        message: "Resident access required.",
      });
    }

    const user = await User.findById(req.user._id).select("-password");

    res.status(200).json({
      success: true,
      profile: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        residence: user.residence,
        isVerifiedResident: user.isVerifiedResident,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch profile.",
    });
  }
});

// UPDATE PHONE NUMBER
router.patch("/phone", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "resident") {
      return res.status(403).json({
        success: false,
        message: "Resident access required.",
      });
    }

    const { phone } = req.body;

    if (!phone || !phone.trim()) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required.",
      });
    }

    const user = await User.findById(req.user._id);
    user.phone = phone.trim();
    await user.save();

    res.status(200).json({
      success: true,
      message: "Phone number updated successfully.",
      phone: user.phone,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update phone number.",
    });
  }
});

module.exports = router;

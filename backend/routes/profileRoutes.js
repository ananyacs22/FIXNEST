
const express = require("express");
const User = require("../models/User");
const ServiceProvider = require("../models/ServiceProvider");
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

// GET PROVIDER PROFILE
router.get("/provider", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Provider access required.",
      });
    }

    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("providerProfile");

    if (!user || !user.providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const provider = user.providerProfile;

    res.status(200).json({
      success: true,
      profile: {
        name: provider.name,
        email: provider.email,
        phone: provider.phone,
        serviceCategory: provider.serviceCategory,
        experience: provider.experience,
        description: provider.description,
        availability: provider.availability,
        rating: provider.rating,
        isApproved: provider.isApproved,
        createdAt: provider.createdAt,
      },
    });
  } catch (error) {
    console.error("Provider profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch provider profile.",
    });
  }
});

// UPDATE PROVIDER PHONE NUMBER
router.patch("/provider/phone", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Provider access required.",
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

    if (!user || !user.providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const provider = await ServiceProvider.findById(user.providerProfile);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    provider.phone = phone.trim();
    await provider.save();

    res.status(200).json({
      success: true,
      message: "Phone number updated successfully.",
      phone: provider.phone,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update phone number.",
    });
  }
});

module.exports = router;

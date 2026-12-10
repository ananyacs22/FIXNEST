
const express = require("express");
const ServiceProvider = require("../models/ServiceProvider");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

// GET LOGGED-IN PROVIDER PROFILE
router.get("/me", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Provider access required.",
      });
    }

    const provider = await ServiceProvider.findById(
      req.user.providerProfile
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      provider,
    });
  } catch (error) {
    console.error("Fetch provider profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch provider profile.",
    });
  }
});

// UPDATE OWN AVAILABILITY
router.patch("/availability", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Only service providers can update availability.",
      });
    }

    const { availability } = req.body;

    const allowedStatuses = [
      "Available",
      "Busy",
      "Unavailable",
    ];

    if (!allowedStatuses.includes(availability)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid availability status.",
      });
    }

    const provider = await ServiceProvider.findById(
      req.user.providerProfile
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    provider.availability = availability;
    await provider.save();

    return res.status(200).json({
      success: true,
      message: "Availability updated successfully.",
      availability: provider.availability,
    });
  } catch (error) {
    console.error("Update availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update availability.",
    });
  }
});

// GET APPROVED SERVICE PROVIDERS FOR RESIDENTS
router.get("/", verifyToken, async (req, res) => {
  try {
    const { issueCategory } = req.query;

    const categoryMap = {
      "Water Leak": "Plumbing",
      "Streetlight": "Electrical",
      "Electrical": "Electrical",
      "Garbage": "Cleaning",
      "Pothole": "Other",
      "Other": "Other",
    };

    const providerCategory = categoryMap[issueCategory];

    if (!providerCategory) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid issue category",
      });
    }

    const providers = await ServiceProvider.find({
      serviceCategory: providerCategory,
      isApproved: true,
      availability: "Available",
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      providers,
    });
  } catch (error) {
    console.error("Fetch providers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch service providers",
    });
  }
});

module.exports = router;

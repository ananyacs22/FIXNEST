const express = require("express");
const ServiceProvider = require("../models/ServiceProvider");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

// Get approved service providers for residents

// Get matching approved service providers for residents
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

    res.status(200).json({
      success: true,
      providers,
    });
  } catch (error) {
    console.error("Fetch providers error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch service providers",
    });
  }
});


module.exports = router;
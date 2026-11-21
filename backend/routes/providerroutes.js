const express = require("express");
const ServiceProvider = require("../models/ServiceProvider");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

// Get approved service providers for residents
router.get("/", verifyToken, async (req, res) => {
  try {
    const providers = await ServiceProvider.find({
      isApproved: true,
      availability: { $ne: "Unavailable" },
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
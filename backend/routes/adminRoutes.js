const express = require("express");
const Resident = require("../models/Resident");
const ServiceProvider = require("../models/ServiceProvider");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const {
  verifyToken,
  verifyAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

// ADD RESIDENT TO OFFICIAL LIST
router.post(
  "/residents",
  verifyToken,
  verifyAdmin,
  async (req, res) => {
  try {
    const {
  name,
  email,
  phone,
  society,
  block,
  floor,
  flatNumber,
} = req.body;

    if (
  !name ||
  !email ||
  !society ||
  !block ||
  floor === "" ||
  floor === undefined ||
  !Number.isInteger(Number(floor)) ||
  Number(floor) < 0 ||
  !flatNumber
) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required resident details",
      });
    }

    const existingResident = await Resident.findOne({
      email: email.trim().toLowerCase(),
      society: society.trim(),
      block: block.trim(),
      flatNumber: flatNumber.trim(),
    });

    if (existingResident) {
      return res.status(409).json({
        success: false,
        message: "Resident already exists in the official list",
      });
    }

    const resident = await Resident.create({
  name: name.trim(),
  email: email.trim().toLowerCase(),
  phone,
  society: society.trim(),
  block: block.trim(),
  floor: Number(floor),
  flatNumber: flatNumber.trim(),
});

    return res.status(201).json({
      success: true,
      message: "Resident added to official list",
      resident,
    });
  } catch (error) {
    console.error("Add resident error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not add resident",
    });
  }
});
// GET ALL OFFICIAL RESIDENTS
router.get("/residents", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const residents = await Resident.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: residents.length,
      residents,
    });
  } catch (error) {
    console.error("Fetch residents error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch residents",
    });
  }
});
// DELETE RESIDENT FROM OFFICIAL LIST
router.delete("/residents/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const resident = await Resident.findByIdAndDelete(req.params.id);

    if (!resident) {
      return res.status(404).json({
        success: false,
        message: "Resident not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resident removed from official list",
    });
  } catch (error) {
    console.error("Delete resident error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not remove resident",
    });
  }
});
// ADD SERVICE PROVIDER
router.post("/providers", verifyToken, verifyAdmin, async (req, res) => {
  let provider = null;

  try {
    const {
      name,
      email,
      phone,
      serviceCategory,
      experience,
      description,
      society,
    } = req.body;

    if (
      !name || !email || !phone || !serviceCategory ||
      experience === undefined || !description || !society
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required provider details",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const temporaryPassword =
      require("crypto").randomBytes(12).toString("hex");

    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

    provider = await ServiceProvider.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      serviceCategory,
      experience,
      description: description.trim(),
      society: society.trim(),
      isApproved: true,
    });

    const providerUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "provider",
      providerProfile: provider._id,
    });

    return res.status(201).json({
      success: true,
      message: "Provider profile and login account created successfully",
      provider,
      providerUser: {
  id: providerUser._id,
  email: providerUser.email,
  role: providerUser.role,
  temporaryPassword,
},
    });
  } catch (error) {
    if (provider) {
      await ServiceProvider.findByIdAndDelete(provider._id);
    }

    console.error("Add provider error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not add service provider",
    });
  }
});

// GET ALL SERVICE PROVIDERS
router.get("/providers", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const providers = await ServiceProvider.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: providers.length,
      providers,
    });
  } catch (error) {
    console.error("Fetch providers error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch service providers",
    });
  }
});
// UPDATE SERVICE PROVIDER
router.put("/providers/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "email",
      "phone",
      "serviceCategory",
      "experience",
      "description",
      "society",
      "availability",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.email) {
      updates.email = updates.email.trim().toLowerCase();
    }

    const provider = await ServiceProvider.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Service provider not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service provider updated successfully",
      provider,
    });
  } catch (error) {
    console.error("Update provider error:", error);

    return res.status(400).json({
      success: false,
      message: "Could not update service provider",
    });
  }
});
// DELETE SERVICE PROVIDER
router.delete("/providers/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const provider = await ServiceProvider.findByIdAndDelete(req.params.id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Service provider not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service provider deleted successfully",
    });
  } catch (error) {
    console.error("Delete provider error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not delete service provider",
    });
  }
});
module.exports = router;
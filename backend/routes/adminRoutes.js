
const express = require("express");
const Resident = require("../models/Resident");
const ServiceProvider = require("../models/ServiceProvider");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const {
  encryptPassword,
  decryptPassword,
} = require("../utils/passwordEncryption");

const {
  verifyToken,
  verifyAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ADD RESIDENT

router.put("/residents/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      society,
      block,
      floor,
      flatNumber,
      password,
    } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !society?.trim() ||
      !block?.trim() ||
      floor === "" ||
      floor === undefined ||
      !Number.isInteger(Number(floor)) ||
      Number(floor) < 0 ||
      !flatNumber?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required resident details.",
      });
    }

    if (password && password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const resident = await Resident.findById(req.params.id);

    if (!resident) {
      return res.status(404).json({
        success: false,
        message: "Resident not found.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const duplicateResident = await Resident.findOne({
      email: normalizedEmail,
      society: society.trim(),
      block: block.trim(),
      flatNumber: flatNumber.trim(),
      _id: { $ne: resident._id },
    });

    if (duplicateResident) {
      return res.status(409).json({
        success: false,
        message: "This resident already exists.",
      });
    }

    let user = await User.findOne({
      email: resident.email,
      role: "resident",
    });

    if (!user) {
      user = await User.findOne({
        email: normalizedEmail,
        role: "resident",
      });
    }

    if (user) {
      const duplicateUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (duplicateUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already used by another account.",
        });
      }
    } else if (password) {
      const existingAccount = await User.findOne({
        email: normalizedEmail,
      });

      if (existingAccount) {
        return res.status(409).json({
          success: false,
          message: "This email belongs to another account.",
        });
      }
    }

    resident.name = name.trim();
    resident.email = normalizedEmail;
    resident.phone = phone?.trim() || "";
    resident.society = society.trim();
    resident.block = block.trim();
    resident.floor = Number(floor);
    resident.flatNumber = flatNumber.trim();

    await resident.save();

    if (user) {
      user.name = name.trim();
      user.email = normalizedEmail;
      user.phone = phone?.trim() || "";
      user.isVerifiedResident = true;
      user.residence = {
        apartment: society.trim(),
        block: block.trim(),
        floor: Number(floor),
        roomNumber: flatNumber.trim(),
      };

      if (password) {
        user.password = await bcrypt.hash(password, 10);
        user.passwordEncrypted = encryptPassword(password);
      }

      await user.save();
    } else if (password) {
      await User.create({
        name: name.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || "",
        password: await bcrypt.hash(password, 10),
        passwordEncrypted: encryptPassword(password),
        role: "resident",
        isVerifiedResident: true,
        residence: {
          apartment: society.trim(),
          block: block.trim(),
          floor: Number(floor),
          roomNumber: flatNumber.trim(),
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resident and login details updated successfully.",
      resident,
    });
  } catch (error) {
    console.error("Edit resident error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update resident.",
    });
  }
});


// GET ALL OFFICIAL RESIDENTS
router.get("/residents", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const residents = await Resident.find().sort({ createdAt: -1 });

    const emails = residents.map((resident) => resident.email);

    const users = await User.find({
      email: { $in: emails },
      role: "resident",
    }).select("+passwordEncrypted email");

    const userMap = new Map(
      users.map((user) => [user.email, user])
    );

    const residentsWithPasswords = residents.map((resident) => {
      const user = userMap.get(resident.email);

      return {
        ...resident.toObject(),
        loginPassword: user?.passwordEncrypted
          ? decryptPassword(user.passwordEncrypted)
          : "Not set",
      };
    });

    return res.status(200).json({
      success: true,
      count: residentsWithPasswords.length,
      residents: residentsWithPasswords,
    });
  } catch (error) {
    console.error("Fetch residents error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch residents.",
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
        message: "Resident not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resident removed from official list.",
    });
  } catch (error) {
    console.error("Delete resident error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not remove resident.",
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
      password,
    } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !serviceCategory ||
      experience === undefined ||
      !description?.trim() ||
      !password ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide all required provider details and a password of at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    provider = await ServiceProvider.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      serviceCategory,
      experience,
      description: description.trim(),
      isApproved: true,
    });

    const providerUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      passwordEncrypted: encryptPassword(password),
      role: "provider",
      providerProfile: provider._id,
    });

    return res.status(201).json({
      success: true,
      message: "Provider profile and login account created successfully.",
      provider,
      providerUser: {
        id: providerUser._id,
        email: providerUser.email,
        role: providerUser.role,
      },
    });
  } catch (error) {
    if (provider) {
      await ServiceProvider.findByIdAndDelete(provider._id);
    }

    console.error("Add provider error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not add service provider.",
    });
  }
});

// GET ALL SERVICE PROVIDERS
router.get("/providers", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const providers = await ServiceProvider.find().sort({
      createdAt: -1,
    });

    const providerIds = providers.map((provider) => provider._id);

    const users = await User.find({
      providerProfile: { $in: providerIds },
      role: "provider",
    }).select("+passwordEncrypted email providerProfile");

    const userMap = new Map(
      users.map((user) => [
        user.providerProfile.toString(),
        user,
      ])
    );

    const providersWithPasswords = providers.map((provider) => {
      const user = userMap.get(provider._id.toString());

      return {
        ...provider.toObject(),
        loginPassword: user?.passwordEncrypted
          ? decryptPassword(user.passwordEncrypted)
          : "Not set",
      };
    });

    return res.status(200).json({
      success: true,
      count: providersWithPasswords.length,
      providers: providersWithPasswords,
    });
  } catch (error) {
    console.error("Fetch providers error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch service providers.",
    });
  }
});

// UPDATE SERVICE PROVIDER
router.put("/providers/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      serviceCategory,
      experience,
      description,
      availability,
      password,
    } = req.body;

    if (password && password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const provider = await ServiceProvider.findById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Service provider not found.",
      });
    }

    const user = await User.findOne({
      providerProfile: provider._id,
      role: "provider",
    });

    const normalizedEmail = email
      ? email.trim().toLowerCase()
      : provider.email;

    const duplicateProvider = await ServiceProvider.findOne({
      email: normalizedEmail,
      _id: { $ne: provider._id },
    });

    if (duplicateProvider) {
      return res.status(409).json({
        success: false,
        message: "This email is already used by another provider.",
      });
    }

    if (user) {
      const duplicateUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (duplicateUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already used by another account.",
        });
      }
    }

    if (name !== undefined) provider.name = name;
    if (email !== undefined) provider.email = normalizedEmail;
    if (phone !== undefined) provider.phone = phone;
    if (serviceCategory !== undefined) {
      provider.serviceCategory = serviceCategory;
    }
    if (experience !== undefined) provider.experience = experience;
    if (description !== undefined) provider.description = description;
    if (availability !== undefined) {
      provider.availability = availability;
    }

    await provider.save();

    if (user) {
      user.name = provider.name;
      user.email = provider.email;

      if (password) {
        user.password = await bcrypt.hash(password, 10);
        user.passwordEncrypted = encryptPassword(password);
      }

      await user.save();
    }

    return res.status(200).json({
      success: true,
      message: "Service provider updated successfully.",
      provider,
    });
  } catch (error) {
    console.error("Update provider error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update service provider.",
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
        message: "Service provider not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service provider deleted successfully.",
    });
  } catch (error) {
    console.error("Delete provider error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not delete service provider.",
    });
  }
});

module.exports = router;

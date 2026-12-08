
const express = require("express");
const ServiceRequest = require("../models/ServiceRequest");
const Issue = require("../models/Issue");
const ServiceProvider = require("../models/ServiceProvider");
const Notification = require("../models/Notification");
const { verifyToken } = require("../middleware/authMiddleware");
const User = require("../models/User");


const router = express.Router();

// RESIDENT: Create a request with up to 3 preferred providers
router.post("/", verifyToken, async (req, res) => {
  try {
    const { issueId, providerIds } = req.body;

    if (req.user.role !== "resident" || !req.user.isVerifiedResident) {
      return res.status(403).json({
        success: false,
        message: "Only verified residents can create service requests.",
      });
    }

    if (
      !issueId ||
      !Array.isArray(providerIds) ||
      providerIds.length < 1 ||
      providerIds.length > 3 ||
      new Set(providerIds).size !== providerIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Select 1 to 3 different providers in priority order.",
      });
    }

    const issue = await Issue.findOne({
      _id: issueId,
      reportedBy: req.user._id,
      status: { $ne: "Resolved" },
    });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found or does not belong to you.",
      });
    }

    const existingRequest = await ServiceRequest.findOne({
      issue: issueId,
      resident: req.user._id,
      status: {
        $in: ["Pending", "Waiting for Provider", "Accepted"],
      },
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: "You already have an active service request for this issue.",
      });
    }

    const providers = await ServiceProvider.find({
      _id: { $in: providerIds },
      isApproved: true,
      availability: "Available",
    });

    if (providers.length !== providerIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected providers are unavailable.",
      });
    }

    const preferredProviders = providerIds.map((id, index) => ({
      provider: id,
      priority: index + 1,
      status: index === 0 ? "Pending" : "Not Contacted",
    }));

    const request = await ServiceRequest.create({
  issue: issueId,
  resident: req.user._id,
  preferredProviders,
  currentProvider: providerIds[0],
  status: "Waiting for Provider",
});

const providerUser = await User.findOne({
  providerProfile: providerIds[0],
  role: "provider",
});

if (providerUser) {
  await Notification.create({
    recipient: providerUser._id,
    serviceRequest: request._id,
    message: "You have received a new service request. Please check your provider dashboard.",
    type: "New Request",
  });
}

    res.status(201).json({
      success: true,
      message: "Service request sent to your first-choice provider.",
      request,
    });
  } catch (error) {
    console.error("Create service request error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create service request.",
    });
  }
});

// PROVIDER: View incoming service requests
router.get("/provider/incoming", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "provider" || !req.user.providerProfile) {
      return res.status(403).json({
        success: false,
        message: "Only service providers can view incoming requests.",
      });
    }

    const providerId = String(
  req.user.providerProfile?._id || req.user.providerProfile
);

    const requests = await ServiceRequest.find({
      currentProvider: providerId,
      status: "Waiting for Provider",
      preferredProviders: {
        $elemMatch: {
          provider: providerId,
          status: "Pending",
        },
      },
    })
      .populate("issue")
      .populate("resident", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error("Fetch incoming requests error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch incoming requests.",
    });
  }
});


// PROVIDER: Accept or deny a service request
router.patch("/:requestId/respond", verifyToken, async (req, res) => {
  try {
    const { decision } = req.body;

    if (req.user.role !== "provider" || !req.user.providerProfile) {
      return res.status(403).json({
        success: false,
        message: "Only registered service providers can respond to requests.",
      });
    }

    if (!["Accepted", "Denied"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be Accepted or Denied.",
      });
    }

    const request = await ServiceRequest.findById(req.params.requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Service request not found.",
      });
    }

    if (
      String(request.currentProvider) !==
      String(req.user.providerProfile)
    ) {
      return res.status(403).json({
        success: false,
        message: "This request is not assigned to your provider account.",
      });
    }

    const current = request.preferredProviders.find(
      (item) =>
        String(item.provider) === String(request.currentProvider)
    );

    if (!current || current.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "This request has already been answered.",
      });
    }

    current.status = decision;
    current.respondedAt = new Date();

    const respondingProvider = await ServiceProvider.findById(
      request.currentProvider
    ).select("name");

    const providerName =
      respondingProvider?.name || "A service provider";

    // PROVIDER ACCEPTS
    if (decision === "Accepted") {
      request.assignedProvider = request.currentProvider;
      request.status = "Accepted";

      await Issue.findByIdAndUpdate(request.issue, {
        status: "Assigned",
      });
    } 
    // PROVIDER REJECTS
    else {
  const next = request.preferredProviders.find(
    (item) => item.priority > current.priority
  );

  if (next) {
    next.status = "Pending";
    request.currentProvider = next.provider;
    request.status = "Waiting for Provider";

    const nextProviderUser = await User.findOne({
      providerProfile: next.provider,
    });

    if (nextProviderUser) {
      await Notification.create({
        recipient: nextProviderUser._id,
        serviceRequest: request._id,
        message: "You have received a forwarded service request. Please review and respond.",
        type: "New Request",
      });
    }
  } else {
    request.currentProvider = null;
    request.status = "All Providers Declined";
  }
}


    // CREATE RESIDENT NOTIFICATION
    if (decision === "Accepted") {
      await Notification.create({
        recipient: request.resident,
        serviceRequest: request._id,
        message: `${providerName} has accepted your service request and has been assigned to your issue.`,
        type: "Assigned",
      });
    } else {
      const next = request.preferredProviders.find(
        (item) => item.priority > current.priority
      );

      await Notification.create({
        recipient: request.resident,
        serviceRequest: request._id,
        message: next
          ? `${providerName} declined your request. It has been forwarded to your priority ${next.priority} provider.`
          : `${providerName} declined your request. All selected providers have declined.`,
        type: next ? "Rejected" : "All Providers Declined",
      });
    }

    await request.save();

    res.json({
      success: true,
      message:
        decision === "Accepted"
          ? "Request accepted successfully."
          : "Request response recorded.",
      request,
    });
  } catch (error) {
    console.error("Provider response error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to process provider response.",
    });
  }
});
// RESIDENT AND PROVIDER: Get notifications
router.get("/notifications", verifyToken, async (req, res) => {
  try {
    if (!["resident", "provider"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view notifications.",
      });
    }

    const notifications = await Notification.find({
      recipient: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      notifications,
    });
  } catch (error) {
    console.error("Fetch notifications error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch notifications.",
    });
  }
});

// RESIDENT: Mark notification as read
// RESIDENT AND PROVIDER: Mark notification as read
router.patch(
  "/notifications/:notificationId/read",
  verifyToken,
  async (req, res) => {
    try {
      if (!["resident", "provider"].includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to update notifications.",
        });
      }

      const notification = await Notification.findOneAndUpdate(
        {
          _id: req.params.notificationId,
          recipient: req.user._id,
        },
        { isRead: true },
        { new: true }
      );

      if (!notification) {
        return res.status(404).json({
          success: false,
          message: "Notification not found.",
        });
      }

      res.json({
        success: true,
        notification,
      });
    } catch (error) {
      console.error("Mark notification read error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update notification.",
      });
    }
  }
);

// ADMIN: View all service requests
router.get("/admin/all", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can view all service requests.",
      });
    }

    const requests = await ServiceRequest.find()
      .populate("resident", "name email phone residence")
      .populate("issue", "title category description location status")
      .populate("preferredProviders.provider", "name email phone serviceCategory")
      .populate("currentProvider", "name email phone serviceCategory")
      .populate("assignedProvider", "name email phone serviceCategory")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error("Admin service requests error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch service requests.",
    });
  }
});

module.exports = router;

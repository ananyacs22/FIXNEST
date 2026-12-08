
const express = require("express");
const router = express.Router();

const Issue = require("../models/Issue");
const Resident = require("../models/Resident");
const { auth, adminOnly } = require("../middleware/auth");
const upload = require("../middleware/upload");
const User = require("../models/User");

// ==================================
// CREATE ISSUE WITH IMAGE
// ==================================
router.post("/", auth, (req, res, next) => {
  upload.single("image")(req, res, async (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.log("Uploaded file:", req.file);
    console.log("Form data:", req.body);

    try {
      const loggedInUser = await User.findById(req.user.id);

      if (
        !loggedInUser ||
        loggedInUser.role !== "resident" ||
        !loggedInUser.isVerifiedResident
      ) {
        return res.status(403).json({
          success: false,
          message: "Only verified residents can report issues.",
        });
      }

      const residentAddress = loggedInUser.residence;

     

      const { title, description, category } = req.body;

      const existingIssue = await Issue.findOne({
        category,
        "location.apartment": residentAddress.apartment,
        "location.block": residentAddress.block,
        "location.floor": residentAddress.floor,
        "location.roomNumber": residentAddress.roomNumber,
        status: { $ne: "Resolved" },
      });

      if (existingIssue) {
        return res.status(409).json({
          success: false,
          duplicate: true,
          message: "A similar unresolved issue already exists at this location.",
          issue: existingIssue,
        });
      }

      const issue = new Issue({
        reportedBy: req.user.id,
        reporterDetails: {
          name: loggedInUser.name,
          email: loggedInUser.email,
          phone: loggedInUser.phone,
        },
        title,
        description,
        category,
        location: {
          apartment: residentAddress.apartment,
          block: residentAddress.block,
          floor: residentAddress.floor,
          roomNumber: residentAddress.roomNumber,
        },
        image: req.file ? `/uploads/${req.file.filename}` : "",
      });

      const savedIssue = await issue.save();

      res.status(201).json({
        success: true,
        message: "Issue reported successfully",
        issue: savedIssue,
      });
    } catch (error) {
      console.error("Create issue error:", error);

      res.status(400).json({
        success: false,
        message: "Failed to report issue",
        error: error.message,
      });
    }
  });
});

// ==================================
// GET ALL ISSUES
// ==================================
// ==================================
// GET ALL ISSUES - ADMIN VIEW
// ==================================
router.get("/", auth, async (req, res) => {
  try {
    let query = Issue.find();

    if (req.user.role === "admin") {
      // Admins can see the resident's verified details
      query = query.populate(
        "reportedBy",
        "name email phone residence"
      );
    } else if (req.user.role === "resident") {
      // Residents can see community issues, but not personal details
      query = query.select("-reportedBy");
    } else {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const issues = await query.sort({ createdAt: -1 });

if (req.user.role === "admin") {
  for (const issue of issues) {
    if (issue.reportedBy) {
      const officialResident = await Resident.findOne({
  email: issue.reportedBy.email,
  society: issue.reportedBy.residence?.apartment,
  block: issue.reportedBy.residence?.block,
  flatNumber: issue.reportedBy.residence?.roomNumber,
});

      if (officialResident) {
        issue.set(
          "reportedBy.phone",
          officialResident.phone || ""
        );

        issue.set("reportedBy.residence", {
  apartment: officialResident.society,
  block: officialResident.block,
  floor: officialResident.floor,
  roomNumber: officialResident.flatNumber,
});
      }
    }
  }
}

    res.status(200).json({
      success: true,
      issues,
    });
  } catch (error) {
    console.error("Get issues error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch issues",
    });
  }
});
// ==================================
// GET ALL ISSUES REPORTED BY LOGGED-IN RESIDENT
// ==================================
router.get("/my", auth, async (req, res) => {
  try {
    if (req.user.role !== "resident") {
      return res.status(403).json({
        success: false,
        message: "Only residents can access their reports",
      });
    }

    const issues = await Issue.find({
      reportedBy: req.user.id,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: issues.length,
      issues,
    });
  } catch (error) {
    console.error("Get my reports error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch your reports",
    });
  }
});




  // ==================================
// GET MY UNRESOLVED ISSUES
// ==================================
router.get("/my/unresolved", auth, async (req, res) => {
  try {
    const issues = await Issue.find({
      reportedBy: req.user.id,
      status: { $ne: "Resolved" },
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      issues,
    });
  } catch (error) {
    console.error("Get my unresolved issues error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch your unresolved issues",
    });
  }
});

// ==================================
// UPVOTE ISSUE - ONE VOTE PER USER
// ==================================
router.patch("/:id/upvote", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const updatedIssue = await Issue.findOneAndUpdate(
      {
        _id: req.params.id,
        upvotedBy: { $ne: userId },
      },
      {
        $addToSet: { upvotedBy: userId },
        $inc: { upvotes: 1 },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedIssue) {
      const issueExists = await Issue.exists({
        _id: req.params.id,
      });

      if (!issueExists) {
        return res.status(404).json({
          success: false,
          message: "Issue not found",
        });
      }

      return res.status(409).json({
        success: false,
        message: "You have already upvoted this issue",
      });
    }

    res.status(200).json({
      success: true,
      message: "Upvote successful",
      issue: updatedIssue,
    });
  } catch (error) {
    console.error("Upvote error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upvote issue",
    });
  }
});

// ==================================
// UPDATE STATUS - ADMIN ONLY
// ==================================
router.patch("/:id/status", auth, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Reported",
      "Verified",
      "Assigned",
      "In Progress",
      "Resolved",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

router.patch("/:id/status", auth, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Reported",
      "Verified",
      "Assigned",
      "In Progress",
      "Resolved",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found",
      });
    }

    const previousStatus = issue.status;

    if (previousStatus === status) {
      return res.status(200).json({
        success: true,
        message: "Issue status is already up to date",
        issue,
      });
    }

    issue.status = status;
    await issue.save();

    if (["Assigned", "In Progress", "Resolved"].includes(status)) {
      const Notification = require("../models/Notification");

      const messages = {
        Assigned: "Your reported issue has been assigned to a service provider.",
        "In Progress": "Work has started on your reported issue.",
        Resolved: "Your reported issue has been resolved.",
      };

      await Notification.create({
        recipient: issue.reportedBy,
        issue: issue._id,
        message: messages[status],
        type: status,
      });
    }

    res.status(200).json({
      success: true,
      message: "Issue status updated successfully",
      issue,
    });
  } catch (error) {
    console.error("Update status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update issue status",
    });
  }
});


    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Issue status updated successfully",
      issue,
    });
  } catch (error) {
    console.error("Update status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update issue status",
    });
  }
});

module.exports = router;

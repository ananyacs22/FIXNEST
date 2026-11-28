
const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const serviceRequestSchema = new mongoose.Schema(
  {
    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Issue",
      required: true,
    },

    resident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    preferredProviders: [
      {
        provider: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "ServiceProvider",
          required: true,
        },
        priority: {
          type: Number,
          required: true,
          min: 1,
          max: 3,
        },
        status: {
          type: String,
          enum: ["Pending", "Accepted", "Denied", "Not Contacted"],
          default: "Not Contacted",
        },
        respondedAt: {
          type: Date,
          default: null,
        },
      },
    ],

    currentProvider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceProvider",
      default: null,
    },

    assignedProvider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceProvider",
      default: null,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Waiting for Provider",
        "Accepted",
        "All Providers Declined",
        "Completed",
        "Cancelled",
      ],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ServiceRequest", serviceRequestSchema);

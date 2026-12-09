const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },
    passwordEncrypted: {
  type: String,
  select: false,
},
    role: {
      type: String,
      enum: ["resident", "provider", "admin"],
      default: "resident",
    },
    providerProfile: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "ServiceProvider",
  default: null,
},
    isVerifiedResident: {
  type: Boolean,
  default: false,
},

    phone: {
      type: String,
    },
    residence: {
  apartment: {
    type: String,
    trim: true,
  },
  block: {
    type: String,
    trim: true,
  },
  floor: {
    type: Number,
  },
  roomNumber: {
    type: String,
    trim: true,
  },
},

    trustScore: {
      type: Number,
      default: 50,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
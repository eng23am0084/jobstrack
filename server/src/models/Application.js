const mongoose = require("mongoose");

const statuses = ["Wishlist", "Applied", "Interview", "Offer", "Rejected"];

function isHttpUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company is required"],
      trim: true,
      maxlength: [100, "Company cannot exceed 100 characters"],
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      trim: true,
      maxlength: [100, "Role cannot exceed 100 characters"],
    },
    status: {
      type: String,
      enum: {
        values: statuses,
        message: "Invalid status",
      },
      default: "Applied",
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    jobUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: isHttpUrl,
        message: "Job URL must start with http:// or https://",
      },
    },
    salary: {
      type: Number,
      default: undefined,
      min: [0, "Salary cannot be negative"],
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      default: undefined,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);

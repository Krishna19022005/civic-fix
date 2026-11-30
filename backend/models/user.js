const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must have at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      maxlength: [254, "Email cannot exceed 254 characters"],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    // Store a password hash, never a plaintext password.
    password: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },

    phone: {
      type: String,
      trim: true,
      maxlength: [30, "Phone number cannot exceed 30 characters"],
    },

    role: {
      type: String,
      enum: {
        values: ["citizen", "admin", "officer"],
        message: "Role must be citizen, admin, or officer",
      },
      default: "citizen",
      required: true,
    },

    // Used when a user belongs to a department, normally an officer.
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

// An actual MongoDB index enforces unique email addresses.
userSchema.index({ email: 1 }, { unique: true });

// Supports finding officers within a department.
userSchema.index({ department: 1, role: 1 });

module.exports = mongoose.model("User", userSchema);
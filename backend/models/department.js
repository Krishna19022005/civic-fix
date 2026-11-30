const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Department name is required"],
      trim: true,
      minlength: [2, "Name must have at least 2 characters"],
      maxlength: [120, "Name cannot exceed 120 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },

    // Examples: "pothole", "damaged road".
    categories: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          minlength: 1,
          maxlength: 100,
        },
      ],
      default: [],
    },

    // Optional reference to a department head.
    head: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "departments",
  }
);

departmentSchema.index({ name: 1 }, { unique: true });
departmentSchema.index({ categories: 1, isActive: 1 });

module.exports = mongoose.model("Department", departmentSchema);
const mongoose = require("mongoose");
const { randomUUID } = require("node:crypto");

const COMPLAINT_STATUSES = [
  "pending",
  "in_progress",
  "resolved",
];

// A GeoJSON point. Coordinate order is [longitude, latitude].
const pointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
      default: "Point",
    },

    coordinates: {
      type: [Number],
      required: [true, "Coordinates are required"],
      validate: {
        validator(value) {
          return (
            Array.isArray(value) &&
            value.length === 2 &&
            value.every(Number.isFinite) &&
            value[0] >= -180 &&
            value[0] <= 180 &&
            value[1] >= -90 &&
            value[1] <= 90
          );
        },
        message:
          "Coordinates must be [longitude, latitude] within valid ranges",
      },
    },
  },
  {
    _id: false,
  }
);

const locationSchema = new mongoose.Schema(
  {
    address: {
      type: String,
      trim: true,
      maxlength: [500, "Address cannot exceed 500 characters"],
      default: "",
    },

    point: {
      type: pointSchema,
      required: [true, "Location point is required"],
    },
  },
  {
    _id: false,
  }
);

const complaintSchema = new mongoose.Schema(
  {
    // Public tracking ID, separate from MongoDB's _id.
    complaintId: {
      type: String,
      required: true,
      default: () => `CF-${randomUUID()}`,
      immutable: true,
    },

    title: {
      type: String,
      required: [true, "Complaint title is required"],
      trim: true,
      minlength: [3, "Title must have at least 3 characters"],
      maxlength: [200, "Title cannot exceed 200 characters"],
    },

    description: {
      type: String,
      required: [true, "Complaint description is required"],
      trim: true,
      minlength: [10, "Description must have at least 10 characters"],
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },

    category: {
      type: String,
      required: [true, "Complaint category is required"],
      trim: true,
      lowercase: true,
      maxlength: [100, "Category cannot exceed 100 characters"],
    },

    // Store image URLs, for example Cloudinary URLs, not image files.
    images: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 2048,
        },
      ],
      default: [],
    },

    location: {
      type: locationSchema,
      required: [true, "Complaint location is required"],
    },

    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Citizen is required"],
    },

    // Null until the complaint is routed to a department.
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
    },

    // Optional officer assignment.
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    status: {
      type: String,
      enum: {
        values: COMPLAINT_STATUSES,
        message: "Invalid complaint status",
      },
      default: "pending",
      required: true,
    },

    // Optional URL for evidence of resolution.
    resolvedImage: {
      type: String,
      trim: true,
      maxlength: [2048, "Image URL cannot exceed 2048 characters"],
      default: "",
    },

    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "complaints",
  }
);

complaintSchema.index({ complaintId: 1 }, { unique: true });

// Index the complete GeoJSON point for geographic searches.
complaintSchema.index({ "location.point": "2dsphere" });

// Indexes for common citizen and dashboard queries.
complaintSchema.index({ citizen: 1, createdAt: -1 });
complaintSchema.index({ department: 1, status: 1, createdAt: -1 });
complaintSchema.index({ category: 1, createdAt: -1 });
complaintSchema.index({ assignedTo: 1, status: 1 });

const Complaint = mongoose.model("Complaint", complaintSchema);

module.exports = Complaint;
module.exports.COMPLAINT_STATUSES = COMPLAINT_STATUSES;
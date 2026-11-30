const mongoose = require("mongoose");
const { COMPLAINT_STATUSES } = require("./Complaint");

const complaintHistorySchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Complaint",
      required: [true, "Complaint reference is required"],
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User who made the update is required"],
    },

    // Null is suitable for the initial submission event.
    previousStatus: {
      type: String,
      enum: [...COMPLAINT_STATUSES, null],
      default: null,
    },

    newStatus: {
      type: String,
      enum: {
        values: COMPLAINT_STATUSES,
        message: "Invalid new status",
      },
      required: [true, "New status is required"],
    },

    message: {
      type: String,
      trim: true,
      maxlength: [2000, "Message cannot exceed 2000 characters"],
      default: "",
    },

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
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
    collection: "complainthistories",
  }
);

complaintHistorySchema.index({ complaint: 1, createdAt: 1 });

module.exports = mongoose.model(
  "ComplaintHistory",
  complaintHistorySchema
);
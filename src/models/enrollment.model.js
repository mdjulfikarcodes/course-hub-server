import mongoose from "mongoose";

export const ENROLLMENT_STATUSES = [
  "pending",
  "active",
  "completed",
  "cancelled",
];

const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Student is required."],
      index: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Course is required."],
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ENROLLMENT_STATUSES,
        message: "Status must be pending, active, completed or cancelled.",
      },
      default: "pending",
      index: true,
    },
    enrolledAt: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// A student can enroll in the same course only once.
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

// Indexes for student lists, course lists and admin filters.
enrollmentSchema.index({ student: 1, status: 1, createdAt: -1 });
enrollmentSchema.index({ course: 1, status: 1, createdAt: -1 });

export const Enrollment = mongoose.model("Enrollment", enrollmentSchema);

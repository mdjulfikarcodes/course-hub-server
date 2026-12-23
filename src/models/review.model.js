import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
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
    rating: {
      type: Number,
      required: [true, "Rating is required."],
      min: [1, "Rating cannot be lower than 1."],
      max: [5, "Rating cannot be higher than 5."],
      validate: {
        validator: (value) => Number.isFinite(value),
        message: "Rating must be a valid number.",
      },
    },
    comment: {
      type: String,
      required: [true, "Comment is required."],
      trim: true,
      minlength: [5, "Comment must be at least 5 characters."],
      maxlength: [1000, "Comment cannot be longer than 1000 characters."],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// A student can review each course only once.
reviewSchema.index({ student: 1, course: 1 }, { unique: true });

// Indexes for course review lists and rating sorts.
reviewSchema.index({ course: 1, createdAt: -1 });
reviewSchema.index({ course: 1, rating: -1 });

export const Review = mongoose.model("Review", reviewSchema);

import mongoose from "mongoose";

export const COURSE_LEVELS = ["beginner", "intermediate", "advanced"];
export const COURSE_STATUSES = ["draft", "published"];

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      minlength: [3, "Title must be at least 3 characters."],
      maxlength: [120, "Title cannot be longer than 120 characters."],
    },
    slug: {
      type: String,
      required: [true, "Slug is required."],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [140, "Slug cannot be longer than 140 characters."],
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug can contain only lowercase letters, numbers and single hyphens.",
      ],
    },
    shortDescription: {
      type: String,
      required: [true, "Short description is required."],
      trim: true,
      minlength: [10, "Short description must be at least 10 characters."],
      maxlength: [240, "Short description cannot be longer than 240 characters."],
    },
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      minlength: [20, "Description must be at least 20 characters."],
      maxlength: [5000, "Description cannot be longer than 5000 characters."],
    },
    thumbnail: {
      type: String,
      trim: true,
      maxlength: [2048, "Thumbnail URL is too long."],
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      trim: true,
      minlength: [2, "Category must be at least 2 characters."],
      maxlength: [60, "Category cannot be longer than 60 characters."],
    },
    level: {
      type: String,
      required: true,
      enum: {
        values: COURSE_LEVELS,
        message: "Level must be beginner, intermediate or advanced.",
      },
      default: "beginner",
    },
    price: {
      type: Number,
      min: [0, "Price cannot be negative."],
      max: [1000000, "Price is too large."],
      default: 0,
      validate: {
        validator: (value) => Number.isFinite(value),
        message: "Price must be a valid number.",
      },
    },
    duration: {
      type: String,
      trim: true,
      maxlength: [100, "Duration cannot be longer than 100 characters."],
      default: "",
    },
    language: {
      type: String,
      trim: true,
      maxlength: [50, "Language cannot be longer than 50 characters."],
      default: "English",
    },
    requirements: {
      type: [String],
      default: [],
    },
    learningOutcomes: {
      type: [String],
      default: [],
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Instructor is required."],
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: COURSE_STATUSES,
        message: "Status must be draft or published.",
      },
      default: "draft",
      index: true,
    },
    rating: {
      type: Number,
      min: [0, "Rating cannot be negative."],
      max: [5, "Rating cannot be higher than 5."],
      default: 0,
    },
    enrollmentCount: {
      type: Number,
      min: [0, "Enrollment count cannot be negative."],
      default: 0,
      validate: {
        validator: (value) => Number.isInteger(value),
        message: "Enrollment count must be a whole number.",
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Indexes for the public course list and default filters.
courseSchema.index({ status: 1, category: 1, level: 1, price: 1, createdAt: -1 });
courseSchema.index({ instructor: 1, createdAt: -1 });

export const Course = mongoose.model("Course", courseSchema);

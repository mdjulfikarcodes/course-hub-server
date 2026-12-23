import mongoose from "mongoose";

// Read-only model for the Better Auth "user" collection.
// The backend uses it only to populate safe user fields in API responses.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    image: { type: String, default: "" },
    role: {
      type: String,
      enum: ["student", "instructor", "admin"],
    },
  },
  {
    collection: "user",
    strict: false,
    timestamps: false,
    versionKey: false,
  },
);

export const User = mongoose.model("User", userSchema);

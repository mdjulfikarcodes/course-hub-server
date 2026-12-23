import mongoose from "mongoose";

export const USER_ROLES = ["student", "instructor", "admin"];
export const USER_STATUSES = ["active", "suspended"];

// Read-only model for the Better Auth "user" collection.
// The backend uses it only to populate safe user fields in API responses
// and to update the server-owned role and status fields.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    image: { type: String, default: "" },
    role: {
      type: String,
      enum: USER_ROLES,
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: "active",
    },
    createdAt: { type: Date },
    updatedAt: { type: Date },
  },
  {
    collection: "user",
    strict: false,
    timestamps: false,
    versionKey: false,
  },
);

export const User = mongoose.model("User", userSchema);

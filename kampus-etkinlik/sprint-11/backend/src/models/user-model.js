import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Düz parola asla saklanmaz: bcrypt hash'i
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      // passwordHash ve __v hiçbir yanıta sızmasın
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model("User", userSchema);

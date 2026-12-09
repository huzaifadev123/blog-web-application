import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Name too short"],
      maxlength: [80, "Name too long"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false, // Queries mein by default password na aaye
    },
    role: {
      type: String,
      enum: ["customer", "owner"],
      default: "customer",
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    // userSchema ke andar
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockoutUntil: {
      type: Date,
      default: null,
    },
    refreshTokens: [
      {
        tokenHash: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
        expiresAt: { type: Date, required: true },
        userAgent: String,
        ip: String,
      },
    ],
  },
  { timestamps: true },
);

// Pre-save hook: password hash karein
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(
    Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
  );
  this.password = await bcrypt.hash(this.password, salt);
});

// Instance method: password compare karein
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model("User", userSchema);

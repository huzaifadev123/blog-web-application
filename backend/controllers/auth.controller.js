import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  getPasswordResetOtp,
  hashPasswordResetOtp,
  verifyPasswordResetOtp,
} from "../utils/passwordReset.js";
import { createPasswordResetMailer } from "../utils/passwordResetMailer.js";
import { isValidProfileImage } from "../validations/profile.validation.js";

const accessSecret = () =>
  process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
const accessExpiry = process.env.JWT_ACCESS_EXPIRES || "15m";
const refreshDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS) || 7;
const maxPasswordResetAttempts = 5;
const passwordResetMessage =
  "If an account exists for that email, a password reset code has been sent.";

const publicUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  phone: user.phone,
  dob: user.dob,
  profileImage: user.profileImage,
});

const createAccessToken = (user) =>
  jwt.sign({ id: user._id }, accessSecret(), { expiresIn: accessExpiry });
const createRefreshToken = (user) =>
  jwt.sign({ id: user._id, type: "refresh" }, accessSecret(), {
    expiresIn: `${refreshDays}d`,
  });

const setRefreshCookie = (res, token) =>
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: refreshDays * 24 * 60 * 60 * 1000,
  });

const clearRefreshCookie = (res) =>
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
  });

const getRefreshToken = (req) =>
  req.headers.cookie
    ?.split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith("refreshToken="))
    ?.slice("refreshToken=".length);

const authResponse = (res, status, user, message) => {
  const accessToken = createAccessToken(user);
  setRefreshCookie(res, createRefreshToken(user));
  res
    .status(status)
    .json(
      new ApiResponse(status, { user: publicUser(user), accessToken }, message),
    );
};


export const register = async (req, res, next) => {
  try {
    const {
      fullName,
      password,
      phone = "",
      dob = null,
      profileImage,
    } = req.body || {};
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    if (typeof fullName !== "string" || fullName.trim().length < 2)
      throw new ApiError(400, "Full name must be at least 2 characters");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw new ApiError(400, "Valid email is required");
    if (typeof password !== "string" || password.length < 6)
      throw new ApiError(400, "Password must be at least 6 characters");
    if (!isValidProfileImage(profileImage))
      throw new ApiError(400, "A valid profile image is required");
    if (typeof phone !== "string")
      throw new ApiError(400, "Phone must be a valid text value");
    if (dob && Number.isNaN(new Date(dob).getTime()))
      throw new ApiError(400, "Date of birth must be valid");
    if (await User.findOne({ email }))
      throw new ApiError(409, "User already exists");
    const user = await User.create({
      fullName: fullName.trim(),
      email,
      password,
      profileImage,
      phone: phone.trim(),
      dob: dob || null,
    });
    authResponse(res, 201, user, "Registration successful");
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password = req.body?.password;
    if (!email || typeof password !== "string")
      throw new ApiError(400, "Email and password are required");
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      throw new ApiError(401, "Invalid email or password");
    authResponse(res, 200, user, "Login successful");
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const token = getRefreshToken(req);
    if (!token) throw new ApiError(401, "No refresh token");
    const decoded = jwt.verify(token, accessSecret());
    if (decoded.type !== "refresh")
      throw new ApiError(401, "Invalid refresh token");
    const user = await User.findById(decoded.id);
    if (!user) throw new ApiError(401, "User not found");
    res.json(
      new ApiResponse(
        200,
        { accessToken: createAccessToken(user), user: publicUser(user) },
        "Token refreshed",
      ),
    );
  } catch (error) {
    next(
      error instanceof ApiError
        ? error
        : new ApiError(401, "Invalid refresh token"),
    );
  }
};

export const logout = async (_req, res) => {
  clearRefreshCookie(res);
  res.json(new ApiResponse(200, null, "Logged out successfully"));
};

export const me = async (req, res) =>
  res.json(new ApiResponse(200, { user: publicUser(req.user) }));

export const updateProfile = async (req, res, next) => {
  try {
    const body = req.body || {};
    const updates = {};

    if (Object.hasOwn(body, "fullName")) {
      if (
        typeof body.fullName !== "string" ||
        body.fullName.trim().length < 2 ||
        body.fullName.trim().length > 80
      )
        throw new ApiError(400, "Full name must be between 2 and 80 characters");
      updates.fullName = body.fullName.trim();
    }

    if (Object.hasOwn(body, "phone")) {
      if (typeof body.phone !== "string")
        throw new ApiError(400, "Phone must be a valid text value");
      updates.phone = body.phone.trim();
    }

    if (Object.hasOwn(body, "dob")) {
      if (
        body.dob !== null &&
        body.dob !== "" &&
        (typeof body.dob !== "string" ||
          Number.isNaN(new Date(body.dob).getTime()))
      )
        throw new ApiError(400, "Date of birth must be valid");
      updates.dob = body.dob || null;
    }

    if (Object.hasOwn(body, "profileImage")) {
      if (!isValidProfileImage(body.profileImage))
        throw new ApiError(400, "A valid profile image is required");
      updates.profileImage = body.profileImage;
    }

    if (Object.keys(updates).length === 0)
      throw new ApiError(400, "At least one profile field must be provided");

    Object.assign(req.user, updates);
    await req.user.save();
    res.json(
      new ApiResponse(200, { user: publicUser(req.user) }, "Profile updated"),
    );
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw new ApiError(400, "Valid email is required");
    const { otp, developmentOnly } = getPasswordResetOtp();
    const mailer = developmentOnly ? null : createPasswordResetMailer();
    const user = await User.findOne({ email });
    if (!user)
      return res.json(new ApiResponse(200, null, passwordResetMessage));

    user.otp = hashPasswordResetOtp(email, otp, accessSecret());
    user.otpExpires = Date.now() + 10 * 60 * 1000;
    user.otpAttempts = 0;
    await user.save();
    if (mailer) {
      try {
        await mailer.sendMail({
          from: process.env.SMTP_FROM,
          to: user.email,
          subject: "Your My Blog password reset code",
          text: `Your password reset code is ${otp}. It expires in 10 minutes.`,
        });
      } catch (error) {
        user.otp = null;
        user.otpExpires = null;
        user.otpAttempts = 0;
        await user.save();
        console.error("Password reset email delivery failed:", error.message);
        throw new ApiError(503, "Unable to deliver password reset email");
      }
    }
    res.json(
      new ApiResponse(
        200,
        developmentOnly ? { developmentOtp: otp } : null,
        developmentOnly ? "Development OTP generated." : passwordResetMessage,
      ),
    );
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body || {};
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    if (
      !normalizedEmail ||
      typeof otp !== "string" ||
      !/^\d{6}$/.test(otp) ||
      typeof newPassword !== "string"
    )
      throw new ApiError(400, "Email, OTP, and new password are required");
    if (newPassword.length < 6)
      throw new ApiError(400, "Password must be at least 6 characters");
    const user = await User.findOneAndUpdate({
      email: normalizedEmail,
      otp: { $ne: null },
      otpExpires: { $gt: new Date() },
      otpAttempts: { $lt: maxPasswordResetAttempts },
    }, {
      $inc: { otpAttempts: 1 },
    }, {
      new: true,
    });
    if (!user || !verifyPasswordResetOtp(
      normalizedEmail,
      otp,
      accessSecret(),
      user.otp,
    ))
      throw new ApiError(400, "Invalid or expired OTP");
    user.password = newPassword;
    user.otp = null;
    user.otpExpires = null;
    user.otpAttempts = 0;
    await user.save();
    res.json(new ApiResponse(200, null, "Password updated successfully"));
  } catch (error) {
    next(error);
  }
};

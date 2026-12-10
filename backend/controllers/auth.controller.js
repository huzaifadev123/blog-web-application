import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const accessSecret = () =>
  process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
const accessExpiry = process.env.JWT_ACCESS_EXPIRES || "15m";
const refreshDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS) || 7;

const publicUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  phone: user.phone,
  dob: user.dob,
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
    const { fullName, password, phone = "", dob = null } = req.body || {};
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

export const forgotPassword = async (req, res, next) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    if (!email) throw new ApiError(400, "Email is required");
    const user = await User.findOne({ email });
    if (!user)
      return res.json(
        new ApiResponse(
          200,
          null,
          "If an account exists, a password reset OTP has been generated.",
        ),
      );
    user.otp = "000000";
    user.otpExpires = Date.now() + 10 * 60 * 1000;
    await user.save();
    res.json(
      new ApiResponse(200, { otp: "000000" }, "OTP generated successfully"),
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
      typeof newPassword !== "string"
    )
      throw new ApiError(400, "Email, OTP, and new password are required");
    if (newPassword.length < 6)
      throw new ApiError(400, "Password must be at least 6 characters");
    const user = await User.findOne({
      email: normalizedEmail,
      otp: "000000",
      otpExpires: { $gt: new Date() },
    });
    if (otp !== "000000" || !user)
      throw new ApiError(400, "Invalid or expired OTP");
    user.password = newPassword;
    user.otp = null;
    user.otpExpires = null;
    await user.save();
    res.json(new ApiResponse(200, null, "Password updated successfully"));
  } catch (error) {
    next(error);
  }
};

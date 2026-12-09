import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new Error("Server authentication is not configured");
  return jwt.sign({ id }, secret, { expiresIn: "7d" });
};

const normalizeEmail = (email) => (
  typeof email === "string" ? email.trim().toLowerCase() : ""
);

export const register = async (req, res) => {
  try {
    const { fullName, password } = req.body || {};
    const email = normalizeEmail(req.body?.email);
    if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
      return res.status(400).json({ message: "Full name must be at least 2 characters" });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Valid email is required" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(409).json({ message: "User already exists" });

    const user = await User.create({ fullName, email, password });
    res.status(201).json({
      success: true,
      user: { _id: user._id, fullName: user.fullName, email: user.email, role: user.role },
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const { password } = req.body || {};
    if (!email || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required" });
    }
    
    const user = await User.findOne({ email });
    
    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        user: { 
          _id: user._id, fullName: user.fullName, email: user.email, 
          role: user.role, phone: user.phone, dob: user.dob 
        },
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    if (!email) return res.status(400).json({ message: "Email is required" });
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: true, message: "If an account exists, a password reset OTP has been generated." });
    }

    user.otp = "000000";
    user.otpExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    res.json({
      success: true,
      message: "OTP generated successfully. Use 000000 to reset password.",
      otp: "000000",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const { otp, newPassword } = req.body || {};
    if (!email || typeof otp !== "string" || typeof newPassword !== "string") {
      return res.status(400).json({ message: "Email, OTP, and new password are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    if (otp !== "000000") {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }
    
    const user = await User.findOne({
      email,
      otp: "000000",
      otpExpires: { $gt: new Date() },
    });

    if (!user) return res.status(400).json({ message: "Invalid or expired OTP" });

    user.password = newPassword;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
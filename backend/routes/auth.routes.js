import express from "express";
import {
  register,
  login,
  refresh,
  logout,
  me,
  updateProfile,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { rateLimit } from "express-rate-limit";
import { ApiResponse } from "../utils/ApiResponse.js";

const router = express.Router();
const passwordResetRequestLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: new ApiResponse(
    429,
    null,
    "Too many password reset requests. Try again later.",
  ),
});
const passwordResetAttemptLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: new ApiResponse(
    429,
    null,
    "Too many password reset attempts. Try again later.",
  ),
});
const loginRequestLimit = rateLimit({
  windowMs: (Number(process.env.LOGIN_LOCKOUT_MINUTES) || 15) * 60 * 1000,
  limit: Number(process.env.LOGIN_MAX_ATTEMPTS) || 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: new ApiResponse(
    429,
    null,
    "Too many login attempts. Try again later.",
  ),
});
const registrationRequestLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: new ApiResponse(
    429,
    null,
    "Too many registration attempts. Try again later.",
  ),
});

router.post("/register", registrationRequestLimit, register);
router.post("/login", loginRequestLimit, login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", protect, me);
router.put("/me", protect, updateProfile);
router.post("/forgot-password", passwordResetRequestLimit, forgotPassword);
router.post("/reset-password", passwordResetAttemptLimit, resetPassword);

export default router;

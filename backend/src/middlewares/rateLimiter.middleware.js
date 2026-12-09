import rateLimit from "express-rate-limit";
import { ApiError } from "../utils/ApiError.js";

export const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,                    // 5 registration attempts per IP
  handler: (req, res, next, options) => {
    next(
      new ApiError(
        options.statusCode,
        "Too many registration attempts. Try again after 15 minutes."
      )
    );
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  handler: (req, res, next, options) => {
    next(
      new ApiError(
        options.statusCode,
        "Too many login attempts. Try again after 15 minutes.",
      ),
    );
  },
  standardHeaders: true,
  legacyHeaders: false,
});
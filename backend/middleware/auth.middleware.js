import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";

export { validate } from "./validate.middleware.js";

export const protect = async (req, _, next) => {
  try {
    const authorization = req.headers.authorization;
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : null;

    if (!token) {
      throw new ApiError(401, "Not authorized, no token");
    }

    const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
    if (!secret) {
      throw new ApiError(500, "Server authentication is not configured");
    }

    const decoded = jwt.verify(token, secret);
    req.user = await User.findById(decoded.id).select("-password");
    
    if (!req.user) {
      throw new ApiError(401, "User not found");
    }

    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(401, "Not authorized, token failed"));
  }
};

export const optionalProtect = (req, res, next) => {
  if (!req.headers.authorization) return next();
  return protect(req, res, next);
};

// Role Check: Owner only
export const ownerOnly = (req, res, next) => {
  if (req.user && req.user.role === "owner") {
    return next();
  }
  next(new ApiError(403, "Access denied. Owner only."));
};

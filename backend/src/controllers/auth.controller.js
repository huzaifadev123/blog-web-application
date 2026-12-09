import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import bcrypt from "bcryptjs";
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from "../utils/jwt.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const registerUser = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      password,
      role = "customer",
      isEmailVerified = false,
    } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new ApiError(409, "An account with this email already exists.");
    }

    const user = await User.create({
      fullName,
      email,
      password,
      role,
      isEmailVerified,
    });

    const response = new ApiResponse(
      201,
      {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
      "Registration successful. Please verify your email.",
    );

    return res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

const DUMMY_HASH = bcrypt.hashSync(
  "timingSafeDummyPassword123!",
  Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
);

const REFRESH_COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/api/auth", // Send only auth Routes
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.validated;

    const user = await User.findOne({ email }).select("+password");

    const isValid = user
      ? await user.comparePassword(password)
      : await bcrypt.compare(password, DUMMY_HASH);

    if (user?.lockoutUntil && user.lockoutUntil > new Date()) {
      const minutesLeft = Math.ceil((user.lockoutUntil - Date.now()) / 60000);
      throw new ApiError(
        423,
        `Account locked. Try again in ${minutesLeft} minute(s).`,
      );
    }

    if (!user || !isValid) {
      if (user) {
        user.failedLoginAttempts += 1;

        const maxAttempts = Number(process.env.LOGIN_MAX_ATTEMPTS) || 5;
        if (user.failedLoginAttempts >= maxAttempts) {
          user.lockoutUntil = new Date(
            Date.now() +
              (Number(process.env.LOGIN_LOCKOUT_MINUTES) || 15) * 60 * 1000,
          );
          user.failedLoginAttempts = 0; // Reset counter for after unlock
        }
        await user.save({ validateBeforeSave: false });
      }

      throw new ApiError(401, "Invalid email or password.");
    }

    user.failedLoginAttempts = 0;
    user.lockoutUntil = null;

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashToken(refreshToken);

    const refreshDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS) || 7;

    user.refreshTokens.push({
      tokenHash: refreshTokenHash,
      expiresAt: new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000),
      userAgent: req.get("user-agent") || "unknown",
      ip: req.ip,
    });

    if (user.refreshTokens.length > 5) {
      user.refreshTokens = user.refreshTokens.slice(-5);
    }

    await user.save({ validateBeforeSave: false });

    res.cookie("refreshToken", refreshToken, {
      ...REFRESH_COOKIE_OPTS,
      maxAge: refreshDays * 24 * 60 * 60 * 1000,
    });

    const response = new ApiResponse(
      200,
      {
        accessToken,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
      },
      "Login successful",
    );

    return res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

export const refreshAccessToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      throw new ApiError(401, "No refresh token.");
    }

    const tokenHash = hashToken(refreshToken);

    const user = await User.findOne({ "refreshTokens.tokenHash": tokenHash });
    if (!user) {
      throw new ApiError(401, "Invalid token.");
    }

    const matched = user.refreshTokens.find((t) => t.tokenHash === tokenHash);
    if (!matched || matched.expiresAt < new Date()) {
      user.refreshTokens = user.refreshTokens.filter(
        (t) => t.tokenHash !== tokenHash,
      );
      await user.save({ validateBeforeSave: false });
      res.clearCookie("refreshToken", REFRESH_COOKIE_OPTS);
      throw new ApiError(401, "Token expired.");
    }

    user.refreshTokens = user.refreshTokens.filter(
      (t) => t.tokenHash !== tokenHash,
    );

    const newRefreshToken = generateRefreshToken();
    const newHash = hashToken(newRefreshToken);
    const refreshDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS) || 7;

    user.refreshTokens.push({
      tokenHash: newHash,
      expiresAt: new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000),
      userAgent: req.get("user-agent") || "unknown",
      ip: req.ip,
    });
    await user.save({ validateBeforeSave: false });

    const accessToken = generateAccessToken(user);

    res.cookie("refreshToken", newRefreshToken, {
      ...REFRESH_COOKIE_OPTS,
      maxAge: refreshDays * 24 * 60 * 60 * 1000,
    });

    const response = new ApiResponse(
      200,
      { accessToken },
      "Access token refreshed",
    );
    return res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

export const logoutUser = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await User.updateOne(
        { "refreshTokens.tokenHash": tokenHash },
        { $pull: { refreshTokens: { tokenHash } } },
      );
    }
    res.clearCookie("refreshToken", REFRESH_COOKIE_OPTS);
    const response = new ApiResponse(200, null, "Logged out.");
    return res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

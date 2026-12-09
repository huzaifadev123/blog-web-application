import { Router } from "express";
import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
} from "../controllers/auth.controller.js";
import { validate } from '../middlewares/auth.middleware.js'
import {
  registerSchema,
  loginSchema,
} from "../validations/auth.validation.js";
import {
  registerLimiter,
  loginLimiter,
} from "../middlewares/rateLimiter.middleware.js";

const router = Router();

router.post(
  "/register",
  registerLimiter,
  validate(registerSchema),
  registerUser
);

router.post(
  "/login",
  loginLimiter,          
  validate(loginSchema), 
  loginUser
);

router.post("/refresh", refreshAccessToken);
router.post("/logout", logoutUser);

export default router;
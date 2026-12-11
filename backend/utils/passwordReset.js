import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const generatePasswordResetOtp = () =>
  randomInt(0, 1_000_000).toString().padStart(6, "0");

export const getPasswordResetOtp = (environment = process.env) => {
  if (
    environment.NODE_ENV === "development" &&
    environment.DEV_PASSWORD_RESET_OTP === "000000"
  ) {
    return { otp: "000000", developmentOnly: true };
  }
  return { otp: generatePasswordResetOtp(), developmentOnly: false };
};

export const hashPasswordResetOtp = (email, otp, secret) =>
  createHmac("sha256", secret).update(`${email}:${otp}`).digest("hex");

export const verifyPasswordResetOtp = (email, otp, secret, storedHash) => {
  if (typeof storedHash !== "string" || !/^[a-f\d]{64}$/i.test(storedHash)) {
    return false;
  }
  const expected = Buffer.from(hashPasswordResetOtp(email, otp, secret), "hex");
  const stored = Buffer.from(storedHash, "hex");
  return timingSafeEqual(expected, stored);
};

import test from "node:test";
import assert from "node:assert/strict";
import {
  generatePasswordResetOtp,
  getPasswordResetOtp,
  hashPasswordResetOtp,
  verifyPasswordResetOtp,
} from "../utils/passwordReset.js";

test("password reset codes are six digits and can start with zero", () => {
  const otp = generatePasswordResetOtp();
  assert.match(otp, /^\d{6}$/);
});

test("the fixed OTP is enabled only with explicit development settings", () => {
  assert.deepEqual(
    getPasswordResetOtp({
      NODE_ENV: "development",
      DEV_PASSWORD_RESET_OTP: "000000",
    }),
    { otp: "000000", developmentOnly: true },
  );

  const productionOtp = getPasswordResetOtp({
    NODE_ENV: "production",
    DEV_PASSWORD_RESET_OTP: "000000",
  });
  assert.equal(productionOtp.developmentOnly, false);
  assert.match(productionOtp.otp, /^\d{6}$/);
});

test("password reset OTP verification is bound to the email and secret", () => {
  const email = "reader@example.com";
  const otp = "012345";
  const secret = "test-only-secret";
  const hash = hashPasswordResetOtp(email, otp, secret);

  assert.equal(verifyPasswordResetOtp(email, otp, secret, hash), true);
  assert.equal(verifyPasswordResetOtp(email, "012346", secret, hash), false);
  assert.equal(verifyPasswordResetOtp("other@example.com", otp, secret, hash), false);
  assert.equal(verifyPasswordResetOtp(email, otp, "other-secret", hash), false);
  assert.equal(verifyPasswordResetOtp(email, otp, secret, "invalid"), false);
});

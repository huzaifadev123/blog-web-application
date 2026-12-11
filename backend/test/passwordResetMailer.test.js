import test from "node:test";
import assert from "node:assert/strict";
import { createPasswordResetMailer } from "../utils/passwordResetMailer.js";

test("password reset mailer refuses to run without explicit SMTP settings", () => {
  const keys = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD", "SMTP_FROM"];
  const previous = new Map(
    keys.map((key) => [key, process.env[key]]),
  );
  keys.forEach((key) => delete process.env[key]);

  try {
    assert.throws(
      () => createPasswordResetMailer(),
      (error) => error.statusCode === 503,
    );
  } finally {
    keys.forEach((key) => {
      if (previous.get(key) === undefined) delete process.env[key];
      else process.env[key] = previous.get(key);
    });
  }
});

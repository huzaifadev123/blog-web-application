import test from "node:test";
import assert from "node:assert/strict";
import { errorHandler } from "../middleware/error.middleware.js";

const responseStub = () => ({
  statusCode: null,
  body: null,
  status(statusCode) {
    this.statusCode = statusCode;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("oversized JSON requests return 413 instead of an internal error", () => {
  const res = responseStub();
  errorHandler({ type: "entity.too.large", message: "private parser detail" }, null, res, () => {});

  assert.equal(res.statusCode, 413);
  assert.equal(res.body.message, "Request body too large");
  assert.deepEqual(res.body.errors, []);
});

test("Mongoose validation responses do not include submitted values", () => {
  const res = responseStub();
  const error = new Error("validation failed");
  error.name = "ValidationError";
  error.errors = {
    password: { message: "Password is invalid", value: "private-password" },
  };

  errorHandler(error, null, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body.errors, [
    { field: "password", message: "Password is invalid" },
  ]);
  assert.equal(JSON.stringify(res.body).includes("private-password"), false);
});

test("unexpected errors return a sanitized 500 response", () => {
  const res = responseStub();
  const originalError = console.error;
  console.error = () => {};
  try {
    errorHandler(new Error("internal connection detail"), null, res, () => {});
  } finally {
    console.error = originalError;
  }

  assert.equal(res.statusCode, 500);
  assert.equal(res.body.message, "Internal server error");
  assert.equal(JSON.stringify(res.body).includes("connection detail"), false);
});

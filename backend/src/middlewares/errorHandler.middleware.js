import { ApiError } from "../utils/ApiError.js";

export const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  let apiError;

  if (err.code === 11000) {
    apiError = new ApiError(409, "An account with this email already exists.");
  } else if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    apiError = new ApiError(400, "Request validation failed", errors);
  } else if (err instanceof ApiError) {
    apiError = err;
  } else {
    const statusCode =
      Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode <= 599
        ? err.statusCode
        : 500;
    apiError = new ApiError(
      statusCode,
      err.message || "Something went wrong. Please try again."
    );
  }

  return res.status(apiError.statusCode).json(apiError);
};
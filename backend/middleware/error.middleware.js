import { ApiError } from "../utils/ApiError.js";

export const errorHandler = (error, _req, res, _next) => {
  let status =
    error?.statusCode ||
    (error?.type === "entity.parse.failed"
      ? 400
      : error?.type === "entity.too.large"
        ? 413
        : error?.message === "Origin not allowed"
          ? 403
          : 500);
  let message = status === 500 ? "Internal server error" : error.message;
  let errors = Array.isArray(error?.errors) ? error.errors : [];

  if (error?.name === "ValidationError") {
    status = 400;
    message = "Request validation failed";
    errors = Object.entries(error.errors || {}).map(([field, issue]) => ({
      field,
      message: issue.message,
    }));
  }
  if (error?.code === 11000) {
    status = 409;
    message = "Resource already exists";
    errors = [];
  }
  if (error?.type === "entity.parse.failed") {
    message = "Malformed JSON request";
  }
  if (error?.type === "entity.too.large") {
    message = "Request body too large";
  }

  if (status >= 500) {
    console.error("Unhandled API error:", error?.message || "Unknown error");
  }

  const response = new ApiError(status, message, errors);
  return res.status(status).json({
    success: false,
    message: response.message,
    data: null,
    errors: response.errors,
  });
};

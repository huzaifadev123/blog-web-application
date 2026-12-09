export class ApiError extends Error {
  constructor(statusCode = 500, message = "Internal Server Error", errors = []) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = Array.isArray(errors) ? errors : [errors];
    this.isOperational = true;
  }
}

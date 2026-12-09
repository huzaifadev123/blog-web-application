class ApiResponse {
  constructor(statusCode = 200, data = null, message = "Success") {
    if (!Number.isInteger(statusCode) || statusCode < 200 || statusCode > 299) {
      throw new TypeError("Invalid success status code");
    }

    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = true;
  }
}

export { ApiResponse };

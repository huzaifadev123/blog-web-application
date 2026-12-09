class ApiError extends Error {
    constructor(
        statusCode = 500,
        message = "Internal Server Error",
        errors = [],
        options = {}
    ) {
        super(message, options);

        if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
            throw new TypeError("Invalid HTTP error status code");
        }

        if (!Array.isArray(errors)) {
            errors = [errors];
        }

        this.name = "ApiError";
        this.statusCode = statusCode;
        this.data = null;
        this.success = false;
        this.errors = errors;
        this.isOperational = true;

        Error.captureStackTrace?.(this, this.constructor);
    }

    toJSON() {
        return {
            success: this.success,
            message: this.message,
            data: this.data,
            errors: this.errors,
        };
    }
}

export { ApiError };

// Operational error with an HTTP status. Thrown from controllers, formatted by errorHandler.
class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
    this.isOperational = true;
  }
}

module.exports = ApiError;

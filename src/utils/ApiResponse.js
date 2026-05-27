/**
 * Standardized API Response wrapper
 * Ensures all successful responses follow { success, statusCode, message, data } format
 */
class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }
}

export default ApiResponse;

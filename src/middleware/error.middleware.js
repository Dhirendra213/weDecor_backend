import ApiError from "../utils/ApiError.js";

/**
 * Global error handling middleware
 * Must be the LAST middleware in the Express middleware chain
 */
const errorHandler = (err, req, res, next) => {
  let error = err;

  // If it's not our custom ApiError, wrap it
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal Server Error";
    error = new ApiError(statusCode, message, [], err.stack);
  }

  // Handle specific Mongoose errors
  if (err.name === "CastError") {
    error = new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = new ApiError(409, `${field} already exists. Please use a different ${field}.`);
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((val) => val.message);
    error = new ApiError(400, "Validation Error", messages);
  }

  if (err.name === "JsonWebTokenError") {
    error = new ApiError(401, "Invalid token. Please login again.");
  }

  if (err.name === "TokenExpiredError") {
    error = new ApiError(401, "Token expired. Please login again.");
  }

  // Handle Multer errors
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      error = new ApiError(400, "File too large. Maximum size is 100MB.");
    } else {
      error = new ApiError(400, err.message);
    }
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    ...(error.errors?.length && { errors: error.errors }),
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  };

  console.error(`❌ Error: ${error.message}`);
  if (process.env.NODE_ENV === "development") {
    console.error(error.stack);
  }

  res.status(error.statusCode).json(response);
};

export default errorHandler;

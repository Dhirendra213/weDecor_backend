import ApiError from "../utils/ApiError.js";

/**
 * Middleware to check if user has required role(s)
 * Must be used AFTER authenticate middleware
 * @param  {...string} roles - Allowed roles (e.g., 'admin', 'customer')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    if (!roles.includes(req.user.role)) {
      throw new ApiError(
        403,
        "Access denied. You do not have permission to perform this action."
      );
    }

    next();
  };
};

export default authorize;

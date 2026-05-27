import ApiError from "../utils/ApiError.js";

/**
 * Generic validation middleware factory using Zod
 * @param {import('zod').ZodSchema} schema - Zod validation schema
 * @param {string} source - Request property to validate ('body', 'params', 'query')
 */
const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errorMessages = result.error.errors.map(
        (err) => `${err.path.join(".")}: ${err.message}`
      );
      throw new ApiError(400, "Validation Error", errorMessages);
    }

    // Replace request data with parsed (and potentially transformed) data
    req[source] = result.data;
    next();
  };
};

export default validate;

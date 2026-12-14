const AppError = require("../utils/AppError");

function validationDetails(error) {
  if (!error.errors) return [];
  return Object.entries(error.errors).map(([field, detail]) => ({
    field,
    message: detail.message,
  }));
}

module.exports = function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Server error";
  let details = error.details || [];

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    statusCode = 400;
    message = "Malformed JSON";
  }

  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid value";
    details = [{ field: error.path, message: error.message }];
  }

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    details = validationDetails(error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details,
  });
};

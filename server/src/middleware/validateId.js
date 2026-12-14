const mongoose = require("mongoose");
const AppError = require("../utils/AppError");

module.exports = function validateId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError("Invalid application id", 400));
  }
  next();
};

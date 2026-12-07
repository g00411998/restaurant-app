const mongoose = require('mongoose');

function describeFieldError(fieldError) {
  if (fieldError instanceof mongoose.Error.CastError) {
    return `${fieldError.path} must be a valid ${fieldError.kind.toLowerCase()}`;
  }

  return fieldError.message;
}

function rejectUnknownRoute(req, res) {
  res.status(404).json({ message: `There is no ${req.method} ${req.originalUrl} route` });
}

function sendErrorResponse(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const problems = Object.values(error.errors).map(describeFieldError);
    return res.status(400).json({ message: problems.join('. ') });
  }

  if (error instanceof mongoose.Error.CastError) {
    const message = error.path === '_id' ? 'That id is not valid' : `Invalid value for ${error.path}`;
    return res.status(400).json({ message });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request body is not valid JSON' });
  }

  console.error(error);
  return res.status(500).json({ message: 'Something went wrong on the server' });
}

module.exports = { rejectUnknownRoute, sendErrorResponse };

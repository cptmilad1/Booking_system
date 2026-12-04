const Report = require('./reporter')

const ErrorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = statusCode >= 500 ? 'Internal Server Error' : err.message;
  return Report(statusCode, message || 'Internal Server Error', [], res);
};

module.exports = ErrorHandler;
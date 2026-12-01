const ErrorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  Report(statusCode, message, [], res);
};

export default ErrorHandler;
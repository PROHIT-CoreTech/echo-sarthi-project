// Wraps async route handlers so thrown errors reach the error handler
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

// Central error handler
function errorHandler(err, req, res, _next) {
  console.error('❌', err.message);
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Internal server error',
  });
}

module.exports = { asyncHandler, errorHandler };

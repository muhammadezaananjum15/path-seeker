export const errorHandler = (err, req, res, next) => {
  console.error('[API Error]', err.stack || err.message);

  if (res.headersSent) return next(err);
  const statusCode = err.statusCode || err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? 'Internal Server Error' : (err.message || 'Request failed.'),
  });
};

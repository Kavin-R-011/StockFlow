const notFound = (req, res) => res.status(404).json({ success: false, message: 'Route not found' });

const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') [status, message] = [401, 'Invalid or expired token'];
  else if (err.code === 11000) [status, message] = [409, `Duplicate ${Object.keys(err.keyValue || {})[0] || 'value'}`];
  else if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  else if (err.type === 'entity.parse.failed') message = 'Malformed JSON';
  if (status >= 500) {
    console.error(err.name, err.message);
    message = 'Internal server error';
  }
  res.status(status).json({ success: false, message });
};

module.exports = { notFound, errorHandler };

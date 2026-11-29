function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`
  });
}

function errorHandler(err, req, res, next) {
  console.error('[Server Error]:', err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Terjadi kesalahan internal pada server.'
  });
}

module.exports = { notFoundHandler, errorHandler };
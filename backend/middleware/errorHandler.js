export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors).map((item) => item.message).join(', ')
    return res.status(400).json({ success: false, message })
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0]
    return res.status(409).json({ success: false, message: `${field || 'Value'} is already in use` })
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid resource identifier' })
  }

  console.error(error)
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : 'Internal server error',
  })
}

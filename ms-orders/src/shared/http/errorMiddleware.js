function errorMiddleware(error, _req, res, _next) {
  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }

  return res.status(500).json({ error: "Internal server error" });
}

module.exports = { errorMiddleware };

function errorMiddleware(error, _req, res, _next) {
  const status = error.status || error.response?.status || 502;
  const reason =
    error.reason || error.response?.data || error.message || "Unexpected BFF error";

  res.status(status).json({
    error: error.publicMessage || "BFF request failed",
    reason
  });
}

module.exports = { errorMiddleware };

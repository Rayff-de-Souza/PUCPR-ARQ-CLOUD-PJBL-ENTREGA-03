function orderNotFoundError() {
  const error = new Error("Not found");
  error.status = 404;
  return error;
}

module.exports = { orderNotFoundError };

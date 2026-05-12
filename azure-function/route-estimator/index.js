const { estimateRoute } = require("./application/estimateRoute");

module.exports = async function (context, req) {
  try {
    context.res = {
      status: 200,
      body: await estimateRoute(req.query)
    };
  } catch (error) {
    context.res = {
      status: 500,
      body: {
        error: "Route estimation failed",
        reason: error.response?.data || error.message
      }
    };
  }
};

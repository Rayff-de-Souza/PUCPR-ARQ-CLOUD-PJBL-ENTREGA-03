const express = require("express");
const { asyncHandler } = require("../../../shared/http/asyncHandler");

function createAggregationRoutes({ getAggregatedData }) {
  const router = express.Router();

  router.get(
    "/aggregated-data",
    asyncHandler(async (req, res) => {
      const data = await getAggregatedData(req.query);
      res.json(data);
    })
  );

  return router;
}

module.exports = { createAggregationRoutes };

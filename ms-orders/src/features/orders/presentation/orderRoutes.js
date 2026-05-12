const express = require("express");
const { asyncHandler } = require("../../../shared/http/asyncHandler");

function createOrderRoutes(useCases) {
  const router = express.Router();

  router.get(
    "/orders",
    asyncHandler(async (_req, res) => {
      res.json(await useCases.listOrders());
    })
  );

  router.get(
    "/orders/:id",
    asyncHandler(async (req, res) => {
      res.json(await useCases.getOrder(req.params.id));
    })
  );

  router.post(
    "/orders",
    asyncHandler(async (req, res) => {
      res.status(201).json(await useCases.createOrder(req.body));
    })
  );

  router.put(
    "/orders/:id",
    asyncHandler(async (req, res) => {
      res.json(await useCases.updateOrder(req.params.id, req.body));
    })
  );

  router.delete(
    "/orders/:id",
    asyncHandler(async (req, res) => {
      await useCases.deleteOrder(req.params.id);
      res.status(204).send();
    })
  );

  return router;
}

module.exports = { createOrderRoutes };

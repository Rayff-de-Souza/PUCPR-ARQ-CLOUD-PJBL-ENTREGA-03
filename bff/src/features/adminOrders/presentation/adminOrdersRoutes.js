const express = require("express");
const { asyncHandler } = require("../../../shared/http/asyncHandler");

function createAdminOrdersRoutes(useCases) {
  const router = express.Router();

  router.get(
    "/admin/orders",
    asyncHandler(async (_req, res) => {
      res.json(await useCases.listOrders());
    })
  );

  router.get(
    "/admin/orders/:id",
    asyncHandler(async (req, res) => {
      res.json(await useCases.getOrder(req.params.id));
    })
  );

  router.post(
    "/admin/orders",
    asyncHandler(async (req, res) => {
      res.status(201).json(await useCases.createOrder(req.body));
    })
  );

  router.put(
    "/admin/orders/:id",
    asyncHandler(async (req, res) => {
      res.json(await useCases.updateOrder(req.params.id, req.body));
    })
  );

  router.delete(
    "/admin/orders/:id",
    asyncHandler(async (req, res) => {
      await useCases.deleteOrder(req.params.id);
      res.status(204).send();
    })
  );

  return router;
}

module.exports = { createAdminOrdersRoutes };

const express = require("express");
const { asyncHandler } = require("../../../shared/http/asyncHandler");

function createProductRoutes(useCases) {
  const router = express.Router();

  router.get(
    "/products",
    asyncHandler(async (_req, res) => {
      res.json(await useCases.listProducts());
    })
  );

  router.get(
    "/products/:id",
    asyncHandler(async (req, res) => {
      res.json(await useCases.getProduct(req.params.id));
    })
  );

  router.post(
    "/products",
    asyncHandler(async (req, res) => {
      res.status(201).json(await useCases.createProduct(req.body));
    })
  );

  router.put(
    "/products/:id",
    asyncHandler(async (req, res) => {
      res.json(await useCases.updateProduct(req.params.id, req.body));
    })
  );

  router.delete(
    "/products/:id",
    asyncHandler(async (req, res) => {
      await useCases.deleteProduct(req.params.id);
      res.status(204).send();
    })
  );

  return router;
}

module.exports = { createProductRoutes };

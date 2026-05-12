const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const ProductModel = require("./features/products/infrastructure/productModel");
const { createProductRepository } = require("./features/products/infrastructure/productRepository");
const { createProductUseCases } = require("./features/products/application/productUseCases");
const { createProductRoutes } = require("./features/products/presentation/productRoutes");
const { productSwaggerSpec } = require("./features/products/presentation/productSwagger");
const { errorMiddleware } = require("./shared/http/errorMiddleware");

function createApp() {
  const app = express();
  const productRepository = createProductRepository(ProductModel);
  const productUseCases = createProductUseCases({ productRepository });

  app.use(cors());
  app.use(express.json());
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(productSwaggerSpec));

  app.get("/health", (_req, res) => {
    res.json({ service: "products", status: "ok" });
  });

  app.use(createProductRoutes(productUseCases));
  app.use(errorMiddleware);

  return app;
}

module.exports = { createApp };

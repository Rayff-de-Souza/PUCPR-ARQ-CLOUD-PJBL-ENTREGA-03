const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const { createOrderRepository } = require("./features/orders/infrastructure/orderRepository");
const { createOrderUseCases } = require("./features/orders/application/orderUseCases");
const { createOrderRoutes } = require("./features/orders/presentation/orderRoutes");
const { orderSwaggerSpec } = require("./features/orders/presentation/orderSwagger");
const { errorMiddleware } = require("./shared/http/errorMiddleware");

function createApp({ sqlPool }) {
  const app = express();
  const orderRepository = createOrderRepository(sqlPool);
  const orderUseCases = createOrderUseCases({ orderRepository });

  app.use(cors());
  app.use(express.json());
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(orderSwaggerSpec));

  app.get("/health", (_req, res) => {
    res.json({ service: "orders", status: "ok" });
  });

  app.use(createOrderRoutes(orderUseCases));
  app.use(errorMiddleware);

  return app;
}

module.exports = { createApp };

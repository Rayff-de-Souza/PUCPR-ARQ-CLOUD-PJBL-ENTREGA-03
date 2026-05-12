const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { createServiceClient } = require("./infrastructure/http/serviceClient");
const { createGetAggregatedData } = require("./features/aggregation/application/getAggregatedData");
const { createAggregationRoutes } = require("./features/aggregation/presentation/aggregationRoutes");
const { createAdminOrdersUseCases } = require("./features/adminOrders/application/adminOrdersUseCases");
const { createAdminOrdersRoutes } = require("./features/adminOrders/presentation/adminOrdersRoutes");
const { errorMiddleware } = require("./shared/http/errorMiddleware");

function createApp(env) {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(morgan("dev"));

  const productsClient = createServiceClient({
    baseUrl: env.productsServiceUrl,
    timeout: 6000
  });
  const ordersClient = createServiceClient({
    baseUrl: env.ordersServiceUrl,
    timeout: 6000
  });
  const routeClient = createServiceClient({
    baseUrl: env.azureFunctionUrl,
    timeout: 8000
  });

  app.get("/health", (_req, res) => {
    res.json({ service: "bff", status: "ok" });
  });

  app.use(
    createAggregationRoutes({
      getAggregatedData: createGetAggregatedData({
        productsClient,
        ordersClient,
        routeClient,
        routeOptions: {
          googleMapsApiKey: env.googleMapsApiKey,
          osrmBaseUrl: env.osrmBaseUrl
        }
      })
    })
  );

  app.use(
    createAdminOrdersRoutes(
      createAdminOrdersUseCases({
        ordersClient
      })
    )
  );

  app.use(errorMiddleware);

  return app;
}

module.exports = { createApp };

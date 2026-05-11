require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const {
  PORT = 4000,
  PRODUCTS_SERVICE_URL,
  ORDERS_SERVICE_URL,
  AZURE_FUNCTION_URL,
  GOOGLE_MAPS_API_KEY = "",
  OSRM_BASE_URL = "https://router.project-osrm.org"
} = process.env;

async function proxyRequest(res, requestPromise) {
  try {
    const response = await requestPromise;
    res.status(response.status).json(response.data);
  } catch (error) {
    const status = error.response?.status || 502;
    const reason = error.response?.data || error.message || "Proxy request failed";
    res.status(status).json({
      error: "BFF proxy error",
      reason
    });
  }
}

app.get("/health", (_req, res) => {
  res.json({ service: "bff", status: "ok" });
});

app.get("/aggregated-data", async (req, res) => {
  try {
    const origin = req.query.origin || "-25.4294,-49.2719";
    const destination = req.query.destination || "-25.4384,-49.2733";

    const productsPromise = axios.get(`${PRODUCTS_SERVICE_URL}/products`, {
      timeout: 6000
    });
    const ordersPromise = axios.get(`${ORDERS_SERVICE_URL}/orders`, {
      timeout: 6000
    });
    const routePromise = axios.get(AZURE_FUNCTION_URL, {
      params: {
        origin,
        destination,
        googleMapsApiKey: GOOGLE_MAPS_API_KEY,
        osrmBaseUrl: OSRM_BASE_URL
      },
      timeout: 8000
    });

    const [products, orders, route] = await Promise.all([
      productsPromise,
      ordersPromise,
      routePromise
    ]);

    res.json({
      generatedAt: new Date().toISOString(),
      source: "bff-aggregated",
      products: products.data,
      orders: orders.data,
      route: route.data
    });
  } catch (error) {
    const reason =
      error.response?.data ||
      error.message ||
      "Unknown error while aggregating data";
    res.status(502).json({
      error: "Failed to aggregate data",
      reason
    });
  }
});

app.get("/admin/orders", async (_req, res) => {
  return proxyRequest(res, axios.get(`${ORDERS_SERVICE_URL}/orders`));
});

app.get("/admin/orders/:id", async (req, res) => {
  return proxyRequest(res, axios.get(`${ORDERS_SERVICE_URL}/orders/${req.params.id}`));
});

app.post("/admin/orders", async (req, res) => {
  return proxyRequest(res, axios.post(`${ORDERS_SERVICE_URL}/orders`, req.body));
});

app.put("/admin/orders/:id", async (req, res) => {
  return proxyRequest(
    res,
    axios.put(`${ORDERS_SERVICE_URL}/orders/${req.params.id}`, req.body)
  );
});

app.delete("/admin/orders/:id", async (req, res) => {
  return proxyRequest(res, axios.delete(`${ORDERS_SERVICE_URL}/orders/${req.params.id}`));
});

app.listen(PORT, () => {
  console.log(`BFF running on port ${PORT}`);
});

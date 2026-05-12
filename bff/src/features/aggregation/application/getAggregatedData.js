const DEFAULT_ORIGIN = "-25.4294,-49.2719";
const DEFAULT_DESTINATION = "-25.4384,-49.2733";

function createGetAggregatedData({ productsClient, ordersClient, routeClient, routeOptions }) {
  return async function getAggregatedData(query) {
    const origin = query.origin || DEFAULT_ORIGIN;
    const destination = query.destination || DEFAULT_DESTINATION;

    const [products, orders, route] = await Promise.all([
      productsClient.get("/products"),
      ordersClient.get("/orders"),
      routeClient.get("", {
        params: {
          origin,
          destination,
          googleMapsApiKey: routeOptions.googleMapsApiKey,
          osrmBaseUrl: routeOptions.osrmBaseUrl
        }
      })
    ]);

    return {
      generatedAt: new Date().toISOString(),
      source: "bff-aggregated",
      products,
      orders,
      route
    };
  };
}

module.exports = { createGetAggregatedData };

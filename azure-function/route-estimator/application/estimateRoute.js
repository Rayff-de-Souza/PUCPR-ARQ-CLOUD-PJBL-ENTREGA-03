const { estimateWithGoogleMaps } = require("../providers/googleMapsProvider");
const { estimateWithOsrm } = require("../providers/osrmProvider");

const DEFAULT_ORIGIN = "-25.4294,-49.2719";
const DEFAULT_DESTINATION = "-25.4384,-49.2733";
const DEFAULT_OSRM_BASE_URL = "https://router.project-osrm.org";

async function estimateRoute(query) {
  const origin = query.origin || DEFAULT_ORIGIN;
  const destination = query.destination || DEFAULT_DESTINATION;
  const googleMapsApiKey = query.googleMapsApiKey || "";
  const osrmBaseUrl = query.osrmBaseUrl || DEFAULT_OSRM_BASE_URL;

  if (googleMapsApiKey) {
    return estimateWithGoogleMaps({
      origin,
      destination,
      apiKey: googleMapsApiKey
    });
  }

  return estimateWithOsrm({
    origin,
    destination,
    osrmBaseUrl
  });
}

module.exports = { estimateRoute };

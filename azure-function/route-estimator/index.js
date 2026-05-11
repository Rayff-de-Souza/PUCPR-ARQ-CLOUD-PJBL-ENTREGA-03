const axios = require("axios");

module.exports = async function (context, req) {
  const origin = req.query.origin || "-25.4294,-49.2719";
  const destination = req.query.destination || "-25.4384,-49.2733";
  const googleMapsApiKey = req.query.googleMapsApiKey || "";
  const osrmBaseUrl = req.query.osrmBaseUrl || "https://router.project-osrm.org";

  try {
    if (googleMapsApiKey) {
      const url = "https://maps.googleapis.com/maps/api/distancematrix/json";
      const { data } = await axios.get(url, {
        params: {
          origins: origin,
          destinations: destination,
          key: googleMapsApiKey
        }
      });
      context.res = {
        status: 200,
        body: {
          provider: "google-maps",
          origin,
          destination,
          raw: data
        }
      };
      return;
    }

    const [origLat, origLng] = origin.split(",");
    const [destLat, destLng] = destination.split(",");
    const osrmUrl = `${osrmBaseUrl}/route/v1/driving/${origLng},${origLat};${destLng},${destLat}`;
    const { data } = await axios.get(osrmUrl, {
      params: { overview: "false", steps: "false" }
    });

    context.res = {
      status: 200,
      body: {
        provider: "openstreetmap-osrm",
        origin,
        destination,
        raw: data
      }
    };
  } catch (error) {
    context.res = {
      status: 500,
      body: {
        error: "Route estimation failed",
        reason: error.response?.data || error.message
      }
    };
  }
};

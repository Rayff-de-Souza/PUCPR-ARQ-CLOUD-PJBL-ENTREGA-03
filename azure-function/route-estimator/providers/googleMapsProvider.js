const axios = require("axios");

async function estimateWithGoogleMaps({ origin, destination, apiKey }) {
  const { data } = await axios.get(
    "https://maps.googleapis.com/maps/api/distancematrix/json",
    {
      params: {
        origins: origin,
        destinations: destination,
        key: apiKey
      }
    }
  );

  return {
    provider: "google-maps",
    origin,
    destination,
    raw: data
  };
}

module.exports = { estimateWithGoogleMaps };

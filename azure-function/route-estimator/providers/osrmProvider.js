const axios = require("axios");

function parseCoordinatePair(value) {
  const [latitude, longitude] = value.split(",");
  return { latitude, longitude };
}

async function estimateWithOsrm({ origin, destination, osrmBaseUrl }) {
  const originCoords = parseCoordinatePair(origin);
  const destinationCoords = parseCoordinatePair(destination);
  const coordinates = [
    `${originCoords.longitude},${originCoords.latitude}`,
    `${destinationCoords.longitude},${destinationCoords.latitude}`
  ].join(";");

  const { data } = await axios.get(`${osrmBaseUrl}/route/v1/driving/${coordinates}`, {
    params: { overview: "false", steps: "false" }
  });

  return {
    provider: "openstreetmap-osrm",
    origin,
    destination,
    raw: data
  };
}

module.exports = { estimateWithOsrm };

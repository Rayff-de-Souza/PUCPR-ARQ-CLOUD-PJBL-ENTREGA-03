export function formatLatLng(latlng) {
  return `${latlng[0].toFixed(6)},${latlng[1].toFixed(6)}`;
}

export function extractRouteSummary(routeData) {
  if (!routeData?.raw) return null;

  if (routeData.provider === "google-maps") {
    const element = routeData.raw?.rows?.[0]?.elements?.[0];
    if (!element) return null;

    return {
      distance: element.distance?.text || "-",
      duration: element.duration?.text || "-"
    };
  }

  if (routeData.provider === "openstreetmap-osrm") {
    const firstRoute = routeData.raw?.routes?.[0];
    if (!firstRoute) return null;

    return {
      distance: `${(firstRoute.distance / 1000).toFixed(2)} km`,
      duration: `${Math.ceil(firstRoute.duration / 60)} min`
    };
  }

  return null;
}

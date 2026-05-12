import { useMemo, useState } from "react";
import { MapContainer, Marker, Polyline, TileLayer } from "react-leaflet";
import { defaultIcon } from "../../shared/map/leafletIcon";
import { SelectionLayer } from "../../shared/map/SelectionLayer";
import { fetchAggregatedData } from "./routePlannerApi";
import { extractRouteSummary, formatLatLng } from "./routeFormatting";

const MAP_CENTER = [-25.4294, -49.2719];

export function RoutePlanner() {
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [nextPoint, setNextPoint] = useState("origin");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const routeSummary = useMemo(() => extractRouteSummary(data?.route), [data]);
  const polylinePoints = origin && destination ? [origin, destination] : [];

  function handleMapPick(point) {
    if (nextPoint === "origin") {
      setOrigin(point);
      setNextPoint("destination");
      return;
    }

    setDestination(point);
    setNextPoint("origin");
  }

  function resetSelection() {
    setOrigin(null);
    setDestination(null);
    setData(null);
    setError("");
    setNextPoint("origin");
  }

  async function loadRouteData() {
    if (!origin || !destination) {
      setError("Selecione origem e destino clicando no mapa.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetchAggregatedData({
        origin: formatLatLng(origin),
        destination: formatLatLng(destination)
      });
      setData(response);
    } catch (err) {
      setError(err.response?.data?.reason || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="content">
      <div className="map-panel">
        <div className="map-hint">
          Proximo clique define:{" "}
          <strong>{nextPoint === "origin" ? "Origem" : "Destino"}</strong>
        </div>
        <MapContainer center={MAP_CENTER} zoom={13} className="map-container">
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <SelectionLayer onPick={handleMapPick} />
          {origin && <Marker position={origin} icon={defaultIcon} />}
          {destination && <Marker position={destination} icon={defaultIcon} />}
          {polylinePoints.length === 2 && (
            <Polyline positions={polylinePoints} pathOptions={{ color: "#2563eb" }} />
          )}
        </MapContainer>
      </div>

      <div className="side-panel">
        <div className="card">
          <h2>Pontos selecionados</h2>
          <p>
            <strong>Origem:</strong> {origin ? formatLatLng(origin) : "-"}
          </p>
          <p>
            <strong>Destino:</strong> {destination ? formatLatLng(destination) : "-"}
          </p>
        </div>

        <div className="actions">
          <button onClick={loadRouteData} disabled={loading}>
            {loading ? "Calculando..." : "Calcular melhor rota"}
          </button>
          <button className="secondary" onClick={resetSelection} disabled={loading}>
            Limpar selecao
          </button>
        </div>

        {error && <p className="error">Erro: {error}</p>}

        {routeSummary && (
          <div className="card">
            <h2>Resumo da rota</h2>
            <p>
              <strong>Distancia:</strong> {routeSummary.distance}
            </p>
            <p>
              <strong>Tempo estimado:</strong> {routeSummary.duration}
            </p>
          </div>
        )}

        {data && (
          <div className="card">
            <h2>Resposta agregada</h2>
            <p>
              <strong>Produtos:</strong>{" "}
              {Array.isArray(data.products) ? data.products.length : 0}
            </p>
            <p>
              <strong>Pedidos:</strong>{" "}
              {Array.isArray(data.orders) ? data.orders.length : 0}
            </p>
            <p>
              <strong>Provedor de rota:</strong> {data.route?.provider || "-"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

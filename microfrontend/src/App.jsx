import { useMemo, useState } from "react";
import axios from "axios";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";

const BFF_BASE_URL = "http://localhost:4000";
const MAP_CENTER = [-25.4294, -49.2719];

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function formatLatLng(latlng) {
  return `${latlng[0].toFixed(6)},${latlng[1].toFixed(6)}`;
}

function SelectionLayer({ onPick }) {
  useMapEvents({
    click(event) {
      onPick([event.latlng.lat, event.latlng.lng]);
    }
  });
  return null;
}

function extractRouteSummary(routeData) {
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
    const distanceKm = (firstRoute.distance / 1000).toFixed(2);
    const durationMinutes = Math.ceil(firstRoute.duration / 60);
    return {
      distance: `${distanceKm} km`,
      duration: `${durationMinutes} min`
    };
  }

  return null;
}

export default function App() {
  const [activeTab, setActiveTab] = useState("planner");
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [nextPoint, setNextPoint] = useState("origin");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [orderForm, setOrderForm] = useState({
    id: null,
    customerName: "",
    destination: "",
    status: "pending"
  });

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

  function resetOrderForm() {
    setOrderForm({
      id: null,
      customerName: "",
      destination: "",
      status: "pending"
    });
  }

  async function loadOrders() {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const response = await axios.get(`${BFF_BASE_URL}/admin/orders`);
      setOrders(response.data);
    } catch (err) {
      setOrdersError(err.response?.data?.reason || err.message);
    } finally {
      setOrdersLoading(false);
    }
  }

  async function saveOrder() {
    setOrdersError("");
    try {
      const payload = {
        customerName: orderForm.customerName.trim(),
        destination: orderForm.destination.trim(),
        status: orderForm.status
      };
      if (!payload.customerName || !payload.destination) {
        setOrdersError("Preencha nome do cliente e destino.");
        return;
      }

      if (orderForm.id) {
        await axios.put(`${BFF_BASE_URL}/admin/orders/${orderForm.id}`, payload);
      } else {
        await axios.post(`${BFF_BASE_URL}/admin/orders`, payload);
      }
      await loadOrders();
      resetOrderForm();
    } catch (err) {
      setOrdersError(err.response?.data?.reason || err.message);
    }
  }

  async function deleteOrder(orderId) {
    setOrdersError("");
    try {
      await axios.delete(`${BFF_BASE_URL}/admin/orders/${orderId}`);
      await loadOrders();
      if (orderForm.id === orderId) resetOrderForm();
    } catch (err) {
      setOrdersError(err.response?.data?.reason || err.message);
    }
  }

  function startEditOrder(order) {
    setOrderForm({
      id: order.id,
      customerName: order.customerName,
      destination: order.destination,
      status: order.status
    });
  }

  async function loadAggregatedData() {
    if (!origin || !destination) {
      setError("Selecione origem e destino clicando no mapa.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const originParam = formatLatLng(origin);
      const destinationParam = formatLatLng(destination);
      const response = await axios.get(`${BFF_BASE_URL}/aggregated-data`, {
        params: { origin: originParam, destination: destinationParam }
      });
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.reason || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <header className="header">
        <h1>Delivery Route Planner</h1>
        <p>
          Planejamento de rota e gestao administrativa de pedidos via BFF.
        </p>
        <div className="tabs">
          <button
            className={activeTab === "planner" ? "tab active" : "tab"}
            onClick={() => setActiveTab("planner")}
          >
            Planejador de rota
          </button>
          <button
            className={activeTab === "admin" ? "tab active" : "tab"}
            onClick={() => {
              setActiveTab("admin");
              loadOrders();
            }}
          >
            Admin pedidos
          </button>
        </div>
      </header>

      {activeTab === "planner" && (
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
                <Polyline
                  positions={polylinePoints}
                  pathOptions={{ color: "#2563eb" }}
                />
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
                <strong>Destino:</strong>{" "}
                {destination ? formatLatLng(destination) : "-"}
              </p>
            </div>

            <div className="actions">
              <button onClick={loadAggregatedData} disabled={loading}>
                {loading ? "Calculando..." : "Calcular melhor rota"}
              </button>
              <button className="secondary" onClick={resetSelection} disabled={loading}>
                Limpar seleção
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
      )}

      {activeTab === "admin" && (
        <section className="admin-content">
          <div className="card">
            <h2>{orderForm.id ? `Editar pedido #${orderForm.id}` : "Novo pedido"}</h2>
            <div className="form-grid">
              <label>
                Cliente
                <input
                  type="text"
                  value={orderForm.customerName}
                  onChange={(event) =>
                    setOrderForm((current) => ({
                      ...current,
                      customerName: event.target.value
                    }))
                  }
                />
              </label>
              <label>
                Destino
                <input
                  type="text"
                  value={orderForm.destination}
                  onChange={(event) =>
                    setOrderForm((current) => ({
                      ...current,
                      destination: event.target.value
                    }))
                  }
                />
              </label>
              <label>
                Status
                <select
                  value={orderForm.status}
                  onChange={(event) =>
                    setOrderForm((current) => ({
                      ...current,
                      status: event.target.value
                    }))
                  }
                >
                  <option value="pending">pending</option>
                  <option value="in_progress">in_progress</option>
                  <option value="delivered">delivered</option>
                </select>
              </label>
            </div>

            <div className="actions inline">
              <button onClick={saveOrder}>Salvar pedido</button>
              <button className="secondary" onClick={resetOrderForm}>
                Limpar formulario
              </button>
              <button className="secondary" onClick={loadOrders}>
                Atualizar lista
              </button>
            </div>
            {ordersError && <p className="error">Erro: {ordersError}</p>}
          </div>

          <div className="card">
            <h2>Pedidos cadastrados</h2>
            {ordersLoading && <p>Carregando pedidos...</p>}
            {!ordersLoading && orders.length === 0 && <p>Nenhum pedido encontrado.</p>}
            {orders.length > 0 && (
              <div className="orders-table-wrapper">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Cliente</th>
                      <th>Destino</th>
                      <th>Status</th>
                      <th>Acoes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>{order.id}</td>
                        <td>{order.customerName}</td>
                        <td>{order.destination}</td>
                        <td>{order.status}</td>
                        <td className="table-actions">
                          <button
                            className="secondary small"
                            onClick={() => startEditOrder(order)}
                          >
                            Editar
                          </button>
                          <button
                            className="danger small"
                            onClick={() => deleteOrder(order.id)}
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

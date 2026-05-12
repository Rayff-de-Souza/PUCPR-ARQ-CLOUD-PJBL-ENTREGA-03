import { useEffect, useState } from "react";
import { createOrder, fetchOrders, removeOrder, updateOrder } from "./adminOrdersApi";
import { emptyOrderForm, isOrderPayloadValid, toOrderPayload } from "./orderForm";

export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderForm, setOrderForm] = useState(emptyOrderForm);

  useEffect(() => {
    loadOrders();
  }, []);

  function resetOrderForm() {
    setOrderForm(emptyOrderForm);
  }

  async function loadOrders() {
    setLoading(true);
    setError("");

    try {
      setOrders(await fetchOrders());
    } catch (err) {
      setError(err.response?.data?.reason || err.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveOrder() {
    setError("");
    const payload = toOrderPayload(orderForm);

    if (!isOrderPayloadValid(payload)) {
      setError("Preencha nome do cliente e destino.");
      return;
    }

    try {
      if (orderForm.id) {
        await updateOrder(orderForm.id, payload);
      } else {
        await createOrder(payload);
      }

      await loadOrders();
      resetOrderForm();
    } catch (err) {
      setError(err.response?.data?.reason || err.message);
    }
  }

  async function deleteOrder(orderId) {
    setError("");

    try {
      await removeOrder(orderId);
      await loadOrders();
      if (orderForm.id === orderId) resetOrderForm();
    } catch (err) {
      setError(err.response?.data?.reason || err.message);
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

  function updateFormField(field, value) {
    setOrderForm((current) => ({
      ...current,
      [field]: value
    }));
  }

  return (
    <section className="admin-content">
      <div className="card">
        <h2>{orderForm.id ? `Editar pedido #${orderForm.id}` : "Novo pedido"}</h2>
        <div className="form-grid">
          <label>
            Cliente
            <input
              type="text"
              value={orderForm.customerName}
              onChange={(event) => updateFormField("customerName", event.target.value)}
            />
          </label>
          <label>
            Destino
            <input
              type="text"
              value={orderForm.destination}
              onChange={(event) => updateFormField("destination", event.target.value)}
            />
          </label>
          <label>
            Status
            <select
              value={orderForm.status}
              onChange={(event) => updateFormField("status", event.target.value)}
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
        {error && <p className="error">Erro: {error}</p>}
      </div>

      <div className="card">
        <h2>Pedidos cadastrados</h2>
        {loading && <p>Carregando pedidos...</p>}
        {!loading && orders.length === 0 && <p>Nenhum pedido encontrado.</p>}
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
                      <button className="secondary small" onClick={() => startEditOrder(order)}>
                        Editar
                      </button>
                      <button className="danger small" onClick={() => deleteOrder(order.id)}>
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
  );
}

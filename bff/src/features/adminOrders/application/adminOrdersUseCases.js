function createAdminOrdersUseCases({ ordersClient }) {
  return {
    listOrders: () => ordersClient.get("/orders"),
    getOrder: (id) => ordersClient.get(`/orders/${id}`),
    createOrder: (payload) => ordersClient.post("/orders", payload),
    updateOrder: (id, payload) => ordersClient.put(`/orders/${id}`, payload),
    deleteOrder: (id) => ordersClient.remove(`/orders/${id}`)
  };
}

module.exports = { createAdminOrdersUseCases };

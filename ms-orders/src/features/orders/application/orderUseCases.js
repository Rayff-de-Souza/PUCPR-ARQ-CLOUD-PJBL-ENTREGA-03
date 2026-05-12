const { orderNotFoundError } = require("../domain/orderErrors");

function createOrderUseCases({ orderRepository }) {
  async function getOrder(id) {
    const order = await orderRepository.findById(id);
    if (!order) throw orderNotFoundError();
    return order;
  }

  async function updateOrder(id, payload) {
    const order = await orderRepository.update(id, payload);
    if (!order) throw orderNotFoundError();
    return order;
  }

  async function deleteOrder(id) {
    const deleted = await orderRepository.delete(id);
    if (!deleted) throw orderNotFoundError();
  }

  return {
    listOrders: () => orderRepository.list(),
    getOrder,
    createOrder: (payload) => orderRepository.create(payload),
    updateOrder,
    deleteOrder
  };
}

module.exports = { createOrderUseCases };

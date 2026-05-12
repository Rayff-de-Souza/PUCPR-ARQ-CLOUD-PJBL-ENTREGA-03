import axios from "axios";
import { BFF_BASE_URL } from "../../config/api";

export async function fetchOrders() {
  const response = await axios.get(`${BFF_BASE_URL}/admin/orders`);
  return response.data;
}

export async function createOrder(payload) {
  const response = await axios.post(`${BFF_BASE_URL}/admin/orders`, payload);
  return response.data;
}

export async function updateOrder(id, payload) {
  const response = await axios.put(`${BFF_BASE_URL}/admin/orders/${id}`, payload);
  return response.data;
}

export async function removeOrder(id) {
  await axios.delete(`${BFF_BASE_URL}/admin/orders/${id}`);
}

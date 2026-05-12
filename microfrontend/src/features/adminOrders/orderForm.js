export const emptyOrderForm = {
  id: null,
  customerName: "",
  destination: "",
  status: "pending"
};

export function toOrderPayload(form) {
  return {
    customerName: form.customerName.trim(),
    destination: form.destination.trim(),
    status: form.status
  };
}

export function isOrderPayloadValid(payload) {
  return Boolean(payload.customerName && payload.destination);
}

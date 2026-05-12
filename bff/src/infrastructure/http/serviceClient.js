const axios = require("axios");

function createServiceClient({ baseUrl, timeout = 6000 }) {
  async function get(path, options = {}) {
    const response = await axios.get(`${baseUrl}${path}`, {
      timeout,
      ...options
    });
    return response.data;
  }

  async function post(path, body) {
    const response = await axios.post(`${baseUrl}${path}`, body, { timeout });
    return response.data;
  }

  async function put(path, body) {
    const response = await axios.put(`${baseUrl}${path}`, body, { timeout });
    return response.data;
  }

  async function remove(path) {
    const response = await axios.delete(`${baseUrl}${path}`, { timeout });
    return response.data;
  }

  return { get, post, put, remove };
}

module.exports = { createServiceClient };

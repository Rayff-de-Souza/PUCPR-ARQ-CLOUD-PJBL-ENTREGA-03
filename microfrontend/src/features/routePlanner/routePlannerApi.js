import axios from "axios";
import { BFF_BASE_URL } from "../../config/api";

export async function fetchAggregatedData({ origin, destination }) {
  const response = await axios.get(`${BFF_BASE_URL}/aggregated-data`, {
    params: { origin, destination }
  });

  return response.data;
}

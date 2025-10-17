import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api"; // ton backend

export const fetchHighBuildings = async (minHeight : int = 50) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/buildings/?min_height=${minHeight}`);
    return response.data; // GeoJSON
  } catch (error) {
    console.error(error);
    throw error;
  }
};
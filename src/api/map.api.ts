import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


export const fetchHighBuildings = async (minHeight : int = 50) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/buildings/?min_height=${minHeight}`);
    return response.data; 
  } catch (error) {
    throw error;
  }
};
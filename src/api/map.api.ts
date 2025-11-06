import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const fetchHighBuildings = async (minHeight: int = 50) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/buildings/?min_height=${minHeight}`)
    return response.data
  } catch (error) {
    throw error
  }
}

export const fetchChuttableStatus = async (parcelleId: string | number) => {
  try {
    const response = await axios.get(
      `http://localhost:8000/chuttable-crud/chuttables/${parcelleId}/`,
    )
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      // Parcelle not found in chuttable database - means it hasn't been treated
      return null
    }
    throw error
  }
}

import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL

export const fetchHighBuildings = async (minHeight: number = 50) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/buildings/?min_height=${minHeight}`)
    return response.data
  } catch (error) {
    throw error
  }
}

// Note: fetchChuttableStatus is now in chuttable.api.ts to avoid duplication
// Import it from there: import { fetchChuttableStatus } from '@/api/chuttable.api'

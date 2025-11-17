import { ChuttableResponse, ChuttableData } from '@/types/formChuttable'
import axios from 'axios'

// Base URL for chuttable CRUD operations
const API_BASE_URL = import.meta.env.VITE_API_URL
const CHUTTABLE_BASE_URL = `${API_BASE_URL}/chuttable-crud/chuttables`

/**
 * Fetch chuttable status by parcelle ID
 * Returns null if not found (404)
 */
export const fetchChuttableStatus = async (
  parcelleId: string | number,
): Promise<ChuttableResponse | null> => {
  try {
    const response = await axios.get<ChuttableResponse>(`${CHUTTABLE_BASE_URL}/${parcelleId}/`)
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      // Parcel not found - hasn't been treated yet
      return null
    }
    throw error
  }
}

/**
 * Create a new chuttable entry (POST)
 */
export const createChuttable = async (
  parcelleId: string | number,
  data: Omit<ChuttableData, 'id'>,
): Promise<ChuttableResponse> => {
  try {
    const response = await axios.post<ChuttableResponse>(`${CHUTTABLE_BASE_URL}/`, {
      id: parcelleId,
      ...data,
    })
    return response.data
  } catch (error) {
    throw error
  }
}

/**
 * Update an existing chuttable entry (PUT)
 */
export const updateChuttable = async (
  chuttableId: string | number,
  data: Omit<ChuttableData, 'id'>,
): Promise<ChuttableResponse> => {
  try {
    const response = await axios.put<ChuttableResponse>(
      `${CHUTTABLE_BASE_URL}/${chuttableId}/`,
      data,
    )
    return response.data
  } catch (error) {
    throw error
  }
}

/**
 * Create or update a chuttable entry
 * Automatically determines whether to POST or PUT based on existing data
 */
export const saveChuttable = async (
  parcelleId: string | number,
  data: Omit<ChuttableData, 'id'>,
  existingChuttableId?: string | number,
): Promise<ChuttableResponse> => {
  if (existingChuttableId) {
    // Update existing entry
    return updateChuttable(existingChuttableId, data)
  } else {
    // Create new entry
    return createChuttable(parcelleId, data)
  }
}

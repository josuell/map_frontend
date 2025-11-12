import axios from 'axios'

// Base URL for chuttable CRUD operations
const CHUTTABLE_BASE_URL = 'http://localhost:8000/chuttable-crud/chuttables'

// Types
export interface ChuttableData {
  id?: string | number
  chuttable: boolean
  sdp_brut: [string, string]
  sdp_minus_25: [string, string]
  shab: [string, string]
  stationnement: [string, string]
}

export interface ChuttableResponse {
  id: string | number
  chuttable: boolean
  sdp_brut: [string, string]
  sdp_minus_25: [string, string]
  shab: [string, string]
  stationnement: [string, string]
  notTreated?: boolean
}

/**
 * Fetch chuttable status by parcelle ID
 * Returns null if not found (404)
 */
export const fetchChuttableStatus = async (
  parcelleId: string | number,
): Promise<ChuttableResponse | null> => {
  try {
    const response = await axios.get<ChuttableResponse>(
      `${CHUTTABLE_BASE_URL}/${parcelleId}/`,
    )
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
    console.error('Error creating chuttable:', error)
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
    console.error('Error updating chuttable:', error)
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

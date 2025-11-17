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

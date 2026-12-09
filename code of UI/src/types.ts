export type Screen =
  | "login"
  | "register"
  | "dashboard"
  | "my-vehicles"
  | "vehicle-detail"
  | "new-inspection"
  | "inspection-results"
  | "inspection-history"
  | "reports"
  | "photo-comparison"
  | "repair-estimates"
  | "nearby-garages"
  | "ai-assistant"
  | "analytics"
  | "settings"

export type Severity = "minor" | "moderate" | "severe"
export type UserRole = "customer" | "inspector" | "admin"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
}

export interface RegisterRequest {
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthUser {
  id: number
  email: string
  role: UserRole | string
  fullName?: string
  createdAt?: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  user: AuthUser
}

export interface BBox {
  x: number
  y: number
  w: number
  h: number
}

export interface Damage {
  id: string
  part: string
  type: string
  severity: Severity
  confidence: number
  costMin: number
  costMax: number
  recommendation: string
  bbox: BBox
  imageIndex: number
}

export interface InspectionImage {
  label: string
  url: string
  damages: string[]
}

export interface Inspection {
  id: string
  vehicleId: string
  date: string
  status: "completed" | "processing" | "pending"
  damages: Damage[]
  images: InspectionImage[]
  overallScore: number
  totalCostMin: number
  totalCostMax: number
  aiInsights: string[]
}

export interface Vehicle {
  id: string
  make: string
  model: string
  year: number
  registration: string
  color: string
  image: string
  inspections: string[]
  healthScore: number
  latestInspectionDate?: string
}

export interface VehicleFormData {
  make: string
  model: string
  year: number
  registration: string
  color: string
  image: string
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: string
}

export interface AppState {
  currentScreen: Screen
  selectedVehicleId: string | null
  selectedInspectionId: string | null
  user: User
  inspectionStep: number
  setScreen: (screen: Screen) => void
  setSelectedVehicle: (id: string | null) => void
  setSelectedInspection: (id: string | null) => void
  setInspectionStep: (step: number) => void
}

// API Service Layer DTOs for FastAPI Integration
export interface CreateVehicleRequest {
  id?: string
  make: string
  model: string
  year: number
  registration: string
  color: string
  image: string
}

export interface UpdateVehicleRequest {
  make?: string
  model?: string
  year?: number
  registration?: string
  color?: string
  image?: string
  healthScore?: number
  latestInspectionDate?: string
}

export interface CreateInspectionRequest {
  id?: string
  vehicleId: string
  date?: string
  status?: "completed" | "processing" | "pending"
  damages?: Damage[]
  images?: InspectionImage[]
  overallScore?: number
  totalCostMin?: number
  totalCostMax?: number
  aiInsights?: string[]
}

export interface DeleteResponse {
  success: boolean
  id: string
  message?: string
}

export interface ApiErrorDetail {
  detail?: string | Array<{
    loc?: (string | number)[]
    msg?: string
    type?: string
  }>
  message?: string
  status?: number
}

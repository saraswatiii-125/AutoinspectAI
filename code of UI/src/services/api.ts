import type {
  Vehicle,
  Inspection,
  CreateVehicleRequest,
  UpdateVehicleRequest,
  CreateInspectionRequest,
  DeleteResponse,
  ApiErrorDetail,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  AuthUser,
} from "../types"

// Configurable base URL for future FastAPI backend integration
export const API_BASE_URL: string = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "")

// ==========================================
// In-Memory Token & Session Management
// ==========================================

let inMemoryToken: string | null = null

/**
 * Set the in-memory JWT access token.
 * Tokens are strictly held in runtime memory, never written to localStorage or sessionStorage.
 */
export function setAuthToken(token: string | null): void {
  inMemoryToken = token ? token.trim() : null
}

/**
 * Get the current in-memory JWT access token.
 */
export function getAuthToken(): string | null {
  return inMemoryToken
}

/**
 * Clear the in-memory JWT access token.
 */
export function clearAuthToken(): void {
  inMemoryToken = null
}

export type SessionExpiredHandler = () => void
let sessionExpiredHandler: SessionExpiredHandler | null = null
let isNotifyingSessionExpired = false

/**
 * Register a callback invoked when an authenticated request returns HTTP 401 Unauthorized.
 */
export function onSessionExpired(handler: SessionExpiredHandler | null): void {
  sessionExpiredHandler = handler
}

/**
 * Custom error class for API request failures.
 * Captures HTTP status code and FastAPI-formatted error details.
 */
export class ApiError extends Error {
  status: number
  detail?: string | unknown
  data?: unknown

  constructor(
    status: number,
    message: string,
    detail?: unknown,
    data?: unknown,
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.detail = detail
    this.data = data
  }
}

/**
 * Format error message from response data or FastAPI validation error.
 */
function extractErrorMessage(status: number, data: unknown): string {
  if (data && typeof data === "object") {
    const errorObj = data as ApiErrorDetail
    if (typeof errorObj.detail === "string") {
      return errorObj.detail
    }
    if (Array.isArray(errorObj.detail) && errorObj.detail.length > 0) {
      const firstError = errorObj.detail[0]
      if (firstError?.msg) {
        const field = firstError.loc ? firstError.loc.join(".") : "field"
        return `${field}: ${firstError.msg}`
      }
    }
    if (typeof errorObj.message === "string") {
      return errorObj.message
    }
  }
  return `API request failed with status ${status}`
}

/**
 * Base fetch wrapper handling JSON, HTTP 204 No Content, HTTP errors, and network failures safely.
 * Automatically injects the in-memory Authorization Bearer token on protected endpoints.
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}/${endpoint.replace(/^\/+/, "")}`

  const isPublicAuth =
    endpoint.includes("/api/auth/login") ||
    endpoint.includes("/api/auth/register")

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...((options.headers as Record<string, string>) || {}),
  }

  // Inject in-memory Bearer token for protected requests
  if (!isPublicAuth && inMemoryToken && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${inMemoryToken}`
  }

  // Set Content-Type only if there is a body and it is not already specified
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json"
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...options,
      headers,
    })
  } catch (networkError) {
    const errorMsg =
      networkError instanceof Error ? networkError.message : "Network failure"
    throw new ApiError(
      0,
      `Cannot connect to API backend at ${url} (${errorMsg}). Backend service may be offline.`,
      networkError,
    )
  }

  // Handle HTTP 204 (No Content) or 205 (Reset Content)
  if (response.status === 204 || response.status === 205) {
    return { success: true } as unknown as T
  }

  // Safely parse response payload
  const contentType = response.headers.get("content-type") || ""
  let data: unknown
  if (contentType.includes("application/json")) {
    try {
      data = await response.json()
    } catch {
      data = null
    }
  } else {
    try {
      data = await response.text()
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    // HTTP 401 Unauthorized handling on protected requests: invalidate in-memory session
    if (response.status === 401 && !isPublicAuth) {
      clearAuthToken()
      if (sessionExpiredHandler && !isNotifyingSessionExpired) {
        isNotifyingSessionExpired = true
        try {
          sessionExpiredHandler()
        } finally {
          setTimeout(() => {
            isNotifyingSessionExpired = false
          }, 500)
        }
      }
      const message =
        extractErrorMessage(response.status, data) ||
        "Session expired or invalid authentication credentials."
      throw new ApiError(
        401,
        message,
        (data as ApiErrorDetail)?.detail,
        data,
      )
    }

    // HTTP 403 Forbidden handling: authenticated user lacks permission (DO NOT treat as automatic logout)
    if (response.status === 403) {
      const message =
        extractErrorMessage(response.status, data) ||
        "Access forbidden: You do not have permission to access this resource."
      throw new ApiError(
        403,
        message,
        (data as ApiErrorDetail)?.detail,
        data,
      )
    }

    const message = extractErrorMessage(response.status, data)
    throw new ApiError(
      response.status,
      message,
      (data as ApiErrorDetail)?.detail,
      data,
    )
  }

  return data as T
}

// ==========================================
// Vehicle API Endpoints
// ==========================================

/**
 * Fetch all vehicles from the backend.
 * Endpoint: GET /api/vehicles
 */
export async function fetchVehicles(): Promise<Vehicle[]> {
  return request<Vehicle[]>("/api/vehicles", {
    method: "GET",
  })
}

/**
 * Fetch a single vehicle by ID.
 * Endpoint: GET /api/vehicles/{id}
 */
export async function fetchVehicleById(id: string): Promise<Vehicle> {
  return request<Vehicle>(`/api/vehicles/${encodeURIComponent(id)}`, {
    method: "GET",
  })
}

/**
 * Create a new vehicle.
 * Endpoint: POST /api/vehicles
 */
export async function createVehicle(
  data: CreateVehicleRequest,
): Promise<Vehicle> {
  return request<Vehicle>("/api/vehicles", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

/**
 * Update an existing vehicle.
 * Endpoint: PUT /api/vehicles/{id}
 */
export async function updateVehicle(
  id: string,
  data: UpdateVehicleRequest,
): Promise<Vehicle> {
  return request<Vehicle>(`/api/vehicles/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

/**
 * Delete a vehicle by ID.
 * Endpoint: DELETE /api/vehicles/{id}
 */
export async function deleteVehicle(id: string): Promise<DeleteResponse> {
  return request<DeleteResponse>(`/api/vehicles/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

// ==========================================
// Inspection API Endpoints
// ==========================================

/**
 * Fetch inspection history with optional vehicleId filter.
 * Endpoint: GET /api/inspections[?vehicleId=...]
 */
export async function fetchInspections(
  vehicleId?: string,
): Promise<Inspection[]> {
  const query = vehicleId ? `?vehicleId=${encodeURIComponent(vehicleId)}` : ""
  return request<Inspection[]>(`/api/inspections${query}`, {
    method: "GET",
  })
}

/**
 * Fetch a single inspection result by ID.
 * Endpoint: GET /api/inspections/{id}
 */
export async function fetchInspectionById(id: string): Promise<Inspection> {
  return request<Inspection>(`/api/inspections/${encodeURIComponent(id)}`, {
    method: "GET",
  })
}

/**
 * Create a new inspection record.
 * Endpoint: POST /api/inspections
 */
export async function createInspection(
  data: CreateInspectionRequest,
): Promise<Inspection> {
  return request<Inspection>("/api/inspections", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

// ==========================================
// Authentication API Endpoints
// ==========================================

/**
 * Register a new customer account.
 * Endpoint: POST /api/auth/register
 * Strictly creates a customer account. Client cannot specify role or user ID.
 */
export async function register(
  credentials: RegisterRequest,
): Promise<AuthUser> {
  return request<AuthUser>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(credentials),
  })
}

/**
 * Authenticate with email and password to receive a JWT access token.
 * Endpoint: POST /api/auth/login
 */
export async function login(credentials: LoginRequest): Promise<AuthResponse> {
  const response = await request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  })

  // Defensive normalization for token field names in case backend sends snake_case or camelCase
  const raw = response as unknown as Record<string, unknown>
  const accessToken =
    (typeof response.accessToken === "string" && response.accessToken) ||
    (typeof raw.access_token === "string" && raw.access_token) ||
    ""
  const tokenType =
    (typeof response.tokenType === "string" && response.tokenType) ||
    (typeof raw.token_type === "string" && raw.token_type) ||
    "bearer"

  // Automatically establish in-memory session upon successful login
  if (accessToken) {
    setAuthToken(accessToken)
  }

  return {
    accessToken,
    tokenType,
    user: response.user,
  }
}

/**
 * Log out the current user, completely purging the in-memory token.
 */
export function logout(): void {
  clearAuthToken()
}

/**
 * Retrieve the profile of the currently authenticated user.
 * Endpoint: GET /api/auth/me
 */
export async function fetchCurrentUser(token?: string): Promise<AuthUser> {
  const headers: Record<string, string> = {}
  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }
  return request<AuthUser>("/api/auth/me", {
    method: "GET",
    headers,
  })
}

// Default export consolidating the API service layer
const api = {
  setAuthToken,
  getAuthToken,
  clearAuthToken,
  onSessionExpired,
  register,
  login,
  logout,
  fetchCurrentUser,
  fetchVehicles,
  fetchVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  fetchInspections,
  fetchInspectionById,
  createInspection,
}

export default api

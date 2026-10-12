import type {
  Vehicle,
  Inspection,
  CreateVehicleRequest,
  UpdateVehicleRequest,
  CreateInspectionRequest,
  DeleteResponse,
  ApiErrorDetail,
} from "../types"

// Configurable base URL for future FastAPI backend integration
export const API_BASE_URL: string = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "")

/**
 * Custom error class for API request failures.
 * Captures HTTP status code and FastAPI-formatted error details.
 */
export class ApiError extends Error {
  status: number
  detail?: string | unknown
  data?: unknown

  constructor(status: number, message: string, detail?: unknown, data?: unknown) {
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
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}/${endpoint.replace(/^\/+/, "")}`

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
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

// Default export consolidating the API service layer
const api = {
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


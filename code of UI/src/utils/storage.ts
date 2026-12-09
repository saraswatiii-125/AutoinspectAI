/**
 * Secure User-Isolated Storage Utility
 * AutoInspect AI — Branch 1 (Batch 3, Step 34)
 *
 * Enforces strict user-namespaced caching, corrupted data handling,
 * and complete cleanup of sensitive records on logout.
 */

import type { Vehicle, Inspection } from "../types"

export const LEGACY_STORAGE_KEYS = [
  "autoinspect_vehicles",
  "autoinspect_inspections",
  "autoinspect_selected_vehicle_id",
  "autoinspect_settings_profile",
  "autoinspect_settings_notifications",
]

/**
 * Remove legacy un-scoped cache keys from browser localStorage.
 */
export function purgeLegacyStorage(): void {
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(key)
    }
  } catch {
    // Ignore environments where localStorage is restricted
  }
}

/**
 * Generate a namespaced storage key tied strictly to the authenticated user ID.
 */
export function getUserStorageKey(
  userId: number | string,
  resource: string,
): string {
  return `autoinspect_u${userId}_${resource}`
}

/**
 * Safely load cached vehicles for a specific authenticated user.
 * Validates data integrity and handles corrupted entries.
 */
export function loadUserVehicles(userId: number | string): Vehicle[] | null {
  try {
    const raw = localStorage.getItem(getUserStorageKey(userId, "vehicles"))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (v) =>
          v &&
          typeof v === "object" &&
          typeof v.id === "string" &&
          typeof v.make === "string" &&
          typeof v.model === "string",
      )
    }
  } catch {
    try {
      localStorage.removeItem(getUserStorageKey(userId, "vehicles"))
    } catch {
      // Ignore
    }
  }
  return null
}

/**
 * Safely persist cached vehicles scoped to a specific authenticated user.
 */
export function saveUserVehicles(
  userId: number | string,
  vehicles: Vehicle[],
): void {
  try {
    if (!Array.isArray(vehicles)) return
    localStorage.setItem(
      getUserStorageKey(userId, "vehicles"),
      JSON.stringify(vehicles),
    )
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Safely load cached inspections for a specific authenticated user.
 */
export function loadUserInspections(
  userId: number | string,
): Inspection[] | null {
  try {
    const raw = localStorage.getItem(getUserStorageKey(userId, "inspections"))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (i) =>
          i &&
          typeof i === "object" &&
          typeof i.id === "string" &&
          typeof i.vehicleId === "string",
      )
    }
  } catch {
    try {
      localStorage.removeItem(getUserStorageKey(userId, "inspections"))
    } catch {
      // Ignore
    }
  }
  return null
}

/**
 * Safely persist cached inspections scoped to a specific authenticated user.
 */
export function saveUserInspections(
  userId: number | string,
  inspections: Inspection[],
): void {
  try {
    if (!Array.isArray(inspections)) return
    localStorage.setItem(
      getUserStorageKey(userId, "inspections"),
      JSON.stringify(inspections),
    )
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Purge all sensitive records for a user from browser storage upon logout.
 * Preserves harmless UI preferences (e.g. sidebar collapsed, notification toggles).
 */
export function purgeUserData(userId?: number | string | null): void {
  purgeLegacyStorage()
  if (userId) {
    try {
      localStorage.removeItem(getUserStorageKey(userId, "vehicles"))
      localStorage.removeItem(getUserStorageKey(userId, "inspections"))
      localStorage.removeItem(getUserStorageKey(userId, "selected_vehicle_id"))
      localStorage.removeItem(getUserStorageKey(userId, "settings_profile"))
      localStorage.removeItem(getUserStorageKey(userId, "settings_notifications"))
    } catch {
      // Ignore
    }
  }
}


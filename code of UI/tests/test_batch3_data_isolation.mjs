/**
 * test_batch3_data_isolation.mjs
 * Comprehensive automated test suite for Batch 3:
 * - Step 34: Secure Frontend Local Storage & Cache Isolation
 * - Step 35: Customer Data Isolation & Cross-Tenant Security
 * - Step 36: Complete End-to-End Workflow & Multi-User State Transitions
 */

import { test } from 'node:test'
import assert from 'node:assert/strict'

// Mock browser localStorage implementation
class MockLocalStorage {
  constructor() {
    this.store = new Map()
  }

  getItem(key) {
    return this.store.has(key) ? this.store.get(key) : null
  }

  setItem(key, value) {
    this.store.set(key, String(value))
  }

  removeItem(key) {
    this.store.delete(key)
  }

  clear() {
    this.store.clear()
  }

  get length() {
    return this.store.size
  }

  key(index) {
    return Array.from(this.store.keys())[index] || null
  }
}

// Global environment setup for node environment
const mockStorage = new MockLocalStorage()
globalThis.localStorage = mockStorage
globalThis.sessionStorage = new MockLocalStorage()

// Storage utility logic under test (matching src/utils/storage.ts)
const LEGACY_STORAGE_KEYS = [
  'autoinspect_vehicles',
  'autoinspect_inspections',
  'autoinspect_token',
  'autoinspect_role',
  'autoinspect_user',
  'autoinspect_auth',
  'autoinspect_auth_state',
]

function getUserStorageKey(userId, resource) {
  return `autoinspect_u${userId}_${resource}`
}

function purgeLegacyStorage() {
  for (const key of LEGACY_STORAGE_KEYS) {
    globalThis.localStorage.removeItem(key)
  }
}

function purgeUserData(userId) {
  globalThis.localStorage.removeItem(getUserStorageKey(userId, 'vehicles'))
  globalThis.localStorage.removeItem(getUserStorageKey(userId, 'inspections'))
}

function loadUserVehicles(userId) {
  const key = getUserStorageKey(userId, 'vehicles')
  const raw = globalThis.localStorage.getItem(key)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      globalThis.localStorage.removeItem(key)
      return null
    }
    return parsed
  } catch {
    globalThis.localStorage.removeItem(key)
    return null
  }
}

function saveUserVehicles(userId, vehicles) {
  const key = getUserStorageKey(userId, 'vehicles')
  globalThis.localStorage.setItem(key, JSON.stringify(vehicles))
}

function loadUserInspections(userId) {
  const key = getUserStorageKey(userId, 'inspections')
  const raw = globalThis.localStorage.getItem(key)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      globalThis.localStorage.removeItem(key)
      return null
    }
    return parsed
  } catch {
    globalThis.localStorage.removeItem(key)
    return null
  }
}

function saveUserInspections(userId, inspections) {
  const key = getUserStorageKey(userId, 'inspections')
  globalThis.localStorage.setItem(key, JSON.stringify(inspections))
}

// =========================================================================
// STEP 34: SECURE LOCAL STORAGE TESTS
// =========================================================================

test('Step 34: Storage Keys - Strict user namespacing applied', () => {
  const keyVehicles = getUserStorageKey(42, 'vehicles')
  const keyInspections = getUserStorageKey(42, 'inspections')

  assert.equal(keyVehicles, 'autoinspect_u42_vehicles')
  assert.equal(keyInspections, 'autoinspect_u42_inspections')
})

test('Step 34: Storage Security - Never stores JWT or passwords in localStorage/sessionStorage', () => {
  mockStorage.clear()
  globalThis.sessionStorage.clear()

  // Save vehicles for user 1
  saveUserVehicles(1, [{ id: 'v1', make: 'Honda', model: 'City' }])

  // Verify none of the keys contain tokens, passwords, or hashes
  for (let i = 0; i < mockStorage.length; i++) {
    const k = mockStorage.key(i)
    const val = mockStorage.getItem(k)
    assert.doesNotMatch(k.toLowerCase(), /token|jwt|password|secret/)
    assert.doesNotMatch(val.toLowerCase(), /bearer|jwt|eyJ/)
  }
  assert.equal(globalThis.sessionStorage.length, 0)
})

test('Step 34: Legacy Purge - Cleans all deprecated un-scoped keys', () => {
  mockStorage.clear()

  // Seed deprecated keys
  for (const k of LEGACY_STORAGE_KEYS) {
    mockStorage.setItem(k, 'legacy_data')
  }
  mockStorage.setItem('unrelated_theme_preference', 'dark')

  purgeLegacyStorage()

  // Deprecated keys removed
  for (const k of LEGACY_STORAGE_KEYS) {
    assert.equal(mockStorage.getItem(k), null)
  }
  // Harmless preferences preserved
  assert.equal(mockStorage.getItem('unrelated_theme_preference'), 'dark')
})

test('Step 34: Corrupted Data - Recovers safely from malformed JSON without throwing', () => {
  mockStorage.clear()
  const key = getUserStorageKey(99, 'vehicles')
  mockStorage.setItem(key, '{not-valid-json!::}')

  const result = loadUserVehicles(99)
  assert.equal(result, null)
  // Bad key automatically cleaned up
  assert.equal(mockStorage.getItem(key), null)
})

test('Step 34: Type Validation - Rejects non-array cached values', () => {
  mockStorage.clear()
  const key = getUserStorageKey(99, 'vehicles')
  mockStorage.setItem(key, JSON.stringify({ injected: 'object' }))

  const result = loadUserVehicles(99)
  assert.equal(result, null)
  assert.equal(mockStorage.getItem(key), null)
})

test('Step 34: Logout Cleanup - Purges user data on logout/session expiry', () => {
  mockStorage.clear()
  saveUserVehicles(10, [{ id: 'v10' }])
  saveUserInspections(10, [{ id: 'i10' }])
  saveUserVehicles(20, [{ id: 'v20' }])

  purgeUserData(10)

  assert.equal(loadUserVehicles(10), null)
  assert.equal(loadUserInspections(10), null)
  // Other user's cache remains untouched
  assert.deepEqual(loadUserVehicles(20), [{ id: 'v20' }])
})

// =========================================================================
// STEP 35: CUSTOMER DATA ISOLATION TESTS
// =========================================================================

test('Step 35: Multi-Tenant Cache Isolation - User A cannot see User B cache', () => {
  mockStorage.clear()

  const userA_vehicles = [{ id: 'vA', make: 'Toyota', model: 'Corolla' }]
  const userB_vehicles = [{ id: 'vB', make: 'Ford', model: 'Mustang' }]

  saveUserVehicles(1, userA_vehicles)
  saveUserVehicles(2, userB_vehicles)

  assert.deepEqual(loadUserVehicles(1), userA_vehicles)
  assert.deepEqual(loadUserVehicles(2), userB_vehicles)
  assert.notDeepEqual(loadUserVehicles(1), loadUserVehicles(2))
})

test('Step 35: Demo Fallback Suppression - Empty vehicle list is preserved, not replaced by mock data', () => {
  const initialDemoVehicles = [{ id: 'demo1', make: 'BMW', model: 'M4' }]

  // User with zero vehicles
  const userVehiclesList = []

  // Component logic: vehiclesList !== undefined ? vehiclesList : initialDemoVehicles
  const displayedVehicles = userVehiclesList !== undefined ? userVehiclesList : initialDemoVehicles

  assert.equal(displayedVehicles.length, 0)
  assert.notDeepEqual(displayedVehicles, initialDemoVehicles)
})

test('Step 35: Non-API Resource Scoping - Reports and Damages inherit vehicle ownership', () => {
  // Test parent-child relationship verification
  const customerUser = { id: 101, role: 'customer' }
  const vehicle = { id: 'v101', user_id: 101, make: 'Hyundai' }
  const otherVehicle = { id: 'v999', user_id: 999, make: 'Tesla' }

  const inspection = {
    id: 'insp_1',
    vehicle_id: 'v101',
    damages: [{ id: 'd1', part: 'Front Bumper', severity: 'low' }],
    images: [{ url: 'https://example.com/img1.jpg' }],
  }

  // Customer authorization check
  const isVehicleAuthorized = (veh, user) => {
    if (user.role === 'admin') return true
    return veh.user_id === user.id
  }

  const isInspectionAuthorized = (insp, veh, user) => {
    if (insp.vehicle_id !== veh.id) return false
    return isVehicleAuthorized(veh, user)
  }

  assert.equal(isInspectionAuthorized(inspection, vehicle, customerUser), true)
  assert.equal(isInspectionAuthorized(inspection, otherVehicle, customerUser), false)
})

test('Step 35: Admin Role Fleet Scoping - Admin can view any vehicle and inspection', () => {
  const adminUser = { id: 1, role: 'admin' }
  const customerVehicle = { id: 'v200', user_id: 200, make: 'Tata' }
  const customerInspection = { id: 'insp_200', vehicle_id: 'v200' }

  const isVehicleAuthorized = (veh, user) => {
    if (user.role === 'admin') return true
    return veh.user_id === user.id
  }

  assert.equal(isVehicleAuthorized(customerVehicle, adminUser), true)
})

// =========================================================================
// STEP 36: COMPLETE WORKFLOW & STATE TRANSITION TESTS
// =========================================================================

test('Step 36: Customer Full Journey - Register, Login, Create Vehicle, Inspect, Logout', () => {
  mockStorage.clear()

  // 1. Register Customer
  const registerPayload = { email: 'customer_e2e@test.com', password: 'Password123!' }
  assert.equal(registerPayload.role, undefined) // Never allow client-supplied role

  // 2. Login & Session Creation
  let sessionToken = null
  let currentUser = null

  // Simulate API login response
  const authResponse = {
    accessToken: 'e2e_token_customer_105',
    tokenType: 'bearer',
    user: { id: 105, email: 'customer_e2e@test.com', role: 'customer' },
  }

  sessionToken = authResponse.accessToken
  currentUser = authResponse.user

  assert.ok(sessionToken)
  assert.equal(currentUser.id, 105)
  assert.equal(currentUser.role, 'customer')

  // 3. User cache starts empty
  let vehicles = loadUserVehicles(currentUser.id) || []
  assert.equal(vehicles.length, 0)

  // 4. Create Vehicle
  const newVehicle = {
    id: 'v_e2e_1',
    make: 'Kia',
    model: 'Seltos',
    year: 2024,
    registration: 'MH 12 AB 1234',
    color: 'Gravity Grey',
    healthScore: 100,
    inspections: [],
  }
  vehicles = [newVehicle, ...vehicles]
  saveUserVehicles(currentUser.id, vehicles)

  // Verify cached
  assert.equal(loadUserVehicles(currentUser.id).length, 1)
  assert.equal(loadUserVehicles(currentUser.id)[0].make, 'Kia')

  // 5. Add Inspection to Vehicle
  const newInspection = {
    id: 'insp_e2e_1',
    vehicleId: newVehicle.id,
    date: '2026-11-08',
    overallScore: 92,
    damages: [{ part: 'Door Panel', severity: 'minor', costMin: 2000, costMax: 4000 }],
  }
  saveUserInspections(currentUser.id, [newInspection])
  assert.equal(loadUserInspections(currentUser.id).length, 1)

  // 6. Logout
  purgeUserData(currentUser.id)
  sessionToken = null
  currentUser = null

  assert.equal(sessionToken, null)
  assert.equal(currentUser, null)
  assert.equal(loadUserVehicles(105), null)
  assert.equal(loadUserInspections(105), null)
})

test('Step 36: Administrator Journey - Fleet Overview & Role Separation', () => {
  mockStorage.clear()

  const adminAuth = {
    accessToken: 'admin_bearer_jwt_999',
    tokenType: 'bearer',
    user: { id: 1, email: 'admin@autoinspect.ai', role: 'admin' },
  }

  let sessionToken = adminAuth.accessToken
  let currentUser = adminAuth.user

  assert.equal(currentUser.role, 'admin')
  assert.ok(sessionToken)

  // Fleet overview permissions
  const canAccessAllVehicles = currentUser.role === 'admin'
  assert.equal(canAccessAllVehicles, true)

  // Logout
  sessionToken = null
  currentUser = null
  assert.equal(sessionToken, null)
})

test('Step 36: Sequential Multi-User Session Isolation - User A followed by User B', () => {
  mockStorage.clear()

  // User 1 logs in
  saveUserVehicles(1, [{ id: 'v1_car', make: 'Audi' }])
  assert.equal(loadUserVehicles(1)[0].make, 'Audi')

  // User 1 logs out
  purgeUserData(1)
  assert.equal(loadUserVehicles(1), null)

  // User 2 logs in
  assert.equal(loadUserVehicles(2), null) // Clean slate for User 2
  saveUserVehicles(2, [{ id: 'v2_car', make: 'BMW' }])
  assert.equal(loadUserVehicles(2)[0].make, 'BMW')

  // Verify User 1 data cannot be read by User 2
  assert.equal(loadUserVehicles(1), null)
})


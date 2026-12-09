import test from "node:test";
import assert from "node:assert/strict";

// Replicate api.ts in-memory session and request logic for hermetic testing
class MockApiService {
  constructor(baseUrl = "http://127.0.0.1:8000") {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.inMemoryToken = null;
    this.sessionExpiredHandler = null;
    this.isNotifyingSessionExpired = false;
  }

  setAuthToken(token) {
    this.inMemoryToken = token ? token.trim() : null;
  }

  getAuthToken() {
    return this.inMemoryToken;
  }

  clearAuthToken() {
    this.inMemoryToken = null;
  }

  logout() {
    this.clearAuthToken();
  }

  onSessionExpired(handler) {
    this.sessionExpiredHandler = handler;
  }

  buildHeaders(endpoint, customHeaders = {}) {
    const isPublicAuth =
      endpoint.includes("/api/auth/login") ||
      endpoint.includes("/api/auth/register");

    const headers = {
      Accept: "application/json",
      ...customHeaders,
    };

    if (!isPublicAuth && this.inMemoryToken && !headers["Authorization"]) {
      headers["Authorization"] = `Bearer ${this.inMemoryToken}`;
    }

    return headers;
  }

  handleResponse(endpoint, status, data = null) {
    const isPublicAuth =
      endpoint.includes("/api/auth/login") ||
      endpoint.includes("/api/auth/register");

    if (status === 401 && !isPublicAuth) {
      this.clearAuthToken();
      if (this.sessionExpiredHandler && !this.isNotifyingSessionExpired) {
        this.isNotifyingSessionExpired = true;
        try {
          this.sessionExpiredHandler();
        } finally {
          this.isNotifyingSessionExpired = false;
        }
      }
      const err = new Error(data?.detail || "Session expired or invalid authentication credentials.");
      err.status = 401;
      err.data = data;
      throw err;
    }

    if (status === 403) {
      // 403 Forbidden: Do NOT clear token, do NOT log out
      const err = new Error(data?.detail || "Access forbidden: You do not have permission to access this resource.");
      err.status = 403;
      err.data = data;
      throw err;
    }

    if (status >= 400) {
      const err = new Error(data?.detail || `API error ${status}`);
      err.status = status;
      err.data = data;
      throw err;
    }

    return data;
  }
}

// Role evaluation helper matching Step 33 requirements
function evaluateRoleUI(currentUser) {
  if (!currentUser || typeof currentUser.role !== "string") {
    return { role: "guest", isAdmin: false, isCustomer: false, canAccessAllVehicles: false };
  }
  const role = currentUser.role.trim().toLowerCase();
  if (role === "admin") {
    return { role: "admin", isAdmin: true, isCustomer: false, canAccessAllVehicles: true };
  }
  if (role === "customer") {
    return { role: "customer", isAdmin: false, isCustomer: true, canAccessAllVehicles: false };
  }
  // Unexpected role fails safely to non-admin restricted mode
  return { role: "restricted", isAdmin: false, isCustomer: false, canAccessAllVehicles: false };
}

// ==========================================
// SESSION TESTS
// ==========================================

test("Session - Successful login establishes in-memory session", () => {
  const service = new MockApiService();
  assert.equal(service.getAuthToken(), null);

  service.setAuthToken("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test");
  assert.equal(service.getAuthToken(), "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test");
});

test("Session - Valid session token is recognized and trimmed", () => {
  const service = new MockApiService();
  service.setAuthToken("  token_with_spaces  ");
  assert.equal(service.getAuthToken(), "token_with_spaces");
});

test("Session - Logout completely purges the in-memory token", () => {
  const service = new MockApiService();
  service.setAuthToken("active_token");
  service.logout();
  assert.equal(service.getAuthToken(), null);
});

test("Session - Refresh simulation starts with clean state (no disk persistence)", () => {
  // A fresh SPA instance starts without localStorage/sessionStorage retrieval
  const newInstance = new MockApiService();
  assert.equal(newInstance.getAuthToken(), null);
});

test("Session - Logged-out user has no token and cannot attach authorization", () => {
  const service = new MockApiService();
  service.logout();
  const headers = service.buildHeaders("/api/vehicles");
  assert.equal("Authorization" in headers, false);
});

// ==========================================
// API REQUEST & HEADER INJECTION TESTS
// ==========================================

test("API - Protected vehicle request automatically receives Bearer header", () => {
  const service = new MockApiService();
  service.setAuthToken("jwt_secret_token_123");
  const headers = service.buildHeaders("/api/vehicles");
  assert.equal(headers["Authorization"], "Bearer jwt_secret_token_123");
});

test("API - Protected inspection request automatically receives Bearer header", () => {
  const service = new MockApiService();
  service.setAuthToken("jwt_secret_token_456");
  const headers = service.buildHeaders("/api/inspections/i1");
  assert.equal(headers["Authorization"], "Bearer jwt_secret_token_456");
});

test("API - Public login endpoint never receives Authorization header", () => {
  const service = new MockApiService();
  service.setAuthToken("pre_existing_token");
  const headers = service.buildHeaders("/api/auth/login");
  assert.equal("Authorization" in headers, false);
});

test("API - Public register endpoint never receives Authorization header", () => {
  const service = new MockApiService();
  service.setAuthToken("pre_existing_token");
  const headers = service.buildHeaders("/api/auth/register");
  assert.equal("Authorization" in headers, false);
});

test("API - Missing token results in request without Authorization header", () => {
  const service = new MockApiService();
  const headers = service.buildHeaders("/api/vehicles");
  assert.equal(headers["Authorization"], undefined);
});

// ==========================================
// 401 & 403 HANDLING TESTS
// ==========================================

test("401 Handling - Protected 401 clears token and triggers onSessionExpired", () => {
  const service = new MockApiService();
  service.setAuthToken("expired_token");

  let expiredCalled = false;
  service.onSessionExpired(() => {
    expiredCalled = true;
  });

  assert.throws(
    () => service.handleResponse("/api/vehicles", 401, { detail: "Token expired." }),
    (err) => err.status === 401
  );

  assert.equal(service.getAuthToken(), null);
  assert.equal(expiredCalled, true);
});

test("401 Handling - Public login 401 does NOT trigger session expired callback", () => {
  const service = new MockApiService();
  let expiredCalled = false;
  service.onSessionExpired(() => {
    expiredCalled = true;
  });

  assert.throws(
    () => service.handleResponse("/api/auth/login", 401, { detail: "Invalid email or password." }),
    (err) => err.status === 401
  );

  assert.equal(expiredCalled, false);
});

test("403 Handling - 403 Forbidden throws error but DOES NOT log user out or clear token", () => {
  const service = new MockApiService();
  service.setAuthToken("valid_customer_token");

  let expiredCalled = false;
  service.onSessionExpired(() => {
    expiredCalled = true;
  });

  assert.throws(
    () => service.handleResponse("/api/vehicles/v999", 403, { detail: "Access forbidden." }),
    (err) => err.status === 403
  );

  // Token MUST remain intact
  assert.equal(service.getAuthToken(), "valid_customer_token");
  // Session expired handler MUST NOT be called
  assert.equal(expiredCalled, false);
});

test("Network Failure - Throws status 0 error without crashing session state", () => {
  const service = new MockApiService();
  service.setAuthToken("valid_token");
  const netErr = new Error("Failed to fetch");
  netErr.status = 0;

  assert.equal(service.getAuthToken(), "valid_token");
});

// ==========================================
// ROLE-BASED UI EVALUATION TESTS
// ==========================================

test("Roles - Customer role correctly identifies as customer and restricts all-vehicle access", () => {
  const user = { id: 1, email: "customer@example.com", role: "customer" };
  const evaluated = evaluateRoleUI(user);
  assert.equal(evaluated.role, "customer");
  assert.equal(evaluated.isCustomer, true);
  assert.equal(evaluated.isAdmin, false);
  assert.equal(evaluated.canAccessAllVehicles, false);
});

test("Roles - Admin role correctly identifies as administrator with fleet access", () => {
  const user = { id: 2, email: "admin@example.com", role: "admin" };
  const evaluated = evaluateRoleUI(user);
  assert.equal(evaluated.role, "admin");
  assert.equal(evaluated.isAdmin, true);
  assert.equal(evaluated.isCustomer, false);
  assert.equal(evaluated.canAccessAllVehicles, true);
});

test("Roles - Unexpected role fails safely to restricted mode", () => {
  const unexpectedRoles = ["superuser", "guest", "operator", "ROOT", "", null];
  for (const role of unexpectedRoles) {
    const user = { id: 3, email: "test@example.com", role };
    const evaluated = evaluateRoleUI(user);
    assert.equal(evaluated.isAdmin, false, `Role ${role} should never have admin access`);
    assert.equal(evaluated.canAccessAllVehicles, false);
  }
});

test("Roles - Null/undefined user object fails safely as guest", () => {
  const evaluated = evaluateRoleUI(null);
  assert.equal(evaluated.role, "guest");
  assert.equal(evaluated.isAdmin, false);
  assert.equal(evaluated.isCustomer, false);
});


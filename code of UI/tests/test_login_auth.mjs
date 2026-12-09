import test from "node:test"
import assert from "node:assert/strict"

// Validation helper replicating LoginScreen's validation logic
function validateLoginForm(email, password) {
  const trimmedEmail = (email || "").trim()
  if (!trimmedEmail) {
    return { valid: false, error: "Please enter your email address." }
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(trimmedEmail)) {
    return {
      valid: false,
      error: "Please enter a valid email address (e.g., name@example.com).",
    }
  }
  if (!password) {
    return { valid: false, error: "Please enter your password." }
  }
  return { valid: true, error: null, normalizedEmail: trimmedEmail }
}

// Error mapper replicating LoginScreen's ApiError categorization
function mapLoginError(err) {
  if (err && typeof err.status === "number") {
    if (err.status === 401) {
      return "Invalid email or password. Please check your credentials and try again."
    }
    if (err.status === 422) {
      return typeof err.message === "string"
        ? err.message
        : "Invalid email or password format."
    }
    if (err.status === 0) {
      return "Unable to connect to the authentication server. Please check your network or verify the backend is running."
    }
    if (err.status >= 500) {
      return "A server error occurred while signing in. Please try again later."
    }
    return err.message || "Authentication failed. Please try again."
  }
  if (err instanceof Error) {
    return err.message || "An unexpected error occurred."
  }
  return "An unexpected error occurred during login. Please try again."
}

// Contract normalizer replicating api.ts
function normalizeAuthResponse(raw) {
  const accessToken =
    (typeof raw.accessToken === "string" && raw.accessToken) ||
    (typeof raw.access_token === "string" && raw.access_token) ||
    ""
  const tokenType =
    (typeof raw.tokenType === "string" && raw.tokenType) ||
    (typeof raw.token_type === "string" && raw.token_type) ||
    "bearer"
  return {
    accessToken,
    tokenType,
    user: raw.user,
  }
}

test("Login Form Validation - Valid email and non-empty password pass", () => {
  const result = validateLoginForm("user@example.com", "SecretPass123!")
  assert.equal(result.valid, true)
  assert.equal(result.error, null)
  assert.equal(result.normalizedEmail, "user@example.com")
})

test("Login Form Validation - Trims surrounding whitespace from email", () => {
  const result = validateLoginForm("  user@example.com  ", "SecretPass123!")
  assert.equal(result.valid, true)
  assert.equal(result.normalizedEmail, "user@example.com")
})

test("Login Form Validation - Rejects empty email", () => {
  const result = validateLoginForm("", "password")
  assert.equal(result.valid, false)
  assert.equal(result.error, "Please enter your email address.")
})

test("Login Form Validation - Rejects whitespace-only email", () => {
  const result = validateLoginForm("   ", "password")
  assert.equal(result.valid, false)
  assert.equal(result.error, "Please enter your email address.")
})

test("Login Form Validation - Rejects invalid email formats", () => {
  const invalidEmails = [
    "not-an-email",
    "@missing-user.com",
    "missing-domain@",
    "spaces in@email.com",
    "missing-tld@domain",
  ]
  for (const email of invalidEmails) {
    const result = validateLoginForm(email, "password")
    assert.equal(result.valid, false, `Expected ${email} to be invalid`)
    assert.match(result.error, /valid email address/i)
  }
})

test("Login Form Validation - Rejects empty password", () => {
  const result = validateLoginForm("user@example.com", "")
  assert.equal(result.valid, false)
  assert.equal(result.error, "Please enter your password.")
})

test("Auth Response Normalization - Handles camelCase (Pydantic alias output)", () => {
  const backendResponse = {
    accessToken: "jwt.sample.token",
    tokenType: "bearer",
    user: {
      id: 42,
      email: "alfiya@example.com",
      role: "customer",
      createdAt: "2026-11-07T12:00:00Z",
    },
  }
  const normalized = normalizeAuthResponse(backendResponse)
  assert.equal(normalized.accessToken, "jwt.sample.token")
  assert.equal(normalized.tokenType, "bearer")
  assert.equal(normalized.user.id, 42)
  assert.equal(normalized.user.email, "alfiya@example.com")
  assert.equal(normalized.user.role, "customer")
})

test("Auth Response Normalization - Handles snake_case defensively", () => {
  const backendResponse = {
    access_token: "jwt.snake.token",
    token_type: "bearer",
    user: {
      id: 10,
      email: "admin@example.com",
      role: "admin",
    },
  }
  const normalized = normalizeAuthResponse(backendResponse)
  assert.equal(normalized.accessToken, "jwt.snake.token")
  assert.equal(normalized.tokenType, "bearer")
  assert.equal(normalized.user.role, "admin")
})

test("Login Error Mapping - Maps 401 to clear credential error without leaking stack", () => {
  const err = { status: 401, message: "Invalid email or password." }
  const userMsg = mapLoginError(err)
  assert.match(userMsg, /Invalid email or password/i)
  assert.doesNotMatch(userMsg, /stack|traceback|line/i)
})

test("Login Error Mapping - Maps status 0 to network offline error", () => {
  const err = { status: 0, message: "Network connection refused" }
  const userMsg = mapLoginError(err)
  assert.match(userMsg, /Unable to connect to the authentication server/i)
})

test("Login Error Mapping - Maps status 500 to generic server error without internal secrets", () => {
  const err = {
    status: 500,
    message: "Internal server error: DB connection failed",
  }
  const userMsg = mapLoginError(err)
  assert.match(userMsg, /A server error occurred while signing in/i)
  assert.doesNotMatch(userMsg, /DB connection failed/i)
})

test("Login Error Mapping - Maps 422 to validation error", () => {
  const err = {
    status: 422,
    message: "body.email: Invalid email address format.",
  }
  const userMsg = mapLoginError(err)
  assert.equal(userMsg, "body.email: Invalid email address format.")
})

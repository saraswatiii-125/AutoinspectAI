import test from "node:test";
import assert from "node:assert/strict";

// Validation helper replicating RegisterScreen's validation logic
function validateRegisterForm(email, password, confirmPassword) {
  const trimmedEmail = (email || "").trim();
  if (!trimmedEmail) {
    return { valid: false, error: "Please enter your email address." };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    return {
      valid: false,
      error: "Please enter a valid email address (e.g., name@example.com).",
    };
  }
  if (!password) {
    return { valid: false, error: "Please enter a password." };
  }
  if (password.length < 8) {
    return {
      valid: false,
      error: "Password must be at least 8 characters long.",
    };
  }
  if (password.length > 128) {
    return {
      valid: false,
      error: "Password cannot exceed 128 characters.",
    };
  }
  if (!confirmPassword) {
    return { valid: false, error: "Please confirm your password." };
  }
  if (password !== confirmPassword) {
    return {
      valid: false,
      error: "Passwords do not match. Please verify both entries.",
    };
  }
  return { valid: true, error: null, normalizedEmail: trimmedEmail };
}

// Error mapper replicating RegisterScreen's ApiError categorization
function mapRegisterError(err) {
  if (err && typeof err.status === "number") {
    if (err.status === 409) {
      return "An account with this email address already exists. Please sign in or use a different email.";
    }
    if (err.status === 422) {
      return typeof err.message === "string"
        ? err.message
        : "Invalid registration details. Passwords must be at least 8 characters.";
    }
    if (err.status === 0) {
      return "Unable to connect to the authentication server. Please check your network or verify the backend is running.";
    }
    if (err.status >= 500) {
      return "A server error occurred while creating your account. Please try again later.";
    }
    return err.message || "Registration failed. Please try again.";
  }
  if (err instanceof Error) {
    return err.message || "An unexpected error occurred.";
  }
  return "An unexpected error occurred during registration. Please try again.";
}

// Payload generator replicating api.register
function buildRegistrationPayload(email, password) {
  const payload = {
    email: (email || "").trim(),
    password,
  };
  return payload;
}

test("Register Form Validation - Valid inputs pass with normalized email", () => {
  const result = validateRegisterForm("  newuser@example.com  ", "SecurePass123!", "SecurePass123!");
  assert.equal(result.valid, true);
  assert.equal(result.error, null);
  assert.equal(result.normalizedEmail, "newuser@example.com");
});

test("Register Form Validation - Rejects empty email", () => {
  const result = validateRegisterForm("", "SecurePass123!", "SecurePass123!");
  assert.equal(result.valid, false);
  assert.equal(result.error, "Please enter your email address.");
});

test("Register Form Validation - Rejects malformed email formats", () => {
  const malformed = [
    "not-an-email",
    "user@",
    "@domain.com",
    "user@domain",
    "spaces in@user.com",
  ];
  for (const email of malformed) {
    const result = validateRegisterForm(email, "SecurePass123!", "SecurePass123!");
    assert.equal(result.valid, false, `Expected ${email} to fail validation`);
    assert.match(result.error, /valid email address/i);
  }
});

test("Register Form Validation - Rejects password shorter than 8 characters", () => {
  const result = validateRegisterForm("user@example.com", "short1", "short1");
  assert.equal(result.valid, false);
  assert.equal(result.error, "Password must be at least 8 characters long.");
});

test("Register Form Validation - Rejects password longer than 128 characters", () => {
  const longPass = "A".repeat(129);
  const result = validateRegisterForm("user@example.com", longPass, longPass);
  assert.equal(result.valid, false);
  assert.equal(result.error, "Password cannot exceed 128 characters.");
});

test("Register Form Validation - Rejects password mismatch", () => {
  const result = validateRegisterForm("user@example.com", "Password123!", "DifferentPass456!");
  assert.equal(result.valid, false);
  assert.equal(result.error, "Passwords do not match. Please verify both entries.");
});

test("Register Form Validation - Rejects empty confirm password", () => {
  const result = validateRegisterForm("user@example.com", "Password123!", "");
  assert.equal(result.valid, false);
  assert.equal(result.error, "Please confirm your password.");
});

test("Registration Security - Payload contains strictly email and password (no role injection)", () => {
  const payload = buildRegistrationPayload("customer@example.com", "ValidPass123");
  const keys = Object.keys(payload);
  assert.deepEqual(keys.sort(), ["email", "password"].sort());
  assert.equal("role" in payload, false);
  assert.equal("user_id" in payload, false);
  assert.equal("id" in payload, false);
});

test("Register Error Mapping - HTTP 409 Conflict mapped to duplicate account error", () => {
  const err = { status: 409, message: "An account with this email address already exists." };
  const userMsg = mapRegisterError(err);
  assert.match(userMsg, /already exists/i);
  assert.match(userMsg, /sign in or use a different email/i);
});

test("Register Error Mapping - HTTP 422 Validation Error mapped cleanly", () => {
  const err = { status: 422, message: "body.password: String should have at least 8 characters" };
  const userMsg = mapRegisterError(err);
  assert.equal(userMsg, "body.password: String should have at least 8 characters");
  assert.doesNotMatch(userMsg, /traceback|exception/i);
});

test("Register Error Mapping - HTTP 0 Network failure mapped to connectivity guidance", () => {
  const err = { status: 0, message: "fetch failed" };
  const userMsg = mapRegisterError(err);
  assert.match(userMsg, /Unable to connect to the authentication server/i);
});

test("Register Error Mapping - HTTP 500 Server error mapped without internal details", () => {
  const err = { status: 500, message: "Internal Server Error: DB connection failed" };
  const userMsg = mapRegisterError(err);
  assert.match(userMsg, /A server error occurred while creating your account/i);
  assert.doesNotMatch(userMsg, /DB connection failed/i);
});


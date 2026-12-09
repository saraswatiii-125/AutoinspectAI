import { useState } from "react"
import type { AuthUser } from "../types"
import api, { ApiError } from "../services/api"
import {
  IconZap,
  IconShield,
  IconCheckCircle,
  IconScanLine,
  IconCpu,
} from "../components/Icons"

interface RegisterScreenProps {
  onRegisterSuccess?: (user: AuthUser) => void
  onNavigateLogin: () => void
}

export default function RegisterScreen({
  onRegisterSuccess,
  onNavigateLogin,
}: RegisterScreenProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const validateForm = (): string | null => {
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      return "Please enter your email address."
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(trimmedEmail)) {
      return "Please enter a valid email address (e.g., name@example.com)."
    }
    if (!password) {
      return "Please enter a password."
    }
    if (password.length < 8) {
      return "Password must be at least 8 characters long."
    }
    if (password.length > 128) {
      return "Password cannot exceed 128 characters."
    }
    if (!confirmPassword) {
      return "Please confirm your password."
    }
    if (password !== confirmPassword) {
      return "Passwords do not match. Please verify both entries."
    }
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Prevent duplicate submissions
    if (loading) return

    const validationMsg = validateForm()
    if (validationMsg) {
      setError(validationMsg)
      setSuccess(null)
      return
    }

    setError(null)
    setSuccess(null)
    setLoading(true)

    try {
      const createdUser = await api.register({
        email: email.trim(),
        password,
      })

      setSuccess("Account successfully created! You can now sign in.")
      // Allow brief pause for user feedback then transition
      setTimeout(() => {
        if (onRegisterSuccess) {
          onRegisterSuccess(createdUser)
        } else {
          onNavigateLogin()
        }
      }, 1200)
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setError(
            "An account with this email address already exists. Please sign in or use a different email.",
          )
        } else if (err.status === 422) {
          setError(
            typeof err.message === "string"
              ? err.message
              : "Invalid registration details. Passwords must be at least 8 characters.",
          )
        } else if (err.status === 0) {
          setError(
            "Unable to connect to the authentication server. Please check your network or verify the backend is running.",
          )
        } else if (err.status >= 500) {
          setError(
            "A server error occurred while creating your account. Please try again later.",
          )
        } else {
          setError(err.message || "Registration failed. Please try again.")
        }
      } else if (err instanceof Error) {
        setError(err.message || "An unexpected error occurred.")
      } else {
        setError("An unexpected error occurred during registration. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: "#030811" }}>
      {/* Left panel — Branding & Graphic */}
      <div
        className="hidden lg:flex flex-col justify-between flex-1 p-12 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #060b14 0%, #0b1830 50%, #060e20 100%)",
          borderRight: "1px solid rgba(255,255,255,0.055)",
        }}
      >
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(14,165,233,1) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Ambient glow */}
        <div
          className="absolute"
          style={{
            width: 500,
            height: 500,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)",
            top: "20%",
            left: "10%",
            pointerEvents: "none",
          }}
        />
        <div
          className="absolute"
          style={{
            width: 300,
            height: 300,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)",
            bottom: "15%",
            right: "10%",
            pointerEvents: "none",
          }}
        />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div
              className="flex items-center justify-center rounded-xl"
              style={{
                width: 44,
                height: 44,
                background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                boxShadow: "0 0 24px rgba(14,165,233,0.45)",
              }}
            >
              <IconZap size={20} className="text-white" />
            </div>
            <div>
              <div className="font-display font-800 text-xl text-white">
                AutoInspect AI
              </div>
              <div
                className="text-xs font-mono-data"
                style={{ color: "#0ea5e9" }}
              >
                v2.4.1 — Customer Portal
              </div>
            </div>
          </div>

          <h2
            className="font-display font-800 mb-4 leading-tight"
            style={{ fontSize: 40, color: "#f0f6ff", letterSpacing: "-0.02em" }}
          >
            Create Your
            <br />
            <span style={{ color: "#0ea5e9" }}>Customer Account</span>
          </h2>
          <p
            className="font-body text-base leading-relaxed max-w-md"
            style={{ color: "#64748b" }}
          >
            Register to inspect vehicles, track real-time AI damage assessments,
            and view transparent repair cost estimates.
          </p>
        </div>

        {/* Vehicle graphic preview */}
        <div
          className="relative z-10 my-8 rounded-2xl overflow-hidden"
          style={{ border: "1px solid rgba(14,165,233,0.15)" }}
        >
          <img
            src="https://images.unsplash.com/photo-1555215695-3004980ad54e?w=700&h=380&fit=crop&auto=format"
            alt="Vehicle inspection registration"
            className="w-full object-cover"
            style={{ height: 260, filter: "brightness(0.7) saturate(0.8)" }}
          />

          <div
            className="absolute inset-0 pointer-events-none animate-scan"
            style={{
              background:
                "linear-gradient(to bottom, transparent 0%, rgba(14,165,233,0.18) 50%, transparent 100%)",
              height: "40%",
            }}
          />

          {[
            { top: 12, left: 12, borderTopWidth: 2, borderLeftWidth: 2 },
            { top: 12, right: 12, borderTopWidth: 2, borderRightWidth: 2 },
            { bottom: 12, left: 12, borderBottomWidth: 2, borderLeftWidth: 2 },
            { bottom: 12, right: 12, borderBottomWidth: 2, borderRightWidth: 2 },
          ].map((pos, i) => (
            <div
              key={i}
              className="absolute w-6 h-6 pointer-events-none"
              style={{
                ...pos,
                borderColor: "#0ea5e9",
                borderStyle: "solid",
              }}
            />
          ))}

          <div
            className="absolute bottom-0 left-0 right-0 px-4 py-3 flex items-center justify-between"
            style={{
              background:
                "linear-gradient(to top, rgba(6,11,20,0.95), transparent)",
            }}
          >
            <div>
              <p className="text-xs font-600 text-white font-display">
                Automated Damage Inspection
              </p>
              <p
                className="text-[10px] font-mono-data"
                style={{ color: "#0ea5e9" }}
              >
                SECURE CUSTOMER REGISTRATION • ROLE: CUSTOMER
              </p>
            </div>
            <div
              className="text-center px-3 py-1.5 rounded-lg"
              style={{
                background: "rgba(14,165,233,0.15)",
                border: "1px solid rgba(14,165,233,0.3)",
              }}
            >
              <div
                className="font-display font-800 text-xs"
                style={{ color: "#38bdf8" }}
              >
                100% SECURE
              </div>
            </div>
          </div>
        </div>

        {/* Feature pills */}
        <div className="relative z-10 flex flex-wrap gap-3">
          {[
            { icon: IconScanLine, label: "AI Analysis", color: "#0ea5e9" },
            { icon: IconCpu, label: "Instant Results", color: "#06b6d4" },
            { icon: IconShield, label: "Private & Isolated", color: "#8b5cf6" },
            { icon: IconCheckCircle, label: "Fast Onboarding", color: "#22c55e" },
          ].map(({ icon: Icon, label, color }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-body"
              style={{
                background: `${color}12`,
                border: `1px solid ${color}25`,
                color: "#94a3b8",
              }}
            >
              <Icon size={12} style={{ color }} />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — Registration Form */}
      <div
        className="flex items-center justify-center w-full lg:w-[460px] flex-shrink-0 p-8"
        style={{ background: "#060b14" }}
      >
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div
              className="flex items-center justify-center rounded-xl"
              style={{
                width: 40,
                height: 40,
                background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
              }}
            >
              <IconZap size={18} className="text-white" />
            </div>
            <div className="font-display font-800 text-lg text-white">
              AutoInspect AI
            </div>
          </div>

          <h3 className="font-display font-700 text-2xl text-white mb-1">
            Get started
          </h3>
          <p className="text-sm font-body mb-6" style={{ color: "#4b5d7a" }}>
            Create your account to start inspecting vehicles
          </p>

          {/* Customer Role Badge */}
          <div
            className="flex items-center gap-2 mb-6 px-3.5 py-2.5 rounded-xl text-xs font-body"
            style={{
              background: "rgba(14,165,233,0.08)",
              border: "1px solid rgba(14,165,233,0.25)",
              color: "#38bdf8",
            }}
          >
            <IconShield size={14} className="flex-shrink-0 text-sky-400" />
            <span>Account Type: <strong>Customer</strong> (Default)</span>
          </div>

          {/* Success Banner */}
          {success && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl flex items-start gap-3 text-xs leading-relaxed transition-all"
              style={{
                background: "rgba(34, 197, 94, 0.12)",
                border: "1px solid rgba(34, 197, 94, 0.35)",
                color: "#86efac",
              }}
            >
              <IconCheckCircle size={16} className="flex-shrink-0 mt-0.5 text-green-400" />
              <span className="flex-1 font-body">{success}</span>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl flex items-start gap-3 text-xs leading-relaxed transition-all"
              style={{
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.35)",
                color: "#fca5a5",
              }}
            >
              <svg
                className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="10" strokeWidth="2" />
                <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2" strokeLinecap="round" />
                <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="flex-1 font-body">{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4 mb-6">
              <div>
                <label
                  htmlFor="register-email"
                  className="block text-xs font-600 font-body mb-1.5"
                  style={{ color: "#64748b" }}
                >
                  Email address
                </label>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  disabled={loading}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError(null)
                  }}
                  className="w-full px-4 py-3 rounded-xl text-sm font-body outline-none transition-all disabled:opacity-50"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#f0f6ff",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(14,165,233,0.5)"
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(255,255,255,0.08)"
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className="block text-xs font-600 font-body mb-1.5"
                  style={{ color: "#64748b" }}
                >
                  Password
                </label>
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  disabled={loading}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError(null)
                  }}
                  className="w-full px-4 py-3 rounded-xl text-sm font-body outline-none transition-all disabled:opacity-50"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#f0f6ff",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(14,165,233,0.5)"
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(255,255,255,0.08)"
                  }}
                />
                <p className="mt-1 text-[11px] font-body" style={{ color: "#64748b" }}>
                  Must be between 8 and 128 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="block text-xs font-600 font-body mb-1.5"
                  style={{ color: "#64748b" }}
                >
                  Confirm password
                </label>
                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  disabled={loading}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (error) setError(null)
                  }}
                  className="w-full px-4 py-3 rounded-xl text-sm font-body outline-none transition-all disabled:opacity-50"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#f0f6ff",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(14,165,233,0.5)"
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(255,255,255,0.08)"
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-display font-600 text-sm text-white transition-all duration-200 hover:opacity-90 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                boxShadow: "0 8px 24px rgba(14,165,233,0.3)",
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Creating Account...
                </span>
              ) : (
                "Create Customer Account"
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-xs font-body" style={{ color: "#4b5d7a" }}>
              Already have an account?{" "}
            </span>
            <button
              type="button"
              onClick={onNavigateLogin}
              className="text-xs font-600 font-body hover:underline"
              style={{ color: "#0ea5e9" }}
            >
              Sign In
            </button>
          </div>

          <div
            className="mt-8 pt-6"
            style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
          >
            <p
              className="text-center text-[10.5px] font-mono-data"
              style={{ color: "#2d3d55" }}
            >
              SECURED BY AI • ISO 27001 COMPLIANT • SOC 2 TYPE II
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}


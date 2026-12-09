import { useState } from "react"
import type { UserRole, AuthResponse } from "../types"
import api, { ApiError } from "../services/api"
import {
  IconZap,
  IconShield,
  IconCheckCircle,
  IconScanLine,
  IconCpu,
} from "../components/Icons"

interface LoginScreenProps {
  onLogin: (auth: AuthResponse) => void
  onNavigateRegister?: () => void
  sessionExpiredMessage?: string | null
}

const roles: { id: UserRole; label: string; desc: string }[] = [
  { id: "customer", label: "Customer", desc: "Vehicle owner" },
  { id: "inspector", label: "Inspector", desc: "Certified inspector" },
  { id: "admin", label: "Admin", desc: "Platform admin" },
]

export default function LoginScreen({
  onLogin,
  onNavigateRegister,
  sessionExpiredMessage,
}: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>("customer")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
      return "Please enter your password."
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
      return
    }

    setError(null)
    setLoading(true)

    try {
      const response = await api.login({
        email: email.trim(),
        password,
      })
      onLogin(response)
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setError(
            "Invalid email or password. Please check your credentials and try again.",
          )
        } else if (err.status === 422) {
          setError(
            typeof err.message === "string"
              ? err.message
              : "Invalid email or password format.",
          )
        } else if (err.status === 0) {
          setError(
            "Unable to connect to the authentication server. Please check your network or verify the backend is running.",
          )
        } else if (err.status >= 500) {
          setError(
            "A server error occurred while signing in. Please try again later.",
          )
        } else {
          setError(err.message || "Authentication failed. Please try again.")
        }
      } else if (err instanceof Error) {
        setError(err.message || "An unexpected error occurred.")
      } else {
        setError("An unexpected error occurred during login. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: "#030811" }}>
      {/* Left panel */}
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
                v2.4.1 — Neural Edition
              </div>
            </div>
          </div>

          <h2
            className="font-display font-800 mb-4 leading-tight"
            style={{ fontSize: 40, color: "#f0f6ff", letterSpacing: "-0.02em" }}
          >
            Intelligent Vehicle
            <br />
            <span style={{ color: "#0ea5e9" }}>Damage Assessment</span>
          </h2>
          <p
            className="font-body text-base leading-relaxed max-w-md"
            style={{ color: "#64748b" }}
          >
            Upload vehicle images and receive AI-powered damage detection,
            severity assessment, and repair cost estimation in minutes.
          </p>
        </div>

        {/* Vehicle image with scan overlay */}
        <div
          className="relative z-10 my-8 rounded-2xl overflow-hidden"
          style={{ border: "1px solid rgba(14,165,233,0.15)" }}
        >
          <img
            src="https://images.unsplash.com/photo-1555215695-3004980ad54e?w=700&h=380&fit=crop&auto=format"
            alt="Vehicle inspection"
            className="w-full object-cover"
            style={{ height: 260, filter: "brightness(0.7) saturate(0.8)" }}
          />

          {/* Scan line animation */}
          <div
            className="absolute inset-0 pointer-events-none animate-scan"
            style={{
              background:
                "linear-gradient(to bottom, transparent 0%, rgba(14,165,233,0.18) 50%, transparent 100%)",
              height: "40%",
            }}
          />

          {/* Corner brackets */}
          {[
            { top: 12, left: 12, borderTopWidth: 2, borderLeftWidth: 2 },
            { top: 12, right: 12, borderTopWidth: 2, borderRightWidth: 2 },
            { bottom: 12, left: 12, borderBottomWidth: 2, borderLeftWidth: 2 },
            {
              bottom: 12,
              right: 12,
              borderBottomWidth: 2,
              borderRightWidth: 2,
            },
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

          {/* AI labels floating */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-2">
            {["Dent • 94%", "Scratch • 91%", "Broken • 96%"].map((label, i) => (
              <div
                key={i}
                className="px-2 py-1 rounded text-xs font-mono-data font-500"
                style={{
                  background: "rgba(14,165,233,0.85)",
                  color: "#fff",
                  backdropFilter: "blur(8px)",
                  animationDelay: `${i * 0.5}s`,
                }}
              >
                {label}
              </div>
            ))}
          </div>

          {/* Bottom overlay */}
          <div
            className="absolute bottom-0 left-0 right-0 px-4 py-3 flex items-center justify-between"
            style={{
              background:
                "linear-gradient(to top, rgba(6,11,20,0.95), transparent)",
            }}
          >
            <div>
              <p className="text-xs font-600 text-white font-display">
                BMW 5 Series — MH-12-AB-2026
              </p>
              <p
                className="text-[10px] font-mono-data"
                style={{ color: "#0ea5e9" }}
              >
                AI ANALYSIS COMPLETE • 4 DAMAGES DETECTED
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
                className="font-display font-800 text-lg"
                style={{ color: "#38bdf8" }}
              >
                78
              </div>
              <div
                className="text-[9px] font-mono-data"
                style={{ color: "#0ea5e9" }}
              >
                /100
              </div>
            </div>
          </div>
        </div>

        {/* Feature pills */}
        <div className="relative z-10 flex flex-wrap gap-3">
          {[
            { icon: IconScanLine, label: "Damage Detection", color: "#0ea5e9" },
            { icon: IconCpu, label: "Severity Analysis", color: "#06b6d4" },
            { icon: IconShield, label: "Cost Estimation", color: "#8b5cf6" },
            {
              icon: IconCheckCircle,
              label: "Instant Reports",
              color: "#22c55e",
            },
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

      {/* Right panel — login form */}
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
            Welcome back
          </h3>
          <p className="text-sm font-body mb-8" style={{ color: "#4b5d7a" }}>
            Sign in to your inspection dashboard
          </p>

          {/* Role selector */}
          <div
            className="flex gap-2 mb-6 p-1 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedRole(r.id)
                  setError(null)
                }}
                className="flex-1 py-2.5 px-3 rounded-lg text-center transition-all duration-200"
                style={
                  selectedRole === r.id
                    ? {
                        background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                        color: "#fff",
                      }
                    : { color: "#94a3b8" }
                }
              >
                <div className="text-[11.5px] font-600 font-display">
                  {r.label}
                </div>
                <div className="text-[9.5px] font-mono-data opacity-70">
                  {r.desc}
                </div>
              </button>
            ))}
          </div>

          {/* Session Expired Notice */}
          {sessionExpiredMessage && !error && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl flex items-start gap-3 text-xs leading-relaxed transition-all"
              style={{
                background: "rgba(245, 158, 11, 0.12)",
                border: "1px solid rgba(245, 158, 11, 0.35)",
                color: "#fcd34d",
              }}
            >
              <svg
                className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="flex-1 font-body">{sessionExpiredMessage}</span>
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
                <line
                  x1="12"
                  y1="8"
                  x2="12"
                  y2="12"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="12"
                  y1="16"
                  x2="12.01"
                  y2="16"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="flex-1 font-body">{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4 mb-6">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-600 font-body mb-1.5"
                  style={{ color: "#64748b" }}
                >
                  Email address
                </label>
                <input
                  id="login-email"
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
                  htmlFor="login-password"
                  className="block text-xs font-600 font-body mb-1.5"
                  style={{ color: "#64748b" }}
                >
                  Password
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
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
              </div>
            </div>

            <div className="flex items-center justify-between mb-6">
              <label
                className="flex items-center gap-2 text-xs font-body cursor-pointer"
                style={{ color: "#64748b" }}
              >
                <div
                  className="w-4 h-4 rounded flex items-center justify-center"
                  style={{
                    background: "rgba(14,165,233,0.2)",
                    border: "1px solid rgba(14,165,233,0.4)",
                  }}
                >
                  <div
                    className="w-2 h-2 rounded-sm"
                    style={{ background: "#0ea5e9" }}
                  />
                </div>
                Remember me
              </label>
              <button
                type="button"
                className="text-xs font-body hover:underline"
                style={{ color: "#0ea5e9" }}
              >
                Forgot password?
              </button>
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
                  Authenticating...
                </span>
              ) : (
                "Sign In to AutoInspect"
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-xs font-body" style={{ color: "#4b5d7a" }}>
              Don&apos;t have an account?{" "}
            </span>
            <button
              type="button"
              onClick={() => onNavigateRegister?.()}
              className="text-xs font-600 font-body hover:underline"
              style={{ color: "#0ea5e9" }}
            >
              Create Account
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

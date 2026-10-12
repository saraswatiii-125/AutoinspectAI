import { useState } from "react"
import type { UserRole } from "../types"
import {
  IconZap,
  IconShield,
  IconCheckCircle,
  IconScanLine,
  IconCpu,
} from "../components/Icons"

interface LoginScreenProps {
  onLogin: (role: UserRole) => void
}

const roles: { id: UserRole; label: string; desc: string }[] = [
  { id: "customer", label: "Customer", desc: "Vehicle owner" },
  { id: "inspector", label: "Inspector", desc: "Certified inspector" },
  { id: "admin", label: "Admin", desc: "Platform admin" },
]

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>("customer")
  const [email, setEmail] = useState("alfiya@example.com")
  const [password, setPassword] = useState("••••••••")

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
                onClick={() => setSelectedRole(r.id)}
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

          {/* Form */}
          <div className="space-y-4 mb-6">
            <div>
              <label
                className="block text-xs font-600 font-body mb-1.5"
                style={{ color: "#64748b" }}
              >
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm font-body outline-none transition-all"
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
                className="block text-xs font-600 font-body mb-1.5"
                style={{ color: "#64748b" }}
              >
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm font-body outline-none transition-all"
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
            <button className="text-xs font-body" style={{ color: "#0ea5e9" }}>
              Forgot password?
            </button>
          </div>

          <button
            onClick={() => onLogin(selectedRole)}
            className="w-full py-3.5 rounded-xl font-display font-600 text-sm text-white transition-all duration-200 hover:opacity-90 active:scale-[0.99]"
            style={{
              background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
              boxShadow: "0 8px 24px rgba(14,165,233,0.3)",
            }}
          >
            Sign In to AutoInspect
          </button>

          <div className="mt-6 text-center">
            <span className="text-xs font-body" style={{ color: "#4b5d7a" }}>
              Don&apos;t have an account?{" "}
            </span>
            <button
              className="text-xs font-600 font-body"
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

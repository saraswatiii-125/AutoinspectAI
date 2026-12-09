import { useState } from "react"
import type { Screen, Vehicle, AuthUser } from "../types"
import { IconSearch, IconBell, IconMenu, IconCar } from "./Icons"

const pageTitles: Partial<Record<Screen, string>> = {
  dashboard: "Dashboard",
  "my-vehicles": "My Vehicles",
  "new-inspection": "New Inspection",
  "inspection-results": "Inspection Results",
  "inspection-history": "Inspection History",
  reports: "Reports",
  "repair-estimates": "Repair Estimates",
  "ai-assistant": "AI Assistant",
  analytics: "Analytics",
  settings: "Settings",
  "vehicle-detail": "Vehicle Detail",
}

interface HeaderProps {
  currentScreen: Screen
  sidebarWidth: number
  onToggleSidebar: () => void
  setScreen: (s: Screen) => void
  selectedVehicle?: Vehicle | null
  currentUser?: AuthUser | null
  onLogout?: () => void
}

export default function Header({
  currentScreen,
  sidebarWidth,
  onToggleSidebar,
  setScreen,
  selectedVehicle,
  currentUser,
}: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false)
  const isAdmin = currentUser?.role === "admin"
  const userInitials = currentUser?.email
    ? currentUser.email.substring(0, 2).toUpperCase()
    : "AI"

  return (
    <header
      className="fixed top-0 right-0 z-20 flex items-center gap-4 px-6"
      style={{
        left: sidebarWidth,
        height: 60,
        background: "rgba(6,11,20,0.85)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.055)",
        transition: "left 0.3s",
      }}
    >
      <button
        onClick={onToggleSidebar}
        className="p-1.5 rounded-lg transition-colors"
        style={{ color: "#4b5d7a" }}
      >
        <IconMenu size={18} />
      </button>

      <div className="flex items-center gap-2.5 flex-1">
        <h1 className="font-display font-700 text-[16px] text-white">
          {pageTitles[currentScreen] ?? "AutoInspect AI"}
        </h1>
        {isAdmin ? (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono-data font-700 bg-purple-500/20 text-purple-300 border border-purple-500/30">
            ADMIN
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono-data font-600 bg-sky-500/15 text-sky-300 border border-sky-500/25">
            CUSTOMER
          </span>
        )}
      </div>

      {/* Search */}
      <div
        className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg"
        style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.07)",
          width: 200,
        }}
      >
        <IconSearch
          size={14}
          className="flex-shrink-0"
          style={{ color: "#4b5d7a" } as React.CSSProperties}
        />
        <input
          type="text"
          placeholder="Search..."
          className="bg-transparent text-xs outline-none flex-1 font-body"
          style={{ color: "#94a3b8" }}
        />
      </div>

      {/* Vehicle selector hint */}
      <button
        onClick={() => setScreen("my-vehicles")}
        className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors"
        style={{
          background: "rgba(14,165,233,0.07)",
          border: "1px solid rgba(14,165,233,0.15)",
          color: "#38bdf8",
        }}
      >
        <IconCar size={13} />
        <span className="font-body">
          {selectedVehicle
            ? `${selectedVehicle.make} ${selectedVehicle.model}`
            : "Select Vehicle"}
        </span>
      </button>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setNotifOpen(!notifOpen)}
          className="relative p-2 rounded-lg transition-colors"
          style={{
            color: "#94a3b8",
            background: notifOpen ? "rgba(255,255,255,0.06)" : undefined,
          }}
        >
          <IconBell size={17} />
          <span
            className="absolute top-1.5 right-1.5 rounded-full"
            style={{ width: 6, height: 6, background: "#0ea5e9" }}
          />
        </button>

        {notifOpen && (
          <div
            className="absolute right-0 top-full mt-2 rounded-xl overflow-hidden"
            style={{
              width: 300,
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
            }}
          >
            <div
              className="px-4 py-3"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            >
              <span className="text-xs font-600 text-white font-display">
                Notifications
              </span>
            </div>
            {[
              {
                text: "BMW 5 Series inspection completed",
                time: "2 min ago",
                dot: "#22c55e",
              },
              {
                text: "New AI insight: Headlight replacement recommended",
                time: "18 min ago",
                dot: "#f97316",
              },
              {
                text: "Report #INS-2024-001 ready to download",
                time: "1 hr ago",
                dot: "#0ea5e9",
              },
            ].map((n, i) => (
              <div
                key={i}
                className="flex items-start gap-3 px-4 py-3 hover:bg-white/5 cursor-pointer transition-colors"
                style={{
                  borderBottom:
                    i < 2 ? "1px solid rgba(255,255,255,0.04)" : "none",
                }}
              >
                <div
                  className="mt-1.5 rounded-full flex-shrink-0"
                  style={{ width: 6, height: 6, background: n.dot }}
                />
                <div>
                  <p className="text-[11.5px] text-white font-body">{n.text}</p>
                  <p
                    className="text-[10.5px] mt-0.5 font-mono-data"
                    style={{ color: "#4b5d7a" }}
                  >
                    {n.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Avatar */}
      <button
        onClick={() => setScreen("settings")}
        title={currentUser?.email || "Settings"}
        className="rounded-full flex items-center justify-center text-[11px] font-600 font-display cursor-pointer transition-transform hover:scale-105"
        style={{
          width: 32,
          height: 32,
          background: isAdmin
            ? "linear-gradient(135deg, #8b5cf6, #ec4899)"
            : "linear-gradient(135deg, #0ea5e9, #8b5cf6)",
          color: "#fff",
          flexShrink: 0,
        }}
      >
        {userInitials}
      </button>
    </header>
  )
}

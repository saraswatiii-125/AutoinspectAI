import type { Screen, AuthUser } from "../types"
import {
  IconLayoutDashboard,
  IconCar,
  IconPlus,
  IconHistory,
  IconFileText,
  IconDollarSign,
  IconMessageSquare,
  IconBarChart2,
  IconSettings,
  IconLogOut,
  IconShield,
  IconZap,
} from "./Icons"

interface SidebarProps {
  currentScreen: Screen
  setScreen: (s: Screen) => void
  collapsed: boolean
  currentUser?: AuthUser | null
  onLogout?: () => void
}

interface NavItem {
  id: Screen
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  section?: string
}

const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: IconLayoutDashboard },
  {
    id: "my-vehicles",
    label: "My Vehicles",
    icon: IconCar,
    section: "INSPECTION",
  },
  { id: "new-inspection", label: "New Inspection", icon: IconPlus },
  { id: "inspection-history", label: "History", icon: IconHistory },
  { id: "reports", label: "Reports", icon: IconFileText },
  {
    id: "repair-estimates",
    label: "Repair Estimates",
    icon: IconDollarSign,
    section: "INSIGHTS",
  },
  { id: "ai-assistant", label: "AI Assistant", icon: IconMessageSquare },
  { id: "analytics", label: "Analytics", icon: IconBarChart2 },
  { id: "settings", label: "Settings", icon: IconSettings, section: "SYSTEM" },
]

export default function Sidebar({
  currentScreen,
  setScreen,
  collapsed,
  currentUser,
  onLogout,
}: SidebarProps) {
  let lastSection: string | undefined = undefined

  const isAdmin = currentUser?.role === "admin"
  const userInitials = currentUser?.email
    ? currentUser.email.substring(0, 2).toUpperCase()
    : "AI"
  const userRoleLabel = isAdmin ? "Administrator" : "Customer"

  return (
    <aside
      className="fixed left-0 top-0 h-full flex flex-col z-30 transition-all duration-300"
      style={{
        width: collapsed ? 64 : 220,
        background: "linear-gradient(180deg, #080f1e 0%, #060b14 100%)",
        borderRight: "1px solid rgba(255,255,255,0.055)",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-5"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
      >
        <div
          className="flex items-center justify-center rounded-lg flex-shrink-0"
          style={{
            width: 34,
            height: 34,
            background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
            boxShadow: "0 0 16px rgba(14,165,233,0.4)",
          }}
        >
          <IconZap size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-display font-700 text-[13px] leading-tight text-white">
              AutoInspect
            </div>
            <div
              className="font-display font-500 text-[10px] text-blue-400"
              style={{ color: "#0ea5e9" }}
            >
              AI
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
        {navItems.map((item) => {
          const showSection = item.section && item.section !== lastSection
          if (showSection) lastSection = item.section
          const isActive = currentScreen === item.id

          return (
            <div key={item.id}>
              {showSection && !collapsed && (
                <div
                  className="px-3 pt-4 pb-1.5 text-[9.5px] font-600 tracking-widest font-mono-data"
                  style={{ color: "#4b5d7a" }}
                >
                  {item.section}
                </div>
              )}
              <button
                onClick={() => setScreen(item.id)}
                className={`nav-item w-full ${isActive ? "active" : ""} ${
                  collapsed ? "justify-center px-0" : ""
                }`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon size={17} />
                {!collapsed && <span className="font-body">{item.label}</span>}
              </button>
            </div>
          )
        })}
      </nav>

      {/* User profile at bottom */}
      <div
        className="px-3 py-4 mt-auto"
        style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
      >
        <div
          className={`flex items-center gap-3 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <div
            className="rounded-full flex-shrink-0 flex items-center justify-center text-xs font-600 font-display"
            style={{
              width: 32,
              height: 32,
              background: isAdmin
                ? "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)"
                : "linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%)",
              color: "#fff",
              fontSize: 12,
            }}
          >
            {userInitials}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-600 text-white truncate font-display" title={currentUser?.email || "User"}>
                {currentUser?.email || "Guest"}
              </div>
              <div
                className="text-[10.5px] font-mono-data flex items-center gap-1"
                style={{ color: isAdmin ? "#a855f7" : "#0ea5e9" }}
              >
                <IconShield size={9} />
                {userRoleLabel}
              </div>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={() => (onLogout ? onLogout() : setScreen("login"))}
              className="p-1.5 rounded-md transition-colors hover:bg-white/10"
              style={{ color: "#4b5d7a" }}
              title="Log Out"
            >
              <IconLogOut size={14} />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}

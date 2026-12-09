import { useState } from "react"
import type { AuthUser } from "../types"
import { getUserStorageKey } from "../utils/storage"
import {
  IconUser,
  IconBell,
  IconShield,
  IconSettings,
  IconCheck,
} from "../components/Icons"

type SettingsTab = "profile" | "notifications" | "security" | "appearance" | "system"

const tabs: { id: SettingsTab; label: string; icon: typeof IconUser }[] = [
  { id: "profile", label: "Profile", icon: IconUser },
  { id: "notifications", label: "Notifications", icon: IconBell },
  { id: "security", label: "Security", icon: IconShield },
  { id: "appearance", label: "Appearance", icon: IconSettings },
  { id: "system", label: "System", icon: IconSettings },
]

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="relative rounded-full transition-all duration-200 flex-shrink-0"
      style={{
        width: 40,
        height: 22,
        background: checked
          ? "linear-gradient(135deg, #0ea5e9, #06b6d4)"
          : "rgba(255,255,255,0.1)",
      }}
    >
      <div
        className="absolute top-1 rounded-full bg-white transition-all duration-200"
        style={{ width: 14, height: 14, left: checked ? 22 : 4 }}
      />
    </button>
  )
}

interface ProfileData {
  name: string
  email: string
  phone: string
  location: string
  bio: string
}

const defaultProfile: ProfileData = {
  name: "Alfiya Gavandi",
  email: "alfiya@example.com",
  phone: "+91 98765 43210",
  location: "Pune, Maharashtra",
  bio: "Vehicle enthusiast and owner. Using AutoInspect AI to stay on top of my vehicle maintenance.",
}

interface NotificationData {
  email: boolean
  push: boolean
  reports: boolean
  insights: boolean
  marketing: boolean
}

const defaultNotifs: NotificationData = {
  email: true,
  push: true,
  reports: true,
  insights: false,
  marketing: false,
}

interface SettingsProps {
  currentUser?: AuthUser | null
}

export default function Settings({ currentUser }: SettingsProps = {}) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile")
  const [saved, setSaved] = useState(false)

  const profileStorageKey = currentUser
    ? getUserStorageKey(currentUser.id, "settings_profile")
    : "autoinspect_settings_profile"
  const notifsStorageKey = currentUser
    ? getUserStorageKey(currentUser.id, "settings_notifications")
    : "autoinspect_settings_notifications"

  const userInitialProfile: ProfileData = {
    name: currentUser?.email
      ? currentUser.email
          .split("@")[0]
          .replace(/[._-]/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : "User Profile",
    email: currentUser?.email ?? "user@autoinspect.ai",
    phone: "+91 98765 43210",
    location: "India",
    bio: "Vehicle owner using AutoInspect AI for digital maintenance and inspections.",
  }

  const [profile, setProfile] = useState<ProfileData>(() => {
    try {
      const saved = localStorage.getItem(profileStorageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && typeof parsed === "object") {
          return { ...userInitialProfile, ...parsed }
        }
      }
    } catch (e) {
      console.error("Failed to load settings profile:", e)
    }
    return userInitialProfile
  })

  const [notifs, setNotifs] = useState<NotificationData>(() => {
    try {
      const saved = localStorage.getItem(notifsStorageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && typeof parsed === "object") {
          return { ...defaultNotifs, ...parsed }
        }
      }
    } catch (e) {
      console.error("Failed to load settings notifications:", e)
    }
    return defaultNotifs
  })
  const [darkMode, setDarkMode] = useState(true)
  const [compactView, setCompactView] = useState(false)

  const handleToggleNotif = (key: keyof NotificationData, val: boolean) => {
    setNotifs((prev) => {
      const updated = { ...prev, [key]: val }
      try {
        localStorage.setItem(
          notifsStorageKey,
          JSON.stringify(updated),
        )
      } catch (e) {
        console.error("Failed to persist notification toggle:", e)
      }
      return updated
    })
  }

  const handleSave = () => {
    try {
      localStorage.setItem(
        profileStorageKey,
        JSON.stringify(profile),
      )
      localStorage.setItem(
        notifsStorageKey,
        JSON.stringify(notifs),
      )
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (e) {
      console.error("Failed to save settings to localStorage:", e)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-700 text-xl text-white">Settings</h2>
          <p className="text-sm font-body mt-0.5" style={{ color: "#4b5d7a" }}>
            Manage your account and preferences
          </p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-600 font-display text-white transition-all"
          style={{
            background: saved
              ? "#22c55e"
              : "linear-gradient(135deg, #0ea5e9, #06b6d4)",
          }}
        >
          {saved ? (
            <>
              <IconCheck size={14} /> Saved!
            </>
          ) : (
            "Save Changes"
          )}
        </button>
      </div>

      <div className="grid lg:grid-cols-[220px_1fr] gap-6">
        {/* Sidebar */}
        <div
          className="rounded-2xl p-3"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
            height: "fit-content",
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`nav-item w-full ${
                activeTab === tab.id ? "active" : ""
              }`}
            >
              <tab.icon size={15} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div
          className="rounded-2xl"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
          }}
        >
          {activeTab === "profile" && (
            <div>
              <div
                className="px-6 py-5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <h3 className="font-display font-700 text-base text-white">
                  Profile Information
                </h3>
                <p
                  className="text-xs font-body mt-0.5"
                  style={{ color: "#4b5d7a" }}
                >
                  Update your personal details
                </p>
              </div>
              <div className="p-6 space-y-6">
                {/* Avatar */}
                <div className="flex items-center gap-5">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-700 font-display"
                    style={{
                      background: "linear-gradient(135deg, #0ea5e9, #8b5cf6)",
                      color: "#fff",
                    }}
                  >
                    {profile.name
                      .split(" ")
                      .filter(Boolean)
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase() || "AG"}
                  </div>
                  <div>
                    <button
                      className="px-4 py-2 rounded-xl text-sm font-600 font-body transition-all"
                      style={{
                        background: "rgba(14,165,233,0.1)",
                        border: "1px solid rgba(14,165,233,0.2)",
                        color: "#38bdf8",
                      }}
                    >
                      Change Photo
                    </button>
                    <p
                      className="text-xs font-body mt-1.5"
                      style={{ color: "#4b5d7a" }}
                    >
                      JPG, PNG up to 5MB
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      className="block text-xs font-600 font-body mb-1.5"
                      style={{ color: "#64748b" }}
                    >
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, name: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl text-sm font-body outline-none"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        color: "#f0f6ff",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="block text-xs font-600 font-body mb-1.5"
                      style={{ color: "#64748b" }}
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, email: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl text-sm font-body outline-none"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        color: "#f0f6ff",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="block text-xs font-600 font-body mb-1.5"
                      style={{ color: "#64748b" }}
                    >
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, phone: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl text-sm font-body outline-none"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        color: "#f0f6ff",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="block text-xs font-600 font-body mb-1.5"
                      style={{ color: "#64748b" }}
                    >
                      Location
                    </label>
                    <input
                      type="text"
                      value={profile.location}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, location: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl text-sm font-body outline-none"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        color: "#f0f6ff",
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-600 font-body mb-1.5"
                    style={{ color: "#64748b" }}
                  >
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, bio: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl text-sm font-body outline-none resize-none"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      color: "#f0f6ff",
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div>
              <div
                className="px-6 py-5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <h3 className="font-display font-700 text-base text-white">
                  Notification Preferences
                </h3>
                <p
                  className="text-xs font-body mt-0.5"
                  style={{ color: "#4b5d7a" }}
                >
                  Control what alerts you receive
                </p>
              </div>
              <div className="p-6 space-y-4">
                {[
                  {
                    key: "email" as const,
                    label: "Email Notifications",
                    desc: "Get inspection results and reports by email",
                  },
                  {
                    key: "push" as const,
                    label: "Push Notifications",
                    desc: "Browser push notifications for real-time updates",
                  },
                  {
                    key: "reports" as const,
                    label: "Report Ready Alerts",
                    desc: "Notify when PDF reports are generated",
                  },
                  {
                    key: "insights" as const,
                    label: "AI Insights Digest",
                    desc: "Weekly AI-generated vehicle health summary",
                  },
                  {
                    key: "marketing" as const,
                    label: "Product Updates",
                    desc: "New features and platform announcements",
                  },
                ].map(({ key, label, desc }) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-4 rounded-xl"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    <div>
                      <p className="text-sm font-display font-600 text-white">
                        {label}
                      </p>
                      <p
                        className="text-xs font-body mt-0.5"
                        style={{ color: "#64748b" }}
                      >
                        {desc}
                      </p>
                    </div>
                    <Toggle
                      checked={notifs[key]}
                      onChange={(v) => handleToggleNotif(key, v)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div>
              <div
                className="px-6 py-5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <h3 className="font-display font-700 text-base text-white">
                  Security Settings
                </h3>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <h4 className="font-display font-600 text-sm text-white mb-3">
                    Change Password
                  </h4>
                  <div className="space-y-3">
                    {[
                      "Current Password",
                      "New Password",
                      "Confirm New Password",
                    ].map((label) => (
                      <div key={label}>
                        <label
                          className="block text-xs font-body mb-1.5"
                          style={{ color: "#64748b" }}
                        >
                          {label}
                        </label>
                        <input
                          type="password"
                          placeholder="••••••••"
                          className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                          style={{
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.07)",
                            color: "#f0f6ff",
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div
                  className="pt-4"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                >
                  <h4 className="font-display font-600 text-sm text-white mb-3">
                    Two-Factor Authentication
                  </h4>
                  <div
                    className="flex items-center justify-between p-4 rounded-xl"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    <div>
                      <p className="text-sm font-body text-white">Enable 2FA</p>
                      <p
                        className="text-xs font-body mt-0.5"
                        style={{ color: "#64748b" }}
                      >
                        Secure your account with authenticator app
                      </p>
                    </div>
                    <Toggle checked={false} onChange={() => {}} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div>
              <div
                className="px-6 py-5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <h3 className="font-display font-700 text-base text-white">
                  Appearance
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div
                  className="flex items-center justify-between p-4 rounded-xl"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <div>
                    <p className="text-sm font-display font-600 text-white">
                      Dark Mode
                    </p>
                    <p
                      className="text-xs font-body mt-0.5"
                      style={{ color: "#64748b" }}
                    >
                      Use dark theme (recommended)
                    </p>
                  </div>
                  <Toggle checked={darkMode} onChange={setDarkMode} />
                </div>
                <div
                  className="flex items-center justify-between p-4 rounded-xl"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <div>
                    <p className="text-sm font-display font-600 text-white">
                      Compact View
                    </p>
                    <p
                      className="text-xs font-body mt-0.5"
                      style={{ color: "#64748b" }}
                    >
                      Reduce spacing for denser information display
                    </p>
                  </div>
                  <Toggle checked={compactView} onChange={setCompactView} />
                </div>
                <div>
                  <label
                    className="block text-xs font-600 font-body mb-2"
                    style={{ color: "#64748b" }}
                  >
                    Accent Color
                  </label>
                  <div className="flex gap-3">
                    {[
                      "#0ea5e9",
                      "#06b6d4",
                      "#8b5cf6",
                      "#22c55e",
                      "#f97316",
                    ].map((color) => (
                      <button
                        key={color}
                        className="w-8 h-8 rounded-full transition-all"
                        style={{
                          background: color,
                          outline:
                            color === "#0ea5e9" ? `2px solid ${color}` : "none",
                          outlineOffset: 2,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "system" && (
            <div>
              <div
                className="px-6 py-5"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <h3 className="font-display font-700 text-base text-white">
                  System Preferences
                </h3>
              </div>
              <div className="p-6 space-y-4">
                {[
                  {
                    label: "Default Inspection Type",
                    options: ["Full Inspection", "Quick Scan", "Damage Only"],
                  },
                  {
                    label: "Currency",
                    options: ["INR (₹)", "USD ($)", "EUR (€)"],
                  },
                  {
                    label: "Language",
                    options: ["English", "Hindi", "Marathi"],
                  },
                ].map(({ label, options }) => (
                  <div key={label}>
                    <label
                      className="block text-xs font-600 font-body mb-1.5"
                      style={{ color: "#64748b" }}
                    >
                      {label}
                    </label>
                    <select
                      className="w-full px-4 py-2.5 rounded-xl text-sm font-body outline-none"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        color: "#f0f6ff",
                      }}
                    >
                      {options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                ))}

                <div
                  className="pt-4"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                >
                  <h4 className="font-display font-600 text-sm text-white mb-3">
                    Danger Zone
                  </h4>
                  <div className="flex gap-3">
                    <button
                      className="px-4 py-2 rounded-xl text-sm font-body transition-all"
                      style={{
                        background: "rgba(239,68,68,0.08)",
                        border: "1px solid rgba(239,68,68,0.2)",
                        color: "#ef4444",
                      }}
                    >
                      Delete Account
                    </button>
                    <button
                      className="px-4 py-2 rounded-xl text-sm font-body transition-all"
                      style={{
                        background: "rgba(249,115,22,0.08)",
                        border: "1px solid rgba(249,115,22,0.2)",
                        color: "#f97316",
                      }}
                    >
                      Export Data
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

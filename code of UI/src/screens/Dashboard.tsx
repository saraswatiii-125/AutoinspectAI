import { useState } from "react"
import type { Screen, Vehicle, Inspection, AuthUser } from "../types"
import {
  vehicles as initialVehicles,
  inspections as initialInspections,
} from "../data"
import {
  IconPlus,
  IconCar,
  IconZap,
  IconCheckCircle,
  IconAlertTriangle,
  IconAlertCircle,
  IconInfo,
  IconCalendar,
  IconChevronRight,
} from "../components/Icons"

interface DashboardProps {
  setScreen: (s: Screen) => void
  setSelectedInspection: (id: string) => void
  selectedVehicle?: Vehicle | null
  vehiclesList?: Vehicle[]
  inspectionsList?: Inspection[]
  currentUser?: AuthUser | null
}

const severityColor: Record<string, string> = {
  minor: "#22c55e",
  moderate: "#f97316",
  severe: "#ef4444",
}

// Visual fallback coordinates for standard car regions if damage does not specify bounding box
const defaultPartCoordinates: Record<string, { top: string; left: string }> = {
  "front bumper": { top: "62%", left: "12%" },
  "headlight": { top: "48%", left: "9%" },
  "left headlight": { top: "48%", left: "9%" },
  "right headlight": { top: "46%", left: "20%" },
  "front grille": { top: "54%", left: "16%" },
  "grille": { top: "54%", left: "16%" },
  "bonnet": { top: "38%", left: "32%" },
  "hood": { top: "38%", left: "32%" },
  "left door": { top: "52%", left: "45%" },
  "right door": { top: "52%", left: "55%" },
  "door": { top: "52%", left: "45%" },
  "rear bumper": { top: "55%", left: "82%" },
  "tail light": { top: "45%", left: "85%" },
  "windshield": { top: "36%", left: "40%" },
  "fender": { top: "50%", left: "26%" },
}

function ScoreRing({ score }: { score: number }) {
  const r = 44
  const circ = 2 * Math.PI * r
  const fill = (score / 100) * circ
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#f97316" : "#ef4444"

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: 120, height: 120 }}
    >
      <svg width={120} height={120} className="score-ring absolute">
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={8}
        />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color}88)` }}
        />
      </svg>
      <div className="relative z-10 text-center">
        <div className="font-display font-800 text-2xl" style={{ color }}>
          {score}
        </div>
        <div className="text-[9px] font-mono-data" style={{ color: "#4b5d7a" }}>
          /100
        </div>
      </div>
    </div>
  )
}

export default function Dashboard({
  setScreen,
  setSelectedInspection,
  selectedVehicle,
  vehiclesList,
  inspectionsList,
  currentUser,
}: DashboardProps) {
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null)

  const allVehicles =
    vehiclesList !== undefined ? vehiclesList : initialVehicles
  const allInspections =
    inspectionsList !== undefined ? inspectionsList : initialInspections
  const vehicle = selectedVehicle ?? allVehicles[0] ?? null
  const vehicleInspections = vehicle
    ? allInspections.filter((i) => i.vehicleId === vehicle.id)
    : []
  // Retrieve the most recent inspection for the selected vehicle
  const sortedVehicleInspections = [...vehicleInspections].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
  const inspection = sortedVehicleInspections[0] ?? null

  const damages = inspection?.damages ?? []
  const totalDamages = damages.length
  const moderateDamages = damages.filter((d) => d.severity === "moderate").length
  const severeDamages = damages.filter((d) => d.severity === "severe").length
  const minorDamages = damages.filter((d) => d.severity === "minor").length

  const conditionText = !inspection
    ? "No Inspections Recorded • Vehicle in Great Health"
    : severeDamages > 0
      ? "Critical Safety Attention Required"
      : moderateDamages > 0
        ? "Moderate Attention Required"
        : totalDamages > 0
          ? "Minor Cosmetic Wear"
          : "Vehicle in Great Health"

  const conditionColor = !inspection
    ? "#22c55e"
    : severeDamages > 0
      ? "#ef4444"
      : moderateDamages > 0
        ? "#f97316"
        : totalDamages > 0
          ? "#38bdf8"
          : "#22c55e"

  // Dynamically derive hotspots from the active inspection's actual damage records
  const dynamicHotspots = damages.map((d, idx) => {
    let top = `${36 + ((idx * 15) % 40)}%`
    let left = `${15 + ((idx * 22) % 65)}%`

    if (d.bbox && d.bbox.w > 0 && d.bbox.h > 0) {
      top = `${Math.max(12, Math.min(84, d.bbox.y + d.bbox.h / 2))}%`
      left = `${Math.max(8, Math.min(88, d.bbox.x + d.bbox.w / 2))}%`
    } else {
      const lowerPart = d.part.toLowerCase().trim()
      for (const [key, coords] of Object.entries(defaultPartCoordinates)) {
        if (lowerPart.includes(key)) {
          top = coords.top
          left = coords.left
          break
        }
      }
    }

    return {
      id: d.id,
      label: d.part,
      severity: d.severity,
      type: d.type,
      top,
      left,
    }
  })

  const stats = [
    {
      label: "Total Inspections",
      value: `${allInspections.length}`,
      sub: "Active database",
      trend: "up",
    },
    {
      label: "Vehicles Registered",
      value: `${allVehicles.length}`,
      sub: "All active",
      trend: "stable",
    },
    {
      label: "Avg Health Score",
      value: `${inspection?.overallScore ?? vehicle?.healthScore ?? 100}`,
      sub: vehicle ? "Current vehicle" : "Fleet default",
      trend: "up",
    },
    {
      label: "Est. Repair Costs",
      value: inspection
        ? `₹${((inspection.totalCostMin + inspection.totalCostMax) / 2000).toFixed(0)}K`
        : "₹0",
      sub:
        inspection && vehicle
          ? `${vehicle.make} ${vehicle.model} est.`
          : "No repairs needed",
      trend: "down",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Demo disclaimer banner */}
      <div
        className="p-3 px-4 rounded-xl flex items-center justify-between gap-3"
        style={{
          background: "rgba(14,165,233,0.06)",
          border: "1px solid rgba(14,165,233,0.2)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="text-[10px] font-mono-data font-700 px-1.5 py-0.5 rounded uppercase tracking-wider"
            style={{
              background: "rgba(14,165,233,0.18)",
              color: "#38bdf8",
            }}
          >
            DEMO DATA
          </span>
          <p className="text-xs font-body" style={{ color: "#94a3b8" }}>
            Inspection metrics, damage hotspots, and repair costs are demo data, not real AI predictions.
          </p>
        </div>
        <span
          className="text-[10.5px] font-mono-data flex-shrink-0 hidden sm:inline"
          style={{ color: "#4b5d7a" }}
        >
          {vehicle ? `Vehicle: ${vehicle.make} ${vehicle.model}` : "No vehicle selected"}
          {inspection
            ? ` • #${inspection.id.toUpperCase()}`
            : " • No inspection data"}
        </span>
      </div>

      {/* Welcome + actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-body mb-1" style={{ color: "#4b5d7a" }}>
            Welcome back
          </p>
          <div className="flex items-center gap-3">
            <h2 className="font-display font-800 text-2xl text-white">
              {currentUser?.email ? currentUser.email.split("@")[0] : "Authorized User"}
            </h2>
            {currentUser?.role === "admin" ? (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-data font-700 bg-purple-500/20 text-purple-300 border border-purple-500/30">
                ADMIN
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-data font-600 bg-sky-500/15 text-sky-300 border border-sky-500/25">
                CUSTOMER
              </span>
            )}
          </div>
          <p className="text-sm font-body mt-1" style={{ color: "#64748b" }}>
            {currentUser?.role === "admin"
              ? "Administrator Fleet Console — Full system inspection oversight"
              : "Your vehicle damage inspection center is ready"}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setScreen("my-vehicles")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-600 font-body transition-all cursor-pointer hover:opacity-90"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#94a3b8",
            }}
          >
            <IconCar size={15} />
            My Vehicles
          </button>
          <button
            onClick={() => setScreen("new-inspection")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-600 font-display text-white transition-all hover:opacity-90 cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
              boxShadow: "0 6px 20px rgba(14,165,233,0.3)",
            }}
          >
            <IconPlus size={15} />
            Start New Inspection
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl px-5 py-4"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <div
              className="text-[11px] font-600 font-mono-data mb-2 uppercase tracking-wider"
              style={{ color: "#4b5d7a" }}
            >
              {s.label}
            </div>
            <div className="font-display font-800 text-2xl text-white">
              {s.value}
            </div>
            <div
              className="text-[11px] font-body mt-1"
              style={{
                color:
                  s.trend === "up"
                    ? "#22c55e"
                    : s.trend === "down"
                      ? "#ef4444"
                      : "#64748b",
              }}
            >
              {s.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Main vehicle section */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "#0d1526",
          border: "1px solid rgba(255,255,255,0.055)",
        }}
      >
        <div className="px-6 pt-5 pb-2 flex items-center justify-between">
          <div>
            <h3 className="font-display font-700 text-lg text-white">
              Vehicle Inspection Overview
            </h3>
            <p
              className="text-xs font-body mt-0.5"
              style={{ color: "#4b5d7a" }}
            >
              {vehicle ? (
                <>
                  {vehicle.make} {vehicle.model} • {vehicle.year} •{" "}
                  {vehicle.registration}
                  {inspection
                    ? ` • Inspection #${inspection.id.toUpperCase()}`
                    : " • No inspections recorded"}
                </>
              ) : (
                "No registered vehicles in your account"
              )}
            </p>
          </div>
          {vehicle ? (
            <button
              onClick={() => {
                if (inspection) {
                  setSelectedInspection(inspection.id)
                  setScreen("inspection-results")
                } else {
                  setScreen("new-inspection")
                }
              }}
              className="flex items-center gap-1.5 text-xs font-600 font-body transition-colors cursor-pointer hover:underline"
              style={{ color: "#0ea5e9" }}
            >
              {inspection ? (
                <>
                  View Full Results <IconChevronRight size={13} />
                </>
              ) : (
                <>
                  Start Inspection <IconChevronRight size={13} />
                </>
              )}
            </button>
          ) : (
            <button
              onClick={() => setScreen("my-vehicles")}
              className="flex items-center gap-1.5 text-xs font-600 font-body transition-colors cursor-pointer hover:underline"
              style={{ color: "#0ea5e9" }}
            >
              Add Vehicle <IconChevronRight size={13} />
            </button>
          )}
        </div>

        {vehicle ? (
          <div className="grid lg:grid-cols-[1fr_280px] gap-0">
            {/* Vehicle image with hotspots */}
            <div className="relative p-6">
              <div
                className="relative rounded-xl overflow-hidden"
                style={{ background: "#080f1e" }}
              >
                <img
                  src={
                    vehicle.image ||
                    "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=550&fit=crop&auto=format"
                  }
                  alt={`${vehicle.make} ${vehicle.model}`}
                  className="w-full object-cover"
                  style={{ height: 300, filter: "brightness(0.85)" }}
                />

                {/* Scan line */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(to bottom, transparent 0%, rgba(14,165,233,0.06) 50%, transparent 100%)",
                  }}
                />

                {/* Hotspots */}
                {dynamicHotspots.map((h) => (
                  <button
                    key={h.id}
                    className="absolute transition-all duration-200 cursor-pointer"
                    style={{
                      top: h.top,
                      left: h.left,
                      transform: "translate(-50%, -50%)",
                    }}
                    onMouseEnter={() => setActiveHotspot(h.id)}
                    onMouseLeave={() => setActiveHotspot(null)}
                  >
                    <div className="relative">
                      {/* Pulse ring */}
                      <div
                        className="absolute rounded-full animate-pulse-ring"
                        style={{
                          width: 28,
                          height: 28,
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          background: severityColor[h.severity] + "30",
                          border: `1px solid ${severityColor[h.severity]}50`,
                        }}
                      />
                      {/* Dot */}
                      <div
                        className="relative rounded-full z-10 flex items-center justify-center"
                        style={{
                          width: 14,
                          height: 14,
                          background: severityColor[h.severity],
                          boxShadow: `0 0 10px ${severityColor[h.severity]}80`,
                        }}
                      />
                      {/* Tooltip */}
                      {activeHotspot === h.id && (
                        <div
                          className="absolute z-20 px-2.5 py-1.5 rounded-lg whitespace-nowrap text-left"
                          style={{
                            bottom: "130%",
                            left: "50%",
                            transform: "translateX(-50%)",
                            background: "#0d1526",
                            border: `1px solid ${severityColor[h.severity]}50`,
                            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                          }}
                        >
                          <div className="text-[11px] font-600 text-white font-display">
                            {h.label}
                          </div>
                          <div
                            className="text-[9.5px] font-mono-data capitalize"
                            style={{ color: severityColor[h.severity] }}
                          >
                            {h.type} • {h.severity}
                          </div>
                        </div>
                      )}
                    </div>
                  </button>
                ))}

                {/* Status label overlay */}
                <div
                  className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg"
                  style={{
                    background: "rgba(6,11,20,0.8)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  <span
                    className="text-[11px] font-mono-data"
                    style={{ color: "#0ea5e9" }}
                  >
                    {dynamicHotspots.length > 0
                      ? `AI SCAN ACTIVE • ${dynamicHotspots.length} HOTSPOTS`
                      : "AI SCAN ACTIVE • ALL POINTS CLEAR"}
                  </span>
                </div>
              </div>
            </div>

            {/* AI Summary panel */}
            <div
              className="p-6 flex flex-col gap-5"
              style={{ borderLeft: "1px solid rgba(255,255,255,0.05)" }}
            >
              <div>
                <p
                  className="text-[10px] font-mono-data tracking-widest mb-3"
                  style={{ color: "#4b5d7a" }}
                >
                  AI INSPECTION SUMMARY
                </p>
                <ScoreRing
                  score={inspection?.overallScore ?? vehicle?.healthScore ?? 100}
                />
                <p
                  className="text-xs font-body mt-2 font-600"
                  style={{ color: conditionColor }}
                >
                  {conditionText}
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    label: "Damages Detected",
                    value: totalDamages.toString(),
                    color: "#0ea5e9",
                  },
                  {
                    label: "Moderate",
                    value: moderateDamages.toString(),
                    color: "#f97316",
                  },
                  {
                    label: "Severe",
                    value: severeDamages.toString(),
                    color: "#ef4444",
                  },
                  {
                    label: "Minor",
                    value: minorDamages.toString(),
                    color: "#22c55e",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between"
                  >
                    <span
                      className="text-xs font-body"
                      style={{ color: "#64748b" }}
                    >
                      {item.label}
                    </span>
                    <span
                      className="font-display font-700 text-sm"
                      style={{ color: item.color }}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="rounded-xl p-4"
                style={{
                  background: "rgba(14,165,233,0.07)",
                  border: "1px solid rgba(14,165,233,0.15)",
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <p
                    className="text-[10px] font-mono-data"
                    style={{ color: "#4b5d7a" }}
                  >
                    ESTIMATED REPAIR RANGE
                  </p>
                  <span
                    className="text-[9px] font-mono-data px-1.5 py-0.5 rounded"
                    style={{
                      background: "rgba(14,165,233,0.15)",
                      color: "#38bdf8",
                    }}
                  >
                    DEMO DATA
                  </span>
                </div>
                <div
                  className="font-display font-800 text-lg"
                  style={{ color: "#38bdf8" }}
                >
                  {inspection
                    ? `₹${((inspection.totalCostMin ?? 0) / 1000).toFixed(0)},000 – ₹${((inspection.totalCostMax ?? 0) / 1000).toFixed(0)},000`
                    : "₹0 – No Repairs Needed"}
                </div>
                <p className="text-[10.5px] font-body mt-1 text-slate-400">
                  {inspection
                    ? `Simulated estimates for #${inspection.id.toUpperCase()} • Not real AI predictions`
                    : "No pending damages recorded"}
                </p>
                <div
                  className="mt-2 rounded-full overflow-hidden"
                  style={{ height: 4, background: "rgba(255,255,255,0.06)" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${inspection ? Math.min(100, Math.max(10, ((inspection.totalCostMax ?? 0) / 40000) * 100)) : 0}%`,
                      background: "linear-gradient(90deg, #0ea5e9, #06b6d4)",
                    }}
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  if (inspection) {
                    setSelectedInspection(inspection.id)
                    setScreen("inspection-results")
                  } else {
                    setScreen("new-inspection")
                  }
                }}
                className="w-full py-2.5 rounded-xl text-sm font-600 font-body text-white transition-all hover:opacity-90 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                }}
              >
                {inspection ? "View Full Analysis" : "Start New Inspection"}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-10 md:p-14 text-center flex flex-col items-center justify-center">
            <div
              className="w-14 h-14 rounded-2xl mb-4 flex items-center justify-center"
              style={{ background: "rgba(14,165,233,0.1)", color: "#0ea5e9" }}
            >
              <IconCar size={28} />
            </div>
            <h4 className="text-white font-display font-700 text-base mb-1.5">
              No Vehicles Registered
            </h4>
            <p className="text-xs font-body text-slate-400 max-w-md mb-6 leading-relaxed">
              Register your first vehicle to start tracking AI inspections, damage detection, and health scores.
            </p>
            <button
              onClick={() => setScreen("my-vehicles")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-600 font-display text-white transition-all hover:opacity-90 cursor-pointer"
              style={{
                background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                boxShadow: "0 4px 14px rgba(14,165,233,0.3)",
              }}
            >
              <IconPlus size={14} /> Add Your First Vehicle
            </button>
          </div>
        )}
      </div>

      {/* Bottom grid: recent inspections + AI insights */}
      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        {/* Recent inspections */}
        <div
          className="rounded-2xl"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
          }}
        >
          <div
            className="px-6 py-5 flex items-center justify-between"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
          >
            <h3 className="font-display font-700 text-base text-white">
              Inspection Activity
            </h3>
            <button
              onClick={() => setScreen("inspection-history")}
              className="text-xs font-600 font-body flex items-center gap-1 cursor-pointer hover:underline"
              style={{ color: "#0ea5e9" }}
            >
              View All <IconChevronRight size={12} />
            </button>
          </div>

          <div className="p-4 space-y-3">
            {allInspections.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-xs font-body text-slate-500">
                  No inspection activity recorded yet.
                </p>
                <button
                  onClick={() => setScreen("new-inspection")}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-600 text-sky-400 hover:underline cursor-pointer"
                >
                  <IconPlus size={12} /> Start an Inspection
                </button>
              </div>
            ) : (
              allInspections.slice(0, 5).map((insp) => {
                const v = allVehicles.find(
                  (veh) => veh.id === insp.vehicleId,
                ) ?? {
                  make: "Vehicle",
                  model: "",
                  image:
                    vehicle?.image ||
                    "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=128&h=88&fit=crop&auto=format",
                }
                const severeCount = insp.damages.filter(
                  (d) => d.severity === "severe",
                ).length
                const color =
                  severeCount > 0
                    ? "#ef4444"
                    : insp.damages.some((d) => d.severity === "moderate")
                      ? "#f97316"
                      : "#22c55e"

                const imgSrc =
                  v.image && v.image.includes("images.unsplash.com")
                    ? `${v.image.split("?")[0]}?w=128&h=88&fit=crop&auto=format`
                    : v.image ||
                      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=128&h=88&fit=crop&auto=format"

                return (
                  <button
                    key={insp.id}
                    onClick={() => {
                      setSelectedInspection(insp.id)
                      setScreen("inspection-results")
                    }}
                    className="w-full flex items-center gap-4 p-3 rounded-xl text-left transition-all group cursor-pointer hover:bg-white/5"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid rgba(255,255,255,0.04)",
                    }}
                  >
                    <div
                      className="relative rounded-lg overflow-hidden flex-shrink-0"
                      style={{ width: 64, height: 44, background: "#080f1e" }}
                    >
                      <img
                        src={imgSrc}
                        alt={v.model || "Vehicle"}
                        className="w-full h-full object-cover"
                      />
                      <div
                        className="absolute top-1 right-1 w-2 h-2 rounded-full"
                        style={{
                          background: color,
                          boxShadow: `0 0 6px ${color}`,
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-600 text-sm text-white">
                        {v.make} {v.model}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span
                          className="text-[10.5px] font-mono-data"
                          style={{ color: "#4b5d7a" }}
                        >
                          <IconCalendar size={9} className="inline mr-1" />
                          {insp.date}
                        </span>
                        <span
                          className="text-[10.5px] font-mono-data"
                          style={{ color: "#64748b" }}
                        >
                          {insp.damages.length} damages
                        </span>
                      </div>
                    </div>
                  <div className="text-right flex-shrink-0">
                    <div
                      className="text-xs font-600 font-display"
                      style={{ color: "#38bdf8" }}
                    >
                      ₹{(insp.totalCostMin / 1000).toFixed(0)}K–
                      {(insp.totalCostMax / 1000).toFixed(0)}K
                    </div>
                    <div className="mt-1">
                      <span
                        className={`severity-badge ${
                          severeCount > 0
                            ? "severe"
                            : insp.damages.some(
                                  (d) => d.severity === "moderate",
                                )
                              ? "moderate"
                              : "minor"
                        }`}
                        style={{ fontSize: 9 }}
                      >
                        {severeCount > 0
                          ? "Severe"
                          : insp.damages.some((d) => d.severity === "moderate")
                            ? "Moderate"
                            : "Minor"}
                      </span>
                    </div>
                  </div>
                  <IconChevronRight
                    size={14}
                    className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                    style={{ color: "#0ea5e9" }}
                  />
                </button>
              )
            }))}
          </div>
        </div>

        {/* AI Insights */}
        <div
          className="rounded-2xl"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
          }}
        >
          <div
            className="px-5 py-5 flex items-center gap-3"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
          >
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: "linear-gradient(135deg, #0ea5e9, #8b5cf6)",
              }}
            >
              <IconZap size={13} className="text-white" />
            </div>
            <h3 className="font-display font-700 text-base text-white">
              AI Insights
            </h3>
            <span
              className="ml-auto text-[9px] font-mono-data px-2 py-0.5 rounded-full"
              style={{
                background: "rgba(14,165,233,0.12)",
                color: "#0ea5e9",
                border: "1px solid rgba(14,165,233,0.2)",
              }}
            >
              LIVE
            </span>
          </div>

          <div className="p-4 space-y-3">
            {(inspection?.aiInsights && inspection.aiInsights.length > 0
              ? inspection.aiInsights
              : [
                  totalDamages === 0
                    ? "No exterior damages detected. Routine scheduled maintenance advised."
                    : `Detected ${totalDamages} damages across inspection angles. Review damage breakdown for priority recommendations.`,
                ]
            ).map((insight, i) => {
              const icons = [
                IconAlertTriangle,
                IconInfo,
                IconAlertCircle,
                IconCheckCircle,
              ]
              const colors = ["#f97316", "#0ea5e9", "#ef4444", "#22c55e"]
              const Icon = icons[i % icons.length]
              const color = colors[i % colors.length]

              return (
                <div
                  key={i}
                  className="flex gap-3 p-3 rounded-xl"
                  style={{
                    background: `${color}08`,
                    border: `1px solid ${color}18`,
                  }}
                >
                  <Icon
                    size={14}
                    className="flex-shrink-0 mt-0.5"
                    style={{ color }}
                  />
                  <p
                    className="text-xs font-body leading-relaxed"
                    style={{ color: "#94a3b8" }}
                  >
                    {insight}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="px-4 pb-4">
            <button
              onClick={() => setScreen("ai-assistant")}
              className="w-full py-2.5 rounded-xl text-xs font-600 font-body flex items-center justify-center gap-2 transition-all cursor-pointer hover:opacity-90"
              style={{
                background: "rgba(14,165,233,0.07)",
                border: "1px solid rgba(14,165,233,0.15)",
                color: "#38bdf8",
              }}
            >
              <IconZap size={13} />
              Ask AI Assistant
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

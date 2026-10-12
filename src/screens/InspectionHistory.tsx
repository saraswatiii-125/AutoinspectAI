import { useState } from "react"
import type { Screen, Inspection, Vehicle } from "../types"
import { inspections as initialInspections, vehicles as initialVehicles } from "../data"
import {
  IconCalendar,
  IconFilter,
  IconSearch,
  IconChevronRight,
  IconFileText,
  IconEye,
} from "../components/Icons"

interface Props {
  setScreen: (s: Screen) => void
  setSelectedInspection: (id: string) => void
  inspections?: Inspection[]
  vehicles?: Vehicle[]
}

const severityColor: Record<string, string> = {
  minor: "#22c55e",
  moderate: "#f97316",
  severe: "#ef4444",
}

export default function InspectionHistory({
  setScreen,
  setSelectedInspection,
  inspections: propInspections,
  vehicles: propVehicles,
}: Props) {
  const [search, setSearch] = useState("")
  const [filterSeverity, setFilterSeverity] = useState<string>("all")
  const [filterVehicle, setFilterVehicle] = useState<string>("all")

  const allInspections =
    propInspections && propInspections.length > 0
      ? propInspections
      : initialInspections
  const allVehicles =
    propVehicles && propVehicles.length > 0 ? propVehicles : initialVehicles

  const filtered = allInspections.filter((insp) => {
    const v = allVehicles.find((veh) => veh.id === insp.vehicleId) ?? {
      make: "Vehicle",
      model: "",
    }
    const matchSearch =
      search === "" ||
      `${v.make} ${v.model}`.toLowerCase().includes(search.toLowerCase())
    const hasMatchingSeverity = insp.damages.some(
      (d) => d.severity === filterSeverity,
    )
    const matchSeverity = filterSeverity === "all" || hasMatchingSeverity
    const matchVehicle =
      filterVehicle === "all" || insp.vehicleId === filterVehicle
    return matchSearch && matchSeverity && matchVehicle
  })

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display font-700 text-xl text-white">
            Inspection History
          </h2>
          <p className="text-sm font-body mt-0.5" style={{ color: "#4b5d7a" }}>
            {allInspections.length} total inspections
          </p>
        </div>
        <button
          onClick={() => setScreen("new-inspection")}
          className="px-4 py-2.5 rounded-xl text-sm font-600 font-display text-white"
          style={{ background: "linear-gradient(135deg, #0ea5e9, #06b6d4)" }}
        >
          + New Inspection
        </button>
      </div>

      {/* Filters */}
      <div
        className="rounded-2xl p-4 mb-5 flex flex-wrap gap-3 items-center"
        style={{
          background: "#0d1526",
          border: "1px solid rgba(255,255,255,0.055)",
        }}
      >
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl flex-1 min-w-[180px]"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <IconSearch size={14} style={{ color: "#4b5d7a" }} />
          <input
            type="text"
            placeholder="Search inspections..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm outline-none flex-1 font-body"
            style={{ color: "#f0f6ff" }}
          />
        </div>

        <div className="flex items-center gap-2">
          <IconFilter size={13} style={{ color: "#4b5d7a" }} />
          {["all", "minor", "moderate", "severe"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterSeverity(s)}
              className="px-3 py-1.5 rounded-lg text-xs font-600 font-mono-data capitalize transition-all"
              style={
                filterSeverity === s
                  ? {
                      background: "rgba(14,165,233,0.15)",
                      color: "#38bdf8",
                      border: "1px solid rgba(14,165,233,0.3)",
                    }
                  : {
                      background: "rgba(255,255,255,0.04)",
                      color: "#64748b",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }
              }
            >
              {s === "all" ? "All" : s}
            </button>
          ))}
        </div>

        <select
          value={filterVehicle}
          onChange={(e) => setFilterVehicle(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm font-body outline-none"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
            color: "#94a3b8",
          }}
        >
          <option value="all">All Vehicles</option>
          {allVehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.make} {v.model}
            </option>
          ))}
        </select>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {filtered.map((insp) => {
          const v = allVehicles.find((veh) => veh.id === insp.vehicleId) ?? {
            id: insp.vehicleId,
            make: "Vehicle",
            model: "",
            year: 2024,
            registration: "N/A",
            color: "N/A",
            image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&h=380&fit=crop&auto=format",
            inspections: [insp.id],
            healthScore: insp.overallScore,
          }
          const severeCount = insp.damages.filter(
            (d) => d.severity === "severe",
          ).length
          const modCount = insp.damages.filter(
            (d) => d.severity === "moderate",
          ).length
          const topSev =
            severeCount > 0 ? "severe" : modCount > 0 ? "moderate" : "minor"
          const dotColor = severityColor[topSev]

          return (
            <div
              key={insp.id}
              className="rounded-2xl overflow-hidden transition-all"
              style={{
                background: "#0d1526",
                border: "1px solid rgba(255,255,255,0.055)",
              }}
            >
              <div className="flex items-start gap-4 p-5">
                {/* Vehicle thumb */}
                <div
                  className="relative rounded-xl overflow-hidden flex-shrink-0"
                  style={{ width: 90, height: 64 }}
                >
                  <img
                    src={`${v.image.split("?")[0]}?w=180&h=128&fit=crop&auto=format`}
                    alt={v.model}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full"
                    style={{
                      background: dotColor,
                      boxShadow: `0 0 6px ${dotColor}`,
                    }}
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <h3 className="font-display font-700 text-sm text-white">
                        {v.make} {v.model}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span
                          className="text-[11px] font-mono-data"
                          style={{ color: "#4b5d7a" }}
                        >
                          <IconCalendar size={9} className="inline mr-1" />
                          {insp.date}
                        </span>
                        <span
                          className="text-[11px] font-mono-data"
                          style={{ color: "#64748b" }}
                        >
                          {v.registration}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`severity-badge ${topSev}`}>
                        {topSev}
                      </span>
                      <span
                        className="text-sm font-display font-700"
                        style={{ color: "#38bdf8" }}
                      >
                        ₹{(insp.totalCostMin / 1000).toFixed(0)}K–
                        {(insp.totalCostMax / 1000).toFixed(0)}K
                      </span>
                    </div>
                  </div>

                  {/* Damage pills */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    {insp.damages.slice(0, 4).map((d) => (
                      <span
                        key={d.id}
                        className="text-[10px] font-mono-data px-2 py-0.5 rounded"
                        style={{
                          background: `${severityColor[d.severity]}12`,
                          color: severityColor[d.severity],
                          border: `1px solid ${severityColor[d.severity]}25`,
                        }}
                      >
                        {d.part} — {d.type}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer actions */}
              <div
                className="flex items-center gap-3 px-5 py-3"
                style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
              >
                <span
                  className="text-[10.5px] font-mono-data px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{
                    background: "rgba(34,197,94,0.1)",
                    color: "#22c55e",
                    border: "1px solid rgba(34,197,94,0.2)",
                  }}
                >
                  COMPLETED
                </span>
                <span
                  className="text-xs font-body flex-1"
                  style={{ color: "#4b5d7a" }}
                >
                  {insp.damages.length} damages • Score: {insp.overallScore}/100
                </span>
                <button
                  onClick={() => {
                    setSelectedInspection(insp.id)
                    setScreen("reports")
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body transition-all"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    color: "#94a3b8",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  <IconFileText size={12} /> Report
                </button>
                <button
                  onClick={() => {
                    setSelectedInspection(insp.id)
                    setScreen("inspection-results")
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-600 font-body transition-all"
                  style={{
                    background: "rgba(14,165,233,0.1)",
                    color: "#38bdf8",
                    border: "1px solid rgba(14,165,233,0.2)",
                  }}
                >
                  <IconEye size={12} /> View Details{" "}
                  <IconChevronRight size={11} />
                </button>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div
            className="rounded-2xl p-12 text-center"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <p className="font-display font-600 text-base text-white mb-2">
              No inspections found
            </p>
            <p className="text-sm font-body" style={{ color: "#4b5d7a" }}>
              Try adjusting your filters
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

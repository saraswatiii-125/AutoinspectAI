import { useState } from "react"
import type { Screen, Vehicle, VehicleFormData, Inspection } from "../types"
import { inspections as initialInspections } from "../data"
import {
  IconPlus,
  IconCar,
  IconCalendar,
  IconChevronRight,
  IconTrendingUp,
  IconEdit,
  IconTrash,
  IconCheck,
} from "../components/Icons"
import { VehicleModal, DeleteVehicleDialog } from "../components/VehicleModal"

interface Props {
  vehicles: Vehicle[]
  selectedVehicleId: string | null
  setScreen: (s: Screen) => void
  setSelectedInspection: (id: string) => void
  setSelectedVehicle: (id: string | null) => void
  onAddVehicle: (data: VehicleFormData) => Vehicle
  onUpdateVehicle: (id: string, data: VehicleFormData) => void
  onDeleteVehicle: (id: string) => void
  inspections?: Inspection[]
}

function HealthBar({ score }: { score: number }) {
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#f97316" : "#ef4444"
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex-1 rounded-full overflow-hidden"
        style={{ height: 4, background: "rgba(255,255,255,0.06)" }}
      >
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${score}%`, background: color }}
        />
      </div>
      <span
        className="text-xs font-mono-data font-600"
        style={{ color, minWidth: 32 }}
      >
        {score}
      </span>
    </div>
  )
}

export default function MyVehicles({
  vehicles,
  selectedVehicleId,
  setScreen,
  setSelectedInspection,
  setSelectedVehicle,
  onAddVehicle,
  onUpdateVehicle,
  onDeleteVehicle,
  inspections: propInspections,
}: Props) {
  const allInspections =
    propInspections !== undefined ? propInspections : initialInspections
  const [view, setView] = useState<"grid" | "detail">("grid")
  const [detailVehicleId, setDetailVehicleId] = useState<string | null>(null)

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null)

  const openDetail = (id: string) => {
    setDetailVehicleId(id)
    setSelectedVehicle(id)
    setView("detail")
  }

  const handleCreated = (data: VehicleFormData) => {
    const created = onAddVehicle(data)
    setSelectedVehicle(created.id)
  }

  const currentDetailVehicle = detailVehicleId
    ? vehicles.find((v) => v.id === detailVehicleId)
    : null

  if (view === "detail" && currentDetailVehicle) {
    const vehicle = currentDetailVehicle
    const vehicleInspections = allInspections.filter(
      (i) => i.vehicleId === vehicle.id,
    )
    const latestInspection = vehicleInspections[0]

    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setView("grid")}
            className="flex items-center gap-2 text-sm font-body transition-colors hover:text-sky-300"
            style={{ color: "#0ea5e9" }}
          >
            ← Back to Vehicles
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditingVehicle(vehicle)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-600 font-body transition-all hover:bg-white/10"
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                color: "#94a3b8",
              }}
            >
              <IconEdit size={13} /> Edit
            </button>
            <button
              onClick={() => setDeletingVehicle(vehicle)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-600 font-body transition-all hover:bg-red-500/20"
              style={{
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.25)",
                color: "#ef4444",
              }}
            >
              <IconTrash size={13} /> Delete
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          {/* Left */}
          <div className="space-y-5">
            {/* Hero */}
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: "#0d1526",
                border: "1px solid rgba(255,255,255,0.055)",
              }}
            >
              <div className="relative" style={{ height: 240 }}>
                <img
                  src={vehicle.image}
                  alt={vehicle.model}
                  className="w-full h-full object-cover"
                  style={{ filter: "brightness(0.75)" }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(13,21,38,1) 0%, transparent 60%)",
                  }}
                />
                <div className="absolute bottom-4 left-5 flex items-end justify-between right-5">
                  <div>
                    <h2 className="font-display font-800 text-2xl text-white">
                      {vehicle.make} {vehicle.model}
                    </h2>
                    <p
                      className="text-sm font-body mt-0.5"
                      style={{ color: "#94a3b8" }}
                    >
                      {vehicle.year} • {vehicle.color}
                    </p>
                  </div>
                  {selectedVehicleId === vehicle.id && (
                    <span
                      className="px-3 py-1 rounded-full text-xs font-mono-data flex items-center gap-1"
                      style={{
                        background: "rgba(14, 165, 233, 0.2)",
                        color: "#38bdf8",
                        border: "1px solid rgba(14, 165, 233, 0.4)",
                      }}
                    >
                      <IconCheck size={11} /> ACTIVE
                    </span>
                  )}
                </div>
              </div>
              <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Registration", value: vehicle.registration },
                  { label: "Year", value: vehicle.year.toString() },
                  {
                    label: "Total Inspections",
                    value: vehicle.inspections.length.toString(),
                  },
                  {
                    label: "Health Score",
                    value: `${vehicle.healthScore}/100`,
                  },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p
                      className="text-[10px] font-mono-data"
                      style={{ color: "#4b5d7a" }}
                    >
                      {label}
                    </p>
                    <p className="font-display font-600 text-sm text-white mt-0.5">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Inspection timeline */}
            <div
              className="rounded-2xl"
              style={{
                background: "#0d1526",
                border: "1px solid rgba(255,255,255,0.055)",
              }}
            >
              <div
                className="px-5 py-4"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <h3 className="font-display font-700 text-base text-white">
                  Inspection Timeline
                </h3>
              </div>
              <div className="p-5 space-y-4">
                {vehicleInspections.map((insp, i) => {
                  const severeCount = insp.damages.filter(
                    (d) => d.severity === "severe",
                  ).length
                  const dotColor =
                    severeCount > 0
                      ? "#ef4444"
                      : insp.damages.some((d) => d.severity === "moderate")
                        ? "#f97316"
                        : "#22c55e"
                  return (
                    <div key={insp.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                          style={{
                            background: dotColor,
                            boxShadow: `0 0 8px ${dotColor}`,
                          }}
                        />
                        {i < vehicleInspections.length - 1 && (
                          <div
                            className="w-0.5 flex-1 mt-2"
                            style={{
                              background: "rgba(255,255,255,0.06)",
                              minHeight: 30,
                            }}
                          />
                        )}
                      </div>
                      <div
                        className="flex-1 p-4 rounded-xl cursor-pointer transition-all hover:bg-white/5"
                        style={{
                          background: "rgba(255,255,255,0.025)",
                          border: "1px solid rgba(255,255,255,0.05)",
                        }}
                        onClick={() => {
                          setSelectedInspection(insp.id)
                          setScreen("inspection-results")
                        }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <IconCalendar
                              size={12}
                              style={{ color: "#4b5d7a" }}
                            />
                            <span
                              className="text-xs font-mono-data"
                              style={{ color: "#64748b" }}
                            >
                              {insp.date}
                            </span>
                          </div>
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
                          >
                            {severeCount > 0
                              ? "Severe"
                              : insp.damages.some(
                                    (d) => d.severity === "moderate",
                                  )
                                ? "Moderate"
                                : "Minor"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-display font-600 text-white">
                            {insp.damages.length} damages detected
                          </span>
                          <span
                            className="font-display font-700 text-sm"
                            style={{ color: "#38bdf8" }}
                          >
                            ₹{(insp.totalCostMin / 1000).toFixed(0)}K–
                            {(insp.totalCostMax / 1000).toFixed(0)}K
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
                {vehicleInspections.length === 0 && (
                  <p
                    className="text-sm font-body text-center py-4"
                    style={{ color: "#4b5d7a" }}
                  >
                    No inspections yet for this vehicle
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div className="space-y-4">
            <div
              className="rounded-2xl p-5"
              style={{
                background: "#0d1526",
                border: "1px solid rgba(255,255,255,0.055)",
              }}
            >
              <p
                className="text-[10px] font-mono-data mb-3"
                style={{ color: "#4b5d7a" }}
              >
                VEHICLE HEALTH
              </p>
              <HealthBar score={vehicle.healthScore} />
              <p
                className="text-xs font-body mt-2"
                style={{
                  color: vehicle.healthScore >= 80 ? "#22c55e" : "#f97316",
                }}
              >
                {vehicle.healthScore >= 80
                  ? "Good condition"
                  : "Needs attention"}
              </p>
            </div>

            {latestInspection && (
              <div
                className="rounded-2xl p-5"
                style={{
                  background: "#0d1526",
                  border: "1px solid rgba(255,255,255,0.055)",
                }}
              >
                <p
                  className="text-[10px] font-mono-data mb-3"
                  style={{ color: "#4b5d7a" }}
                >
                  LATEST INSPECTION
                </p>
                <div
                  className="font-display font-700 text-lg"
                  style={{ color: "#38bdf8" }}
                >
                  ₹{(latestInspection.totalCostMin / 1000).toFixed(0)}K – ₹
                  {(latestInspection.totalCostMax / 1000).toFixed(0)}K
                </div>
                <p
                  className="text-xs font-body mt-1"
                  style={{ color: "#64748b" }}
                >
                  Estimated repair range
                </p>
                <button
                  onClick={() => {
                    setSelectedInspection(latestInspection.id)
                    setScreen("inspection-results")
                  }}
                  className="mt-4 w-full py-2 rounded-xl text-sm font-600 font-body flex items-center justify-center gap-2 transition-all hover:bg-sky-500/20"
                  style={{
                    background: "rgba(14,165,233,0.1)",
                    border: "1px solid rgba(14,165,233,0.2)",
                    color: "#38bdf8",
                  }}
                >
                  View Results <IconChevronRight size={13} />
                </button>
              </div>
            )}

            {selectedVehicleId !== vehicle.id ? (
              <button
                onClick={() => setSelectedVehicle(vehicle.id)}
                className="w-full py-2.5 rounded-xl text-xs font-600 font-body transition-all hover:bg-sky-500/20"
                style={{
                  background: "rgba(14,165,233,0.08)",
                  border: "1px solid rgba(14,165,233,0.2)",
                  color: "#38bdf8",
                }}
              >
                Set as Active Vehicle
              </button>
            ) : (
              <div
                className="w-full py-2.5 text-center rounded-xl text-xs font-mono-data flex items-center justify-center gap-1.5"
                style={{
                  background: "rgba(34,197,94,0.08)",
                  color: "#22c55e",
                  border: "1px solid rgba(34,197,94,0.2)",
                }}
              >
                <IconCheck size={12} /> Active Vehicle Selected
              </div>
            )}

            <button
              onClick={() => {
                setSelectedVehicle(vehicle.id)
                setScreen("new-inspection")
              }}
              className="w-full py-3 rounded-xl font-display font-600 text-sm text-white transition-all hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                boxShadow: "0 4px 16px rgba(14,165,233,0.25)",
              }}
            >
              Start New Inspection
            </button>
          </div>
        </div>

        {/* Modals */}
        <VehicleModal
          isOpen={Boolean(editingVehicle)}
          initialData={editingVehicle}
          onClose={() => setEditingVehicle(null)}
          onSubmit={(data) => {
            if (editingVehicle) onUpdateVehicle(editingVehicle.id, data)
          }}
        />

        <DeleteVehicleDialog
          isOpen={Boolean(deletingVehicle)}
          vehicle={deletingVehicle}
          onClose={() => setDeletingVehicle(null)}
          onConfirm={() => {
            if (deletingVehicle) {
              onDeleteVehicle(deletingVehicle.id)
              if (detailVehicleId === deletingVehicle.id) {
                setView("grid")
              }
            }
          }}
        />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-700 text-xl text-white">
            My Vehicles
          </h2>
          <p className="text-sm font-body mt-0.5" style={{ color: "#4b5d7a" }}>
            {vehicles.length} registered vehicles
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-600 font-display text-white transition-all hover:opacity-90"
          style={{ background: "linear-gradient(135deg, #0ea5e9, #06b6d4)" }}
        >
          <IconPlus size={15} /> Add Vehicle
        </button>
      </div>

      {vehicles.length === 0 ? (
        <div
          className="rounded-2xl p-12 text-center"
          style={{
            background: "#0d1526",
            border: "1px dashed rgba(255,255,255,0.1)",
          }}
        >
          <div
            className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: "rgba(14,165,233,0.1)", color: "#0ea5e9" }}
          >
            <IconCar size={24} />
          </div>
          <h3 className="text-white font-display font-600 text-lg mb-1">
            No registered vehicles in your account
          </h3>
          <p className="text-sm font-body text-slate-400 max-w-sm mx-auto mb-6">
            Register your first vehicle to start AI damage assessments and inspections.
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-600 font-display text-white transition-all hover:opacity-90 cursor-pointer"
            style={{ background: "linear-gradient(135deg, #0ea5e9, #06b6d4)" }}
          >
            <IconPlus size={15} /> Add Vehicle
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {vehicles.map((vehicle) => {
            const vehicleInspections = allInspections.filter(
              (i) => i.vehicleId === vehicle.id,
            )
            const latest = vehicleInspections[0]
            const color =
              vehicle.healthScore >= 80
                ? "#22c55e"
                : vehicle.healthScore >= 60
                  ? "#f97316"
                  : "#ef4444"
            const isSelected = selectedVehicleId === vehicle.id

            return (
              <div
                key={vehicle.id}
                className="rounded-2xl overflow-hidden cursor-pointer transition-all group relative flex flex-col"
                style={{
                  background: "#0d1526",
                  border: isSelected
                    ? "1.5px solid #0ea5e9"
                    : "1px solid rgba(255,255,255,0.055)",
                  boxShadow: isSelected
                    ? "0 0 20px rgba(14,165,233,0.18)"
                    : "none",
                }}
                onClick={() => openDetail(vehicle.id)}
              >
                <div
                  className="relative overflow-hidden"
                  style={{ height: 180 }}
                >
                  <img
                    src={vehicle.image}
                    alt={vehicle.model}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    style={{ filter: "brightness(0.8)" }}
                  />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(13,21,38,0.9) 0%, transparent 50%)",
                  }}
                />

                {isSelected && (
                  <div
                    className="absolute top-3 left-3 px-2 py-0.5 rounded-md text-[10px] font-mono-data font-700 flex items-center gap-1"
                    style={{ background: "#0ea5e9", color: "#fff" }}
                  >
                    <IconCheck size={10} /> ACTIVE
                  </div>
                )}

                <div
                  className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-mono-data font-600"
                  style={{
                    background: `${color}18`,
                    color,
                    border: `1px solid ${color}35`,
                  }}
                >
                  {vehicle.healthScore}/100
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-display font-700 text-base text-white">
                      {vehicle.make} {vehicle.model}
                    </h3>
                    <IconChevronRight
                      size={16}
                      style={{ color: "#2d3d55" }}
                      className="group-hover:text-blue-400 transition-colors mt-0.5 flex-shrink-0"
                    />
                  </div>
                  <p
                    className="text-xs font-body mb-3"
                    style={{ color: "#64748b" }}
                  >
                    {vehicle.year} • {vehicle.color} • {vehicle.registration}
                  </p>

                  <HealthBar score={vehicle.healthScore} />

                  <div
                    className="mt-4 pt-3 grid grid-cols-2 gap-3"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                  >
                    <div>
                      <p
                        className="text-[10px] font-mono-data"
                        style={{ color: "#4b5d7a" }}
                      >
                        INSPECTIONS
                      </p>
                      <p className="font-display font-700 text-sm text-white mt-0.5">
                        {vehicle.inspections.length}
                      </p>
                    </div>
                    <div>
                      <p
                        className="text-[10px] font-mono-data"
                        style={{ color: "#4b5d7a" }}
                      >
                        LAST CHECKED
                      </p>
                      <p className="font-display font-600 text-sm text-white mt-0.5">
                        {vehicle.latestInspectionDate ?? "Never"}
                      </p>
                    </div>
                  </div>

                  {latest && (
                    <div
                      className="mt-3 px-3 py-2 rounded-lg flex items-center justify-between"
                      style={{
                        background: "rgba(14,165,233,0.06)",
                        border: "1px solid rgba(14,165,233,0.12)",
                      }}
                    >
                      <div className="flex items-center gap-1.5">
                        <IconTrendingUp
                          size={11}
                          style={{ color: "#0ea5e9" }}
                        />
                        <span
                          className="text-[10.5px] font-body"
                          style={{ color: "#64748b" }}
                        >
                          Latest estimate
                        </span>
                      </div>
                      <span
                        className="text-xs font-700 font-display"
                        style={{ color: "#38bdf8" }}
                      >
                        ₹{(latest.totalCostMin / 1000).toFixed(0)}K–
                        {(latest.totalCostMax / 1000).toFixed(0)}K
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Quick Actions */}
                <div
                  className="mt-4 pt-3 flex items-center justify-between gap-2"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => {
                      setSelectedVehicle(vehicle.id)
                    }}
                    className="text-xs font-mono-data px-2.5 py-1 rounded-lg transition-colors"
                    style={{
                      background: isSelected
                        ? "rgba(14,165,233,0.2)"
                        : "rgba(255,255,255,0.04)",
                      color: isSelected ? "#38bdf8" : "#94a3b8",
                      border: isSelected
                        ? "1px solid rgba(14,165,233,0.3)"
                        : "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    {isSelected ? "✓ Selected" : "Select"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setEditingVehicle(vehicle)}
                      className="p-1.5 rounded-lg transition-colors hover:bg-white/10 text-slate-400 hover:text-white"
                      title="Edit vehicle"
                    >
                      <IconEdit size={14} />
                    </button>
                    <button
                      onClick={() => setDeletingVehicle(vehicle)}
                      className="p-1.5 rounded-lg transition-colors hover:bg-red-500/20 text-slate-400 hover:text-red-400"
                      title="Delete vehicle"
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Add vehicle card */}
        <div
          onClick={() => setIsAddModalOpen(true)}
          className="rounded-2xl flex flex-col items-center justify-center gap-4 cursor-pointer transition-all min-h-[340px] hover:border-sky-500/40"
          style={{
            background: "rgba(14,165,233,0.03)",
            border: "2px dashed rgba(14,165,233,0.2)",
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: "rgba(14,165,233,0.08)",
              border: "1px solid rgba(14,165,233,0.18)",
            }}
          >
            <IconCar size={26} style={{ color: "#0ea5e9" }} />
          </div>
          <div className="text-center">
            <p
              className="font-display font-600 text-sm"
              style={{ color: "#38bdf8" }}
            >
              + Add New Vehicle
            </p>
            <p className="text-xs font-body mt-1" style={{ color: "#4b5d7a" }}>
              Register and start inspecting
            </p>
          </div>
        </div>
      </div>
      )}

      {/* Modals */}
      <VehicleModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreated}
      />

      <VehicleModal
        isOpen={Boolean(editingVehicle)}
        initialData={editingVehicle}
        onClose={() => setEditingVehicle(null)}
        onSubmit={(data) => {
          if (editingVehicle) onUpdateVehicle(editingVehicle.id, data)
        }}
      />

      <DeleteVehicleDialog
        isOpen={Boolean(deletingVehicle)}
        vehicle={deletingVehicle}
        onClose={() => setDeletingVehicle(null)}
        onConfirm={() => {
          if (deletingVehicle) {
            onDeleteVehicle(deletingVehicle.id)
            if (detailVehicleId === deletingVehicle.id) {
              setView("grid")
            }
          }
        }}
      />
    </div>
  )
}

import { useState, useEffect } from "react"
import type { Vehicle, VehicleFormData } from "../types"
import {
  IconX,
  IconCar,
  IconCheck,
  IconTrash,
  IconAlertTriangle,
} from "./Icons"

interface VehicleModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: VehicleFormData) => void
  initialData?: Vehicle | null
}

const PRESET_IMAGES = [
  {
    label: "White Sedan",
    url: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&h=380&fit=crop&auto=format",
  },
  {
    label: "Brown SUV",
    url: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600&h=380&fit=crop&auto=format",
  },
  {
    label: "Silver Crossover",
    url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&h=380&fit=crop&auto=format",
  },
  {
    label: "Red Sports",
    url: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&h=380&fit=crop&auto=format",
  },
]

const POPULAR_MAKES = ["BMW", "Toyota", "Hyundai", "Honda", "Tata", "Mahindra"]
const POPULAR_COLORS = [
  "Alpine White",
  "Phantom Black",
  "Typhoon Silver",
  "Royal Blue",
  "Passionate Red",
]

export function VehicleModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: VehicleModalProps) {
  const isEditing = Boolean(initialData)

  const [make, setMake] = useState("")
  const [model, setModel] = useState("")
  const [year, setYear] = useState<number>(new Date().getFullYear())
  const [registration, setRegistration] = useState("")
  const [color, setColor] = useState("")
  const [image, setImage] = useState(PRESET_IMAGES[0].url)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (initialData) {
      setMake(initialData.make)
      setModel(initialData.model)
      setYear(initialData.year)
      setRegistration(initialData.registration)
      setColor(initialData.color)
      setImage(initialData.image || PRESET_IMAGES[0].url)
    } else {
      setMake("")
      setModel("")
      setYear(new Date().getFullYear())
      setRegistration("")
      setColor("Alpine White")
      setImage(PRESET_IMAGES[0].url)
    }
    setErrors({})
  }, [initialData, isOpen])

  if (!isOpen) return null

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    const currentYear = new Date().getFullYear()

    if (!make.trim()) {
      newErrors.make = "Make is required"
    }
    if (!model.trim()) {
      newErrors.model = "Model is required"
    }
    if (!year || isNaN(year) || year < 1990 || year > currentYear + 1) {
      newErrors.year = `Valid year required (1990 – ${currentYear + 1})`
    }
    if (!registration.trim()) {
      newErrors.registration = "Registration number is required"
    } else if (registration.trim().length < 4) {
      newErrors.registration =
        "Enter a valid registration number (e.g., MH-12-AB-2026)"
    }
    if (!color.trim()) {
      newErrors.color = "Color is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    onSubmit({
      make: make.trim(),
      model: model.trim(),
      year: Number(year),
      registration: registration.trim().toUpperCase(),
      color: color.trim(),
      image: image.trim() || PRESET_IMAGES[0].url,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: "rgba(3, 8, 17, 0.78)",
        backdropFilter: "blur(8px)",
      }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl transition-all"
        style={{
          background: "#0d1526",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow:
            "0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 25px rgba(14, 165, 233, 0.1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-6 py-5 flex items-center justify-between"
          style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.06)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, rgba(14, 165, 233, 0.2), rgba(6, 182, 212, 0.15))",
                border: "1px solid rgba(14, 165, 233, 0.3)",
              }}
            >
              <IconCar size={20} style={{ color: "#0ea5e9" }} />
            </div>
            <div>
              <h3 className="font-display font-700 text-lg text-white">
                {isEditing ? "Edit Vehicle Details" : "Register New Vehicle"}
              </h3>
              <p className="text-xs font-body" style={{ color: "#64748b" }}>
                {isEditing
                  ? "Update specifications and plate registration"
                  : "Add vehicle to your fleet for inspection"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors hover:bg-white/5"
            style={{ color: "#94a3b8" }}
            aria-label="Close"
          >
            <IconX size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[75vh] overflow-y-auto"
        >
          {/* Make & Quick Suggestions */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-600 font-body text-slate-300">
                Vehicle Make *
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                {POPULAR_MAKES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMake(m)
                      setErrors((prev) => ({ ...prev, make: "" }))
                    }}
                    className="text-[10px] font-mono-data px-2 py-0.5 rounded transition-colors"
                    style={{
                      background:
                        make === m
                          ? "rgba(14, 165, 233, 0.2)"
                          : "rgba(255, 255, 255, 0.04)",
                      color: make === m ? "#38bdf8" : "#64748b",
                      border:
                        make === m
                          ? "1px solid rgba(14, 165, 233, 0.35)"
                          : "1px solid rgba(255, 255, 255, 0.05)",
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              placeholder="e.g. BMW, Toyota, Tata"
              value={make}
              onChange={(e) => {
                setMake(e.target.value)
                setErrors((prev) => ({ ...prev, make: "" }))
              }}
              className="w-full px-4 py-2.5 rounded-xl text-sm font-body outline-none transition-all"
              style={{
                background: "rgba(255, 255, 255, 0.04)",
                border: errors.make
                  ? "1px solid #ef4444"
                  : "1px solid rgba(255, 255, 255, 0.08)",
                color: "#f0f6ff",
              }}
            />
            {errors.make && (
              <p className="text-[11px] font-body text-red-400 mt-1">
                {errors.make}
              </p>
            )}
          </div>

          {/* Model & Year */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-600 font-body text-slate-300 mb-1.5">
                Model *
              </label>
              <input
                type="text"
                placeholder="e.g. 5 Series, Fortuner, Creta"
                value={model}
                onChange={(e) => {
                  setModel(e.target.value)
                  setErrors((prev) => ({ ...prev, model: "" }))
                }}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-body outline-none transition-all"
                style={{
                  background: "rgba(255, 255, 255, 0.04)",
                  border: errors.model
                    ? "1px solid #ef4444"
                    : "1px solid rgba(255, 255, 255, 0.08)",
                  color: "#f0f6ff",
                }}
              />
              {errors.model && (
                <p className="text-[11px] font-body text-red-400 mt-1">
                  {errors.model}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-600 font-body text-slate-300 mb-1.5">
                Manufacturing Year *
              </label>
              <input
                type="number"
                min="1990"
                max={new Date().getFullYear() + 1}
                value={year}
                onChange={(e) => {
                  setYear(Number(e.target.value))
                  setErrors((prev) => ({ ...prev, year: "" }))
                }}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-mono-data outline-none transition-all"
                style={{
                  background: "rgba(255, 255, 255, 0.04)",
                  border: errors.year
                    ? "1px solid #ef4444"
                    : "1px solid rgba(255, 255, 255, 0.08)",
                  color: "#f0f6ff",
                }}
              />
              {errors.year && (
                <p className="text-[11px] font-body text-red-400 mt-1">
                  {errors.year}
                </p>
              )}
            </div>
          </div>

          {/* Registration & Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-600 font-body text-slate-300 mb-1.5">
                Registration Number *
              </label>
              <input
                type="text"
                placeholder="e.g. MH-12-AB-2026"
                value={registration}
                onChange={(e) => {
                  setRegistration(e.target.value.toUpperCase())
                  setErrors((prev) => ({ ...prev, registration: "" }))
                }}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-mono-data tracking-wider uppercase outline-none transition-all"
                style={{
                  background: "rgba(255, 255, 255, 0.04)",
                  border: errors.registration
                    ? "1px solid #ef4444"
                    : "1px solid rgba(255, 255, 255, 0.08)",
                  color: "#f0f6ff",
                }}
              />
              {errors.registration && (
                <p className="text-[11px] font-body text-red-400 mt-1">
                  {errors.registration}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-600 font-body text-slate-300 mb-1.5">
                Color *
              </label>
              <input
                type="text"
                placeholder="e.g. Alpine White"
                value={color}
                onChange={(e) => {
                  setColor(e.target.value)
                  setErrors((prev) => ({ ...prev, color: "" }))
                }}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-body outline-none transition-all"
                style={{
                  background: "rgba(255, 255, 255, 0.04)",
                  border: errors.color
                    ? "1px solid #ef4444"
                    : "1px solid rgba(255, 255, 255, 0.08)",
                  color: "#f0f6ff",
                }}
              />
              {errors.color && (
                <p className="text-[11px] font-body text-red-400 mt-1">
                  {errors.color}
                </p>
              )}
            </div>
          </div>

          {/* Color quick selection chips */}
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
            <span className="text-[10px] font-mono-data text-slate-500 mr-1">
              Presets:
            </span>
            {POPULAR_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setColor(c)
                  setErrors((prev) => ({ ...prev, color: "" }))
                }}
                className="text-[10px] font-body px-2 py-0.5 rounded transition-all"
                style={{
                  background:
                    color === c
                      ? "rgba(14, 165, 233, 0.15)"
                      : "rgba(255, 255, 255, 0.03)",
                  color: color === c ? "#38bdf8" : "#94a3b8",
                  border:
                    color === c
                      ? "1px solid rgba(14, 165, 233, 0.3)"
                      : "1px solid rgba(255, 255, 255, 0.05)",
                }}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Preset Images Preview */}
          <div className="pt-2">
            <label className="block text-xs font-600 font-body text-slate-300 mb-2">
              Vehicle Photo
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {PRESET_IMAGES.map((preset) => {
                const isSelected = image === preset.url
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setImage(preset.url)}
                    className="relative rounded-xl overflow-hidden text-left transition-all group"
                    style={{
                      height: 72,
                      border: isSelected
                        ? "2px solid #0ea5e9"
                        : "1px solid rgba(255, 255, 255, 0.08)",
                      boxShadow: isSelected
                        ? "0 0 12px rgba(14, 165, 233, 0.35)"
                        : "none",
                    }}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <span className="absolute bottom-1 left-2 text-[9px] font-mono-data text-white">
                      {preset.label}
                    </span>
                    {isSelected && (
                      <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-sky-500 flex items-center justify-center">
                        <IconCheck size={10} className="text-white" />
                      </div>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Or paste custom image URL..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-4 py-2 rounded-xl text-xs font-mono-data outline-none"
                style={{
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.07)",
                  color: "#94a3b8",
                }}
              />
            </div>
          </div>

          {/* Actions */}
          <div
            className="flex items-center justify-end gap-3 pt-4"
            style={{ borderTop: "1px solid rgba(255, 255, 255, 0.05)" }}
          >
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-600 font-body text-slate-400 transition-all hover:bg-white/5"
              style={{ border: "1px solid rgba(255, 255, 255, 0.08)" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-xs font-600 font-display text-white transition-all hover:opacity-90 active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                boxShadow: "0 4px 16px rgba(14, 165, 233, 0.35)",
              }}
            >
              {isEditing ? "Save Changes" : "Register Vehicle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

interface DeleteDialogProps {
  isOpen: boolean
  vehicle: Vehicle | null
  onClose: () => void
  onConfirm: () => void
}

export function DeleteVehicleDialog({
  isOpen,
  vehicle,
  onClose,
  onConfirm,
}: DeleteDialogProps) {
  if (!isOpen || !vehicle) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(3, 8, 17, 0.8)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl transition-all"
        style={{
          background: "#0d1526",
          border: "1px solid rgba(239, 68, 68, 0.25)",
          boxShadow:
            "0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 25px rgba(239, 68, 68, 0.15)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.25)",
              }}
            >
              <IconAlertTriangle size={22} style={{ color: "#ef4444" }} />
            </div>
            <div>
              <h3 className="font-display font-700 text-lg text-white">
                Delete Vehicle
              </h3>
              <p className="text-xs font-body text-slate-400">
                Confirm vehicle removal
              </p>
            </div>
          </div>

          <div
            className="p-3.5 rounded-xl flex items-center gap-3 mb-4"
            style={{
              background: "rgba(255, 255, 255, 0.03)",
              border: "1px solid rgba(255, 255, 255, 0.06)",
            }}
          >
            <img
              src={vehicle.image}
              alt={vehicle.model}
              className="w-14 h-10 object-cover rounded-lg flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display font-600 text-sm text-white truncate">
                {vehicle.make} {vehicle.model} ({vehicle.year})
              </p>
              <p className="font-mono-data text-xs text-sky-400 mt-0.5">
                {vehicle.registration}
              </p>
            </div>
          </div>

          <p className="text-xs font-body text-slate-400 leading-relaxed mb-6">
            Are you sure you want to delete this vehicle from your account? This
            action cannot be undone.
          </p>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-600 font-body text-slate-400 transition-all hover:bg-white/5"
              style={{ border: "1px solid rgba(255, 255, 255, 0.08)" }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm()
                onClose()
              }}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-600 font-display text-white transition-all hover:bg-red-600"
              style={{
                background: "#ef4444",
                boxShadow: "0 4px 16px rgba(239, 68, 68, 0.35)",
              }}
            >
              <IconTrash size={13} />
              Delete Vehicle
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect, useRef } from "react"
import type { Screen, Vehicle, VehicleFormData, Inspection, Damage } from "../types"
import { vehicles as fallbackVehicles } from "../data"
import {
  IconCar,
  IconUpload,
  IconCamera,
  IconCheck,
  IconChevronRight,
  IconChevronLeft,
  IconZap,
  IconFileText,
  IconCpu,
  IconScanLine,
  IconX,
  IconAlertCircle,
  IconTrash,
  IconRotate,
} from "../components/Icons"
import { VehicleModal } from "../components/VehicleModal"

export interface UploadedImageItem {
  file: File
  previewUrl: string
}

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"]
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"]
const MAX_FILE_SIZE = 15 * 1024 * 1024 // 15 MB

function validateImageFile(file: File): { valid: boolean; error?: string } {
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
  const isMimeValid = ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())
  const isExtValid = ALLOWED_EXTENSIONS.includes(ext)

  if (!isMimeValid && !isExtValid) {
    return {
      valid: false,
      error: `"${file.name}" has an unsupported format. Please upload JPG, PNG, or WebP images only.`,
    }
  }

  if (file.size > MAX_FILE_SIZE) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1)
    return {
      valid: false,
      error: `"${file.name}" (${sizeInMB} MB) exceeds the maximum allowed file size of 15 MB.`,
    }
  }

  return { valid: true }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

interface NewInspectionProps {
  step: number
  setStep: (s: number) => void
  setScreen: (s: Screen) => void
  setSelectedInspection: (id: string) => void
  vehicles?: Vehicle[]
  selectedVehicleId?: string | null
  setSelectedVehicleId?: (id: string) => void
  onAddVehicle?: (data: VehicleFormData) => Vehicle
  onAddInspection?: (inspection: Inspection) => void
}

const steps = [
  { n: 1, label: "Select Vehicle", icon: IconCar },
  { n: 2, label: "Upload Images", icon: IconCamera },
  { n: 3, label: "AI Analysis", icon: IconCpu },
  { n: 4, label: "Review Results", icon: IconScanLine },
  { n: 5, label: "Generate Report", icon: IconFileText },
]

const imageSlots = [
  { label: "Front View", desc: "Head-on front of vehicle", icon: "🚗" },
  { label: "Rear View", desc: "Back of vehicle", icon: "🔙" },
  { label: "Left Side", desc: "Driver side profile", icon: "◀" },
  { label: "Right Side", desc: "Passenger side profile", icon: "▶" },
  { label: "Close-up Damage", desc: "Zoomed damage area", icon: "🔍" },
]

const processingStages = [
  {
    label: "Image Preprocessing",
    desc: "Normalizing resolution and color balance",
    duration: 1000,
  },
  {
    label: "Detecting Damaged Parts",
    desc: "Simulating YOLO v8 detection (demo mode)",
    duration: 1800,
  },
  {
    label: "Identifying Damage Type",
    desc: "Classifying dents, scratches, cracks",
    duration: 1500,
  },
  {
    label: "Calculating Severity",
    desc: "Assessing depth and extent of damage",
    duration: 1200,
  },
  {
    label: "Estimating Repair Cost",
    desc: "Querying regional repair cost database",
    duration: 1000,
  },
  {
    label: "Generating Recommendations",
    desc: "Compiling actionable repair plan",
    duration: 800,
  },
]

function Step1({
  vehiclesList,
  selectedVehicleId,
  setSelectedVehicleId,
  onOpenAddModal,
}: {
  vehiclesList: Vehicle[]
  selectedVehicleId: string | null
  setSelectedVehicleId: (id: string) => void
  onOpenAddModal: () => void
}) {
  return (
    <div>
      <h3 className="font-display font-700 text-xl text-white mb-1">
        Select Vehicle
      </h3>
      <p className="text-sm font-body mb-6" style={{ color: "#64748b" }}>
        Choose the vehicle you want to inspect
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {vehiclesList.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setSelectedVehicleId(v.id)}
            className="rounded-2xl overflow-hidden text-left transition-all group"
            style={{
              background: "#0d1526",
              border:
                selectedVehicleId === v.id
                  ? "1.5px solid #0ea5e9"
                  : "1px solid rgba(255,255,255,0.07)",
              boxShadow:
                selectedVehicleId === v.id
                  ? "0 0 20px rgba(14,165,233,0.2)"
                  : "none",
            }}
          >
            <div
              className="relative overflow-hidden"
              style={{ height: 150, background: "#080f1e" }}
            >
              <img
                src={`${v.image}&w=400&h=200`}
                alt={v.model}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(6,11,20,0.7) 0%, transparent 50%)",
                }}
              />
              {selectedVehicleId === v.id && (
                <div
                  className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ background: "#0ea5e9" }}
                >
                  <IconCheck size={13} className="text-white" />
                </div>
              )}
              <div
                className="absolute bottom-2 left-3 text-[9.5px] font-mono-data px-2 py-0.5 rounded"
                style={{ background: "rgba(6,11,20,0.8)", color: "#4b5d7a" }}
              >
                {v.registration}
              </div>
            </div>
            <div className="p-4">
              <div className="font-display font-700 text-sm text-white">
                {v.make} {v.model}
              </div>
              <div
                className="text-xs font-body mt-0.5"
                style={{ color: "#64748b" }}
              >
                {v.year} • {v.color}
              </div>
              <div className="flex items-center justify-between mt-3">
                <span
                  className="text-[10.5px] font-mono-data"
                  style={{ color: "#4b5d7a" }}
                >
                  {v.inspections.length} inspections
                </span>
                <div className="flex items-center gap-1">
                  <div
                    className="text-[10px] font-mono-data font-600"
                    style={{
                      color:
                        v.healthScore >= 80
                          ? "#22c55e"
                          : v.healthScore >= 60
                            ? "#f97316"
                            : "#ef4444",
                    }}
                  >
                    {v.healthScore}/100
                  </div>
                </div>
              </div>
            </div>
          </button>
        ))}

        {/* Add new vehicle */}
        <button
          type="button"
          onClick={onOpenAddModal}
          className="rounded-2xl flex flex-col items-center justify-center gap-3 transition-all min-h-[230px] hover:border-sky-500/40"
          style={{
            background: "rgba(14,165,233,0.04)",
            border: "2px dashed rgba(14,165,233,0.2)",
          }}
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{
              background: "rgba(14,165,233,0.1)",
              border: "1px solid rgba(14,165,233,0.2)",
            }}
          >
            <IconCar size={22} style={{ color: "#0ea5e9" }} />
          </div>
          <div className="text-center">
            <div
              className="text-sm font-600 font-display"
              style={{ color: "#38bdf8" }}
            >
              + Add New Vehicle
            </div>
            <div
              className="text-xs font-body mt-1"
              style={{ color: "#4b5d7a" }}
            >
              Register a new vehicle
            </div>
          </div>
        </button>
      </div>
    </div>
  )
}

function Step2({
  uploadedImages,
  setUploadedImages,
}: {
  uploadedImages: Record<number, UploadedImageItem>
  setUploadedImages: React.Dispatch<
    React.SetStateAction<Record<number, UploadedImageItem>>
  >
}) {
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null)
  const [isCentralDragOver, setIsCentralDragOver] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  const centralInputRef = useRef<HTMLInputElement>(null)
  const slotInputRefs = useRef<(HTMLInputElement | null)[]>([])

  const uploadedCount = Object.keys(uploadedImages).length

  const handleSingleSlotFile = (slotIndex: number, file: File) => {
    const result = validateImageFile(file)
    if (!result.valid) {
      setValidationError(result.error ?? "Invalid image file.")
      return false
    }

    setValidationError(null)
    const newPreviewUrl = URL.createObjectURL(file)

    setUploadedImages((prev) => {
      const existing = prev[slotIndex]
      if (existing?.previewUrl) {
        URL.revokeObjectURL(existing.previewUrl)
      }
      return {
        ...prev,
        [slotIndex]: { file, previewUrl: newPreviewUrl },
      }
    })
    return true
  }

  const handleRemoveSlot = (slotIndex: number) => {
    setUploadedImages((prev) => {
      const existing = prev[slotIndex]
      if (existing?.previewUrl) {
        URL.revokeObjectURL(existing.previewUrl)
      }
      const next = { ...prev }
      delete next[slotIndex]
      return next
    })
  }

  const handleBatchFiles = (files: File[]) => {
    if (files.length === 0) return

    const errors: string[] = []
    const validFiles: File[] = []

    files.forEach((file) => {
      const result = validateImageFile(file)
      if (result.valid) {
        validFiles.push(file)
      } else if (result.error) {
        errors.push(result.error)
      }
    })

    if (errors.length > 0) {
      setValidationError(errors[0])
    } else {
      setValidationError(null)
    }

    if (validFiles.length === 0) return

    setUploadedImages((prev) => {
      const next = { ...prev }
      let fileIdx = 0

      // Assign to the first available empty slots
      for (
        let slot = 0;
        slot < imageSlots.length && fileIdx < validFiles.length;
        slot++
      ) {
        if (!next[slot]) {
          const file = validFiles[fileIdx]
          const previewUrl = URL.createObjectURL(file)
          next[slot] = { file, previewUrl }
          fileIdx++
        }
      }

      if (fileIdx < validFiles.length) {
        if (fileIdx === 0) {
          setValidationError(
            "All 5 angle slots are already filled. Use Replace on a specific card to change an angle.",
          )
        } else {
          setValidationError(
            `Added ${fileIdx} image(s). Remaining ${validFiles.length - fileIdx} image(s) skipped because all slots are full.`,
          )
        }
      }

      return next
    })
  }

  return (
    <div>
      <h3 className="font-display font-700 text-xl text-white mb-1">
        Upload Vehicle Images
      </h3>
      <p className="text-sm font-body mb-6" style={{ color: "#64748b" }}>
        Upload photos from multiple angles for accurate AI analysis
      </p>

      {/* Central upload zone */}
      <input
        ref={centralInputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleBatchFiles(Array.from(e.target.files))
            e.target.value = ""
          }
        }}
      />
      <div
        className={`upload-zone rounded-2xl p-8 mb-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
          isCentralDragOver ? "dragover" : ""
        }`}
        style={{
          background: isCentralDragOver
            ? "rgba(14,165,233,0.08)"
            : "rgba(13,21,38,0.7)",
          border: isCentralDragOver
            ? "2px dashed #0ea5e9"
            : "2px dashed rgba(14,165,233,0.25)",
        }}
        onClick={() => centralInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setIsCentralDragOver(true)
        }}
        onDragLeave={() => setIsCentralDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsCentralDragOver(false)
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleBatchFiles(Array.from(e.dataTransfer.files))
          }
        }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-transform hover:scale-105"
          style={{
            background: "rgba(14,165,233,0.1)",
            border: "1px solid rgba(14,165,233,0.25)",
          }}
        >
          <IconUpload size={28} style={{ color: "#0ea5e9" }} />
        </div>
        <p className="font-display font-600 text-base text-white mb-1">
          Drag & Drop Images Here
        </p>
        <p className="text-sm font-body mb-4" style={{ color: "#64748b" }}>
          or click to browse • JPG, PNG, WebP up to 15MB each
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              centralInputRef.current?.click()
            }}
            className="px-6 py-2.5 rounded-xl text-sm font-600 font-display text-white transition-all hover:opacity-95"
            style={{
              background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
              boxShadow: "0 4px 14px rgba(14,165,233,0.3)",
            }}
          >
            Browse Files
          </button>
          <span
            className="text-xs font-mono-data px-3 py-1.5 rounded-lg"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: uploadedCount > 0 ? "#38bdf8" : "#64748b",
            }}
          >
            {uploadedCount} / 5 slots filled
          </span>
        </div>
      </div>

      {/* Validation Error Banner */}
      {validationError && (
        <div
          className="mb-5 p-3.5 rounded-xl flex items-start justify-between gap-3 text-sm animate-fadeIn"
          style={{
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.3)",
            color: "#fca5a5",
          }}
        >
          <div className="flex items-start gap-2.5">
            <IconAlertCircle
              size={18}
              className="text-red-400 flex-shrink-0 mt-0.5"
            />
            <span className="font-body text-xs leading-relaxed">
              {validationError}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            className="text-red-400 hover:text-red-300 p-0.5 rounded transition-colors"
            aria-label="Dismiss error"
          >
            <IconX size={15} />
          </button>
        </div>
      )}

      {/* Image angle cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {imageSlots.map((slot, i) => {
          const uploadedItem = uploadedImages[i]
          const isSlotDragOver = dragOverSlot === i

          return (
            <div
              key={i}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOverSlot(i)
              }}
              onDragLeave={() => setDragOverSlot(null)}
              onDrop={(e) => {
                e.preventDefault()
                setDragOverSlot(null)
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  handleSingleSlotFile(i, e.dataTransfer.files[0])
                }
              }}
              className={`rounded-xl p-4 text-left transition-all relative flex flex-col justify-between ${
                isSlotDragOver ? "dragover upload-zone" : ""
              }`}
              style={{
                background: uploadedItem
                  ? "rgba(34,197,94,0.05)"
                  : "rgba(255,255,255,0.03)",
                border: isSlotDragOver
                  ? "1.5px dashed #0ea5e9"
                  : uploadedItem
                    ? "1.5px solid rgba(34,197,94,0.3)"
                    : "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <input
                ref={(el) => {
                  slotInputRefs.current[i] = el
                }}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleSingleSlotFile(i, e.target.files[0])
                    e.target.value = ""
                  }
                }}
              />

              {uploadedItem ? (
                <>
                  <div>
                    {/* Image preview */}
                    <div
                      className="relative rounded-lg overflow-hidden mb-3 group"
                      style={{ height: 95, background: "#080f1e" }}
                    >
                      <img
                        src={uploadedItem.previewUrl}
                        alt={slot.label}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow-md"
                        style={{ background: "#22c55e" }}
                        title="Uploaded successfully"
                      >
                        <IconCheck size={11} className="text-white" />
                      </div>
                      <div
                        className="absolute bottom-1.5 left-1.5 text-[9px] font-mono-data px-1.5 py-0.5 rounded backdrop-blur-sm"
                        style={{
                          background: "rgba(6,11,20,0.85)",
                          color: "#94a3b8",
                        }}
                      >
                        {formatFileSize(uploadedItem.file.size)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-[11.5px] font-600 font-display text-white">
                        {slot.label}
                      </div>
                      <span
                        className="text-[9px] font-mono-data uppercase px-1.5 py-0.5 rounded"
                        style={{
                          background: "rgba(14,165,233,0.12)",
                          color: "#38bdf8",
                        }}
                      >
                        {uploadedItem.file.name
                          .slice(uploadedItem.file.name.lastIndexOf(".") + 1)
                          .toUpperCase()}
                      </span>
                    </div>

                    <div
                      className="text-[10px] font-body mt-0.5 truncate"
                      style={{ color: "#64748b" }}
                      title={uploadedItem.file.name}
                    >
                      {uploadedItem.file.name}
                    </div>

                    <div
                      className="mt-1.5 text-[9.5px] font-mono-data flex items-center gap-1"
                      style={{ color: "#22c55e" }}
                    >
                      <IconCheck size={9} /> Ready
                    </div>
                  </div>

                  {/* Actions: Replace / Remove */}
                  <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => slotInputRefs.current[i]?.click()}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[10.5px] font-500 font-body transition-colors hover:bg-white/10"
                      style={{
                        background: "rgba(255,255,255,0.06)",
                        color: "#94a3b8",
                      }}
                      title="Replace image"
                    >
                      <IconRotate size={11} /> Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(i)}
                      className="flex items-center justify-center p-1.5 rounded-lg text-[10.5px] font-body transition-colors hover:bg-red-500/15 text-slate-400 hover:text-red-400"
                      style={{
                        background: "rgba(255,255,255,0.06)",
                      }}
                      title={`Remove ${slot.label}`}
                      aria-label={`Remove ${slot.label}`}
                    >
                      <IconTrash size={12} />
                    </button>
                  </div>
                </>
              ) : (
                <div
                  onClick={() => slotInputRefs.current[i]?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      slotInputRefs.current[i]?.click()
                    }
                  }}
                  className="cursor-pointer flex flex-col h-full justify-between group"
                >
                  <div>
                    <div
                      className="flex flex-col items-center justify-center rounded-lg mb-3 transition-colors group-hover:border-sky-500/40"
                      style={{
                        height: 95,
                        background: "rgba(255,255,255,0.02)",
                        border: "1px dashed rgba(255,255,255,0.12)",
                      }}
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center mb-1"
                        style={{ background: "rgba(255,255,255,0.04)" }}
                      >
                        <IconCamera size={16} style={{ color: "#64748b" }} />
                      </div>
                      <span className="text-[10px] font-500 font-body text-sky-400">
                        + Add Photo
                      </span>
                    </div>

                    <div className="text-[11.5px] font-600 font-display text-white">
                      {slot.label}
                    </div>
                    <div
                      className="text-[10px] font-body mt-0.5"
                      style={{ color: "#64748b" }}
                    >
                      {slot.desc}
                    </div>
                  </div>

                  <div
                    className="mt-3 pt-2 text-[9px] font-mono-data text-center rounded py-1"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      color: "#475569",
                    }}
                  >
                    Click or drop
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <p
        className="mt-4 text-xs font-body text-center"
        style={{ color: "#64748b" }}
      >
        Tip: Upload at least 1 image to proceed. Higher angle coverage provides more accurate AI detection.
      </p>
    </div>
  )
}

function Step3AI({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState<number[]>(
    new Array(processingStages.length).fill(0),
  )
  const [currentStage, setCurrentStage] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    let stageIndex = 0
    const runStage = () => {
      if (stageIndex >= processingStages.length) {
        setDone(true)
        return
      }
      const duration = processingStages[stageIndex].duration
      const startTime = Date.now()
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime
        const p = Math.min(100, (elapsed / duration) * 100)
        setProgress((prev) => {
          const next = [...prev]
          next[stageIndex] = p
          return next
        })
        if (p >= 100) {
          clearInterval(interval)
          stageIndex++
          setCurrentStage(stageIndex)
          setTimeout(runStage, 200)
        }
      }, 30)
    }
    runStage()
  }, [])

  const overallProgress =
    progress.reduce((s, p) => s + p, 0) / processingStages.length

  return (
    <div>
      <h3 className="font-display font-700 text-xl text-white mb-1">
        AI Analysis in Progress
      </h3>
      <p className="text-sm font-body mb-6" style={{ color: "#64748b" }}>
        Neural networks are analyzing your vehicle images
      </p>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        {/* Vehicle scan visualization */}
        <div
          className="rounded-2xl overflow-hidden relative"
          style={{
            background: "#080f1e",
            border: "1px solid rgba(14,165,233,0.15)",
            minHeight: 320,
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1662541547523-118842914aa7?w=700&h=450&fit=crop&auto=format"
            alt="AI scanning vehicle"
            className="w-full h-full object-cover opacity-60"
            style={{ position: "absolute", inset: 0 }}
          />

          {/* Scan lines */}
          {!done && (
            <>
              <div
                className="absolute inset-x-0 pointer-events-none animate-scan"
                style={{
                  height: "30%",
                  background:
                    "linear-gradient(to bottom, transparent, rgba(14,165,233,0.25), transparent)",
                }}
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, rgba(14,165,233,0.03) 0px, rgba(14,165,233,0.03) 1px, transparent 1px, transparent 4px)",
                }}
              />
            </>
          )}

          {done && (
            <>
              {/* Bounding boxes */}
              {[
                {
                  left: "5%",
                  top: "52%",
                  w: "22%",
                  h: "30%",
                  label: "Dent",
                  conf: "94%",
                  color: "#f97316",
                },
                {
                  left: "6%",
                  top: "38%",
                  w: "14%",
                  h: "22%",
                  label: "Broken",
                  conf: "96%",
                  color: "#ef4444",
                },
                {
                  left: "28%",
                  top: "30%",
                  w: "30%",
                  h: "24%",
                  label: "Dent",
                  conf: "88%",
                  color: "#f97316",
                },
              ].map((box, i) => (
                <div
                  key={i}
                  className={`damage-bbox ${
                    box.color === "#ef4444" ? "severe" : "moderate"
                  }`}
                  style={{
                    left: box.left,
                    top: box.top,
                    width: box.w,
                    height: box.h,
                  }}
                >
                  <div
                    className="bbox-label"
                    style={{ background: box.color, color: "#fff" }}
                  >
                    {box.label} {box.conf}
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Corner brackets */}
          {[
            { top: 16, left: 16, bt: true, bl: true },
            { top: 16, right: 16, bt: true, br: true },
            { bottom: 16, left: 16, bb: true, bl: true },
            { bottom: 16, right: 16, bb: true, br: true },
          ].map((pos, i) => (
            <div
              key={i}
              className="absolute w-8 h-8"
              style={{
                top: pos.top,
                left: (pos as any).left,
                right: (pos as any).right,
                bottom: pos.bottom,
                borderColor: "#0ea5e9",
                borderTopWidth: pos.bt ? 2 : 0,
                borderLeftWidth: pos.bl ? 2 : 0,
                borderBottomWidth: pos.bb ? 2 : 0,
                borderRightWidth: pos.br ? 2 : 0,
              }}
            />
          ))}

          {/* Status overlay */}
          <div
            className="absolute bottom-0 left-0 right-0 px-5 py-4"
            style={{
              background:
                "linear-gradient(to top, rgba(6,11,20,0.95), transparent)",
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span
                className="text-xs font-mono-data"
                style={{ color: "#0ea5e9" }}
              >
                {done ? "ANALYSIS COMPLETE" : "AI SCANNING..."}
              </span>
              <span
                className="font-display font-700 text-sm"
                style={{ color: done ? "#22c55e" : "#0ea5e9" }}
              >
                {Math.round(overallProgress)}%
              </span>
            </div>
            <div
              className="rounded-full overflow-hidden"
              style={{ height: 3, background: "rgba(255,255,255,0.08)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${overallProgress}%`,
                  background: done
                    ? "#22c55e"
                    : "linear-gradient(90deg, #0ea5e9, #06b6d4)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Processing stages */}
        <div className="space-y-3">
          {processingStages.map((stage, i) => {
            const p = progress[i]
            const isActive = i === currentStage && !done
            const isComplete = p >= 100

            return (
              <div
                key={i}
                className="rounded-xl p-4 transition-all"
                style={{
                  background: isComplete
                    ? "rgba(34,197,94,0.06)"
                    : isActive
                      ? "rgba(14,165,233,0.08)"
                      : "rgba(255,255,255,0.02)",
                  border: isComplete
                    ? "1px solid rgba(34,197,94,0.2)"
                    : isActive
                      ? "1px solid rgba(14,165,233,0.2)"
                      : "1px solid rgba(255,255,255,0.04)",
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        background: isComplete
                          ? "#22c55e"
                          : isActive
                            ? "#0ea5e9"
                            : "rgba(255,255,255,0.07)",
                      }}
                    >
                      {isComplete ? (
                        <IconCheck size={10} className="text-white" />
                      ) : (
                        <span className="text-[8px] font-mono-data text-white">
                          {i + 1}
                        </span>
                      )}
                    </div>
                    <span
                      className="text-xs font-600 font-display"
                      style={{
                        color: isComplete
                          ? "#22c55e"
                          : isActive
                            ? "#38bdf8"
                            : "#4b5d7a",
                      }}
                    >
                      {stage.label}
                    </span>
                  </div>
                  <span
                    className="text-[10px] font-mono-data"
                    style={{
                      color: isComplete
                        ? "#22c55e"
                        : isActive
                          ? "#0ea5e9"
                          : "#2d3d55",
                    }}
                  >
                    {isComplete
                      ? "Completed"
                      : isActive
                        ? `${Math.round(p)}%`
                        : "Waiting"}
                  </span>
                </div>
                <p
                  className="text-[10.5px] font-body ml-7 mb-2"
                  style={{ color: "#4b5d7a" }}
                >
                  {stage.desc}
                </p>
                <div
                  className="ml-7 rounded-full overflow-hidden"
                  style={{ height: 2, background: "rgba(255,255,255,0.05)" }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-100"
                    style={{
                      width: `${p}%`,
                      background: isComplete ? "#22c55e" : "#0ea5e9",
                    }}
                  />
                </div>
              </div>
            )
          })}

          {done && (
            <div
              className="rounded-xl p-4 text-center animate-fade-in-up"
              style={{
                background: "rgba(34,197,94,0.08)",
                border: "1px solid rgba(34,197,94,0.25)",
              }}
            >
              <p
                className="font-display font-700 text-sm"
                style={{ color: "#22c55e" }}
              >
                ✓ Analysis Complete — 4 Damages Detected
              </p>
              <p
                className="text-xs font-body mt-1"
                style={{ color: "#64748b" }}
              >
                Ready to review results
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Step4Review({
  inspection,
  vehicle,
  onViewResults,
  onGoToReport,
}: {
  inspection: Inspection
  vehicle: Vehicle
  onViewResults: () => void
  onGoToReport: () => void
}) {
  return (
    <div>
      <h3 className="font-display font-700 text-xl text-white mb-1">
        Review AI Results
      </h3>
      <p className="text-sm font-body mb-4" style={{ color: "#64748b" }}>
        Damage detection summary for {vehicle.make} {vehicle.model} ({vehicle.registration})
      </p>

      {/* Demo estimation disclaimer banner */}
      <div
        className="rounded-xl p-3.5 mb-5 flex items-start sm:items-center gap-3"
        style={{
          background: "rgba(14,165,233,0.08)",
          border: "1px solid rgba(14,165,233,0.22)",
        }}
      >
        <span
          className="text-[9.5px] font-mono-data font-700 px-2 py-0.5 rounded flex-shrink-0"
          style={{ background: "#0ea5e9", color: "#fff" }}
        >
          DEMO ESTIMATE
        </span>
        <p className="text-xs font-body leading-relaxed" style={{ color: "#94a3b8" }}>
          These damage detections, bounding boxes, and repair cost estimates are demo simulations for UI preview. Live neural network inference will connect in Phase 3.
        </p>
      </div>

      <div
        className="rounded-2xl p-5 mb-4"
        style={{
          background: "rgba(14,165,233,0.07)",
          border: "1px solid rgba(14,165,233,0.2)",
        }}
      >
        <div className="flex flex-wrap items-center gap-6">
          {[
            { label: "Total Damages", value: `${inspection.damages.length}`, color: "#38bdf8" },
            {
              label: "Severe",
              value: `${inspection.damages.filter((d) => d.severity === "severe").length}`,
              color: "#ef4444",
            },
            {
              label: "Moderate",
              value: `${inspection.damages.filter((d) => d.severity === "moderate").length}`,
              color: "#f97316",
            },
            {
              label: "Minor",
              value: `${inspection.damages.filter((d) => d.severity === "minor").length}`,
              color: "#22c55e",
            },
            {
              label: "Est. Cost Range",
              value: `₹${(inspection.totalCostMin / 1000).toFixed(0)}K–₹${(inspection.totalCostMax / 1000).toFixed(0)}K`,
              color: "#a78bfa",
            },
          ].map((item) => (
            <div key={item.label}>
              <div
                className="text-[10px] font-mono-data mb-1"
                style={{ color: "#4b5d7a" }}
              >
                {item.label}
              </div>
              <div
                className="font-display font-800 text-xl"
                style={{ color: item.color }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {inspection.damages.map((d, i) => (
          <div
            key={d.id || i}
            className="flex items-center gap-4 p-4 rounded-xl"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <span className={`severity-badge ${d.severity}`}>{d.severity}</span>
            <div className="flex-1">
              <span className="font-display font-600 text-sm text-white">
                {d.part}
              </span>
              <span
                className="text-xs font-body ml-2"
                style={{ color: "#64748b" }}
              >
                {d.type}
              </span>
            </div>
            <div
              className="text-xs font-mono-data"
              style={{ color: "#4b5d7a" }}
            >
              {d.confidence}% conf.
            </div>
            <div
              className="text-sm font-600 font-display"
              style={{ color: "#38bdf8" }}
            >
              ₹{(d.costMin / 1000).toFixed(0)}K–₹{(d.costMax / 1000).toFixed(0)}K
            </div>
            <div className="text-xs font-body" style={{ color: "#64748b" }}>
              {d.recommendation}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onViewResults}
          className="flex-1 py-3.5 rounded-xl font-display font-700 text-base text-white transition-all hover:opacity-90 text-center"
          style={{
            background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
            boxShadow: "0 8px 24px rgba(14,165,233,0.3)",
          }}
        >
          View Full Inspection Results →
        </button>
        <button
          onClick={onGoToReport}
          className="py-3.5 px-6 rounded-xl font-display font-600 text-sm transition-all hover:bg-white/10"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#94a3b8",
          }}
        >
          Generate Report Preview
        </button>
      </div>
    </div>
  )
}

function Step5Report({
  inspection,
  vehicle,
  onViewAnalysis,
  onNewInspection,
  onViewReports,
}: {
  inspection: Inspection
  vehicle: Vehicle
  onViewAnalysis: () => void
  onNewInspection: () => void
  onViewReports: () => void
}) {
  return (
    <div>
      <h3 className="font-display font-700 text-xl text-white mb-1">
        Generated Inspection Report
      </h3>
      <p className="text-sm font-body mb-6" style={{ color: "#64748b" }}>
        Inspection record generated and saved for {vehicle.make} {vehicle.model}
      </p>

      <div
        className="rounded-2xl p-8 text-center mb-6"
        style={{
          background: "rgba(34,197,94,0.06)",
          border: "1px solid rgba(34,197,94,0.2)",
        }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{
            background: "rgba(34,197,94,0.12)",
            border: "1px solid rgba(34,197,94,0.25)",
          }}
        >
          <IconFileText size={28} style={{ color: "#22c55e" }} />
        </div>
        <div className="font-display font-800 text-lg text-white mb-1">
          Inspection #{inspection.id.toUpperCase()}
        </div>
        <div className="font-body text-sm mb-3" style={{ color: "#64748b" }}>
          {vehicle.make} {vehicle.model} • {vehicle.registration} • {inspection.date}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {[
            `${inspection.damages.length} Damages Detected`,
            `₹${(inspection.totalCostMin / 1000).toFixed(0)}K–₹${(inspection.totalCostMax / 1000).toFixed(0)}K Estimate`,
            "Demo AI Estimate",
            "Saved to History",
          ].map((tag) => (
            <span
              key={tag}
              className="text-[10.5px] font-mono-data px-3 py-1 rounded-full"
              style={{
                background: "rgba(34,197,94,0.1)",
                color: "#22c55e",
                border: "1px solid rgba(34,197,94,0.2)",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <button
          onClick={onViewAnalysis}
          className="flex items-center justify-center gap-2 py-3 rounded-xl font-600 font-body text-sm text-white transition-all hover:opacity-90"
          style={{ background: "linear-gradient(135deg, #0ea5e9, #06b6d4)" }}
        >
          <IconScanLine size={15} /> View Full Analysis
        </button>
        <button
          onClick={onViewReports}
          className="flex items-center justify-center gap-2 py-3 rounded-xl font-600 font-body text-sm transition-all hover:bg-white/10"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
            color: "#94a3b8",
          }}
        >
          <IconFileText size={15} /> View in Reports
        </button>
        <button
          onClick={onNewInspection}
          className="flex items-center justify-center gap-2 py-3 rounded-xl font-600 font-body text-sm transition-all hover:bg-white/10"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
            color: "#94a3b8",
          }}
        >
          <IconCar size={15} /> Start Another Inspection
        </button>
      </div>
    </div>
  )
}

export default function NewInspection({
  step,
  setStep,
  setScreen,
  setSelectedInspection,
  vehicles,
  selectedVehicleId: propSelectedVehicleId,
  setSelectedVehicleId: propSetSelectedVehicleId,
  onAddVehicle,
  onAddInspection,
}: NewInspectionProps) {
  const [localSelectedVehicleId, setLocalSelectedVehicleId] =
    useState<string>("v1")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [uploadedImages, setUploadedImages] = useState<
    Record<number, UploadedImageItem>
  >({})
  const [createdInspection, setCreatedInspection] = useState<Inspection | null>(
    null,
  )

  const uploadedImagesRef = useRef(uploadedImages)
  useEffect(() => {
    uploadedImagesRef.current = uploadedImages
  }, [uploadedImages])

  useEffect(() => {
    return () => {
      Object.values(uploadedImagesRef.current).forEach((item) => {
        if (item?.previewUrl) {
          URL.revokeObjectURL(item.previewUrl)
        }
      })
    }
  }, [])

  const allVehicles =
    vehicles && vehicles.length > 0 ? vehicles : fallbackVehicles
  const activeVehicleId = propSelectedVehicleId ?? localSelectedVehicleId

  const handleSelectVehicle = (id: string) => {
    setLocalSelectedVehicleId(id)
    propSetSelectedVehicleId?.(id)
  }

  const handleCreated = (data: VehicleFormData) => {
    if (onAddVehicle) {
      const created = onAddVehicle(data)
      handleSelectVehicle(created.id)
    }
  }

  // Generates and persists inspection linked to selected vehicle
  const handleGenerateInspection = (): Inspection => {
    if (createdInspection) return createdInspection

    const targetVehicle =
      allVehicles.find((v) => v.id === activeVehicleId) ?? allVehicles[0]
    const now = new Date()
    const dateStr = now.toISOString().split("T")[0]
    const inspId = `insp_${Date.now()}`

    const newDamages: Damage[] = [
      {
        id: `d_${Date.now()}_1`,
        part: "Front Bumper",
        type: "Dent",
        severity: "moderate",
        confidence: 94,
        costMin: 5000,
        costMax: 8000,
        recommendation: "Repair Recommended",
        bbox: { x: 5, y: 52, w: 22, h: 30 },
        imageIndex: 0,
      },
      {
        id: `d_${Date.now()}_2`,
        part: "Left Headlight",
        type: "Broken",
        severity: "severe",
        confidence: 96,
        costMin: 6000,
        costMax: 9000,
        recommendation: "Replacement Recommended",
        bbox: { x: 6, y: 38, w: 14, h: 22 },
        imageIndex: 0,
      },
      {
        id: `d_${Date.now()}_3`,
        part: "Left Door",
        type: "Scratch",
        severity: "minor",
        confidence: 91,
        costMin: 2000,
        costMax: 4000,
        recommendation: "Repainting Recommended",
        bbox: { x: 38, y: 40, w: 18, h: 35 },
        imageIndex: 2,
      },
      {
        id: `d_${Date.now()}_4`,
        part: "Bonnet",
        type: "Dent",
        severity: "moderate",
        confidence: 88,
        costMin: 4000,
        costMax: 5000,
        recommendation: "Professional Inspection Recommended",
        bbox: { x: 28, y: 30, w: 30, h: 25 },
        imageIndex: 0,
      },
    ]

    const newInsp: Inspection = {
      id: inspId,
      vehicleId: targetVehicle.id,
      date: dateStr,
      status: "completed",
      overallScore: 78,
      totalCostMin: 17000,
      totalCostMax: 26000,
      damages: newDamages,
      images: [
        {
          label: "Front View",
          url:
            uploadedImages[0]?.previewUrl ||
            targetVehicle.image ||
            "https://images.unsplash.com/photo-1662541547523-118842914aa7?w=800&h=550&fit=crop&auto=format",
          damages: [newDamages[0].id, newDamages[1].id, newDamages[3].id],
        },
        {
          label: "Rear View",
          url:
            uploadedImages[1]?.previewUrl ||
            "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&h=550&fit=crop&auto=format",
          damages: [],
        },
        {
          label: "Left Side",
          url:
            uploadedImages[2]?.previewUrl ||
            "https://images.unsplash.com/photo-1788639477143-61eaa06c630f?w=800&h=550&fit=crop&auto=format",
          damages: [newDamages[2].id],
        },
        {
          label: "Right Side",
          url:
            uploadedImages[3]?.previewUrl ||
            "https://images.unsplash.com/photo-1760713164476-7eb5063b3d07?w=800&h=550&fit=crop&auto=format",
          damages: [],
        },
        {
          label: "Close-up Damage",
          url:
            uploadedImages[4]?.previewUrl ||
            "https://images.unsplash.com/photo-1703609438732-2fad53e62a4b?w=800&h=550&fit=crop&auto=format",
          damages: [newDamages[2].id],
        },
      ],
      aiInsights: [
        `[Demo Estimate] Front bumper dent detected on ${targetVehicle.make} ${targetVehicle.model} — panel repair likely sufficient; no structural damage detected.`,
        "[Demo Estimate] Left door scratch is surface-level and may only require professional repainting.",
        "[Demo Estimate] Left headlight is critically damaged — replacement recommended before driving.",
        "[Demo Estimate] Bonnet dent detected near center — recommend Paintless Dent Repair (PDR) evaluation.",
      ],
    }

    setCreatedInspection(newInsp)
    onAddInspection?.(newInsp)
    setSelectedInspection(newInsp.id)
    return newInsp
  }

  const activeInspection = createdInspection ?? (step >= 4 ? handleGenerateInspection() : null)
  const activeVehicle =
    allVehicles.find((v) => v.id === (activeInspection?.vehicleId ?? activeVehicleId)) ??
    allVehicles[0]

  const canNext =
    (step === 1 && activeVehicleId !== null) ||
    (step === 2 && Object.keys(uploadedImages).length >= 1) ||
    step >= 3

  return (
    <div>
      {/* Progress */}
      <div
        className="rounded-2xl p-5 mb-6 flex items-center justify-between gap-2 overflow-x-auto"
        style={{
          background: "#0d1526",
          border: "1px solid rgba(255,255,255,0.055)",
        }}
      >
        {steps.map((s, i) => {
          const isActive = step === s.n
          const isDone = step > s.n
          return (
            <div key={s.n} className="flex items-center gap-2 flex-shrink-0">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
                  style={{
                    background: isDone
                      ? "#22c55e"
                      : isActive
                        ? "linear-gradient(135deg, #0ea5e9, #06b6d4)"
                        : "rgba(255,255,255,0.05)",
                    border: isActive
                      ? "none"
                      : isDone
                        ? "none"
                        : "1px solid rgba(255,255,255,0.07)",
                    boxShadow: isActive
                      ? "0 4px 16px rgba(14,165,233,0.4)"
                      : "none",
                  }}
                >
                  {isDone ? (
                    <IconCheck size={15} className="text-white" />
                  ) : (
                    <s.icon
                      size={15}
                      style={{ color: isActive ? "#fff" : "#2d3d55" }}
                    />
                  )}
                </div>
                <span
                  className="text-[10px] font-body text-center hidden sm:block"
                  style={{
                    color: isActive
                      ? "#38bdf8"
                      : isDone
                        ? "#22c55e"
                        : "#2d3d55",
                  }}
                >
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className="h-0.5 w-8 sm:w-12 flex-shrink-0 rounded-full"
                  style={{
                    background: isDone ? "#22c55e" : "rgba(255,255,255,0.05)",
                  }}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Step content */}
      <div
        className="rounded-2xl p-6 mb-6"
        style={{
          background: "#0d1526",
          border: "1px solid rgba(255,255,255,0.055)",
        }}
      >
        {step === 1 && (
          <Step1
            vehiclesList={allVehicles}
            selectedVehicleId={activeVehicleId}
            setSelectedVehicleId={handleSelectVehicle}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        )}
        {step === 2 && (
          <Step2
            uploadedImages={uploadedImages}
            setUploadedImages={setUploadedImages}
          />
        )}
        {step === 3 && (
          <Step3AI
            onComplete={() => {
              handleGenerateInspection()
              setStep(4)
            }}
          />
        )}
        {step === 4 && activeInspection && (
          <Step4Review
            inspection={activeInspection}
            vehicle={activeVehicle}
            onViewResults={() => {
              setSelectedInspection(activeInspection.id)
              setScreen("inspection-results")
            }}
            onGoToReport={() => setStep(5)}
          />
        )}
        {step === 5 && activeInspection && (
          <Step5Report
            inspection={activeInspection}
            vehicle={activeVehicle}
            onViewAnalysis={() => {
              setSelectedInspection(activeInspection.id)
              setScreen("inspection-results")
            }}
            onViewReports={() => {
              setSelectedInspection(activeInspection.id)
              setScreen("reports")
            }}
            onNewInspection={() => {
              setCreatedInspection(null)
              setStep(1)
            }}
          />
        )}
      </div>

      {/* Nav buttons */}
      {step !== 4 && step !== 5 && (
        <div className="flex justify-between">
          <button
            onClick={() => step > 1 && setStep(step - 1)}
            disabled={step === 1}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-600 font-body transition-all disabled:opacity-30"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.07)",
              color: "#94a3b8",
            }}
          >
            <IconChevronLeft size={15} /> Previous
          </button>
          <button
            onClick={() => {
              if (step === 3) {
                handleGenerateInspection()
                setStep(4)
              } else if (canNext) {
                setStep(Math.min(5, step + 1))
              }
            }}
            disabled={!canNext}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-600 font-display text-white transition-all disabled:opacity-40"
            style={{
              background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
              boxShadow: "0 4px 16px rgba(14,165,233,0.3)",
            }}
          >
            {step === 3 ? "View Results" : "Continue"}{" "}
            <IconChevronRight size={15} />
          </button>
        </div>
      )}

      {/* Add Vehicle Modal */}
      <VehicleModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreated}
      />
    </div>
  )
}

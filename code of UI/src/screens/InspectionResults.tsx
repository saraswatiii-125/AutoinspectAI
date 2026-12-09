import { useState } from "react"
import type { Damage, Inspection, Vehicle } from "../types"
import { inspections as initialInspections, vehicles as initialVehicles } from "../data"
import {
  IconWrench,
  IconAlertTriangle,
  IconCheckCircle,
  IconInfo,
  IconDownload,
  IconShare,
  IconFileText,
  IconZap,
  IconChevronRight,
  IconCheck,
  IconCar,
} from "../components/Icons"

interface Props {
  inspectionId: string
  setScreen: (s: import("../types").Screen) => void
  inspections?: Inspection[]
  vehicles?: Vehicle[]
}

const recIcons: Record<string, typeof IconWrench> = {
  "Repair Recommended": IconWrench,
  "Replacement Recommended": IconAlertTriangle,
  "Professional Inspection Recommended": IconInfo,
  "Repainting Recommended": IconCheckCircle,
  "Monitor Damage": IconInfo,
}

const severityColor: Record<string, string> = {
  minor: "#22c55e",
  moderate: "#f97316",
  severe: "#ef4444",
}

function ScoreRing({ score, size = 120 }: { score: number; size?: number }) {
  const r = size / 2 - 10
  const circ = 2 * Math.PI * r
  const fill = (score / 100) * circ
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#f97316" : "#ef4444"
  const cx = size / 2

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="score-ring absolute">
        <circle
          cx={cx}
          cy={cx}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={9}
        />
        <circle
          cx={cx}
          cy={cx}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={9}
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}
        />
      </svg>
      <div className="relative z-10 text-center">
        <div
          className="font-display font-800"
          style={{ fontSize: size * 0.22, color }}
        >
          {score}
        </div>
        <div
          className="font-mono-data"
          style={{ fontSize: size * 0.08, color: "#4b5d7a" }}
        >
          /100
        </div>
      </div>
    </div>
  )
}

export default function InspectionResults({
  inspectionId,
  setScreen,
  inspections: propInspections,
  vehicles: propVehicles,
}: Props) {
  const allInspections =
    propInspections !== undefined ? propInspections : initialInspections
  const allVehicles =
    propVehicles !== undefined ? propVehicles : initialVehicles

  const inspection =
    allInspections.find((i) => i.id === inspectionId) ?? allInspections[0]
  const vehicle =
    allVehicles.find((v) => v.id === inspection?.vehicleId) ?? {
      id: inspection?.vehicleId ?? "v1",
      make: "Vehicle",
      model: "",
      year: 2024,
      registration: "N/A",
      color: "N/A",
      image:
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&h=380&fit=crop&auto=format",
      inspections: [inspection?.id ?? "i1"],
      healthScore: inspection?.overallScore ?? 80,
    }

  const [activeImage, setActiveImage] = useState(0)
  const [activeDamage, setActiveDamage] = useState<string | null>(null)

  const [mainImageErrors, setMainImageErrors] = useState<
    Record<string, boolean>
  >({})
  const [fallbackAttempted, setFallbackAttempted] = useState<
    Record<string, boolean>
  >({})
  const [thumbImageErrors, setThumbImageErrors] = useState<
    Record<string, boolean>
  >({})
  const [shareFeedback, setShareFeedback] = useState<{
    success: boolean
    message: string
  } | null>(null)

  if (!inspection) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center max-w-lg mx-auto mt-12">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">
          No Inspection Report Found
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          No inspection records are available to display for this account.
        </p>
        <button
          onClick={() => setScreen("new-inspection")}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
        >
          Start New Inspection
        </button>
      </div>
    )
  }

  const resolvedImages = (inspection.images || []).map((img) => {
    const isBrokenSeed =
      !img.url || img.url.includes("photo-1662541547523-118842914aa7")
    const url = isBrokenSeed
      ? vehicle.image ||
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=550&fit=crop&auto=format"
      : img.url
    return {
      ...img,
      url,
    }
  })

  const currentImage =
    resolvedImages[activeImage] ??
    resolvedImages[0] ?? {
      label: "Inspection View",
      url: vehicle.image,
      damages: [],
    }
  const visibleDamages = inspection.damages.filter(
    (d) => d.imageIndex === activeImage,
  )
  const totalMin = inspection.damages.reduce((s, d) => s + d.costMin, 0)
  const totalMax = inspection.damages.reduce((s, d) => s + d.costMax, 0)

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        return true
      }
    } catch (err) {
      console.warn("Clipboard API failed, trying fallback execCommand:", err)
    }

    try {
      const textArea = document.createElement("textarea")
      textArea.value = text
      textArea.style.position = "fixed"
      textArea.style.top = "0"
      textArea.style.left = "0"
      textArea.style.width = "2em"
      textArea.style.height = "2em"
      textArea.style.padding = "0"
      textArea.style.border = "none"
      textArea.style.outline = "none"
      textArea.style.boxShadow = "none"
      textArea.style.background = "transparent"
      textArea.style.opacity = "0"
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      const successful = document.execCommand("copy")
      document.body.removeChild(textArea)
      return successful
    } catch (fallbackErr) {
      console.error("Clipboard copy fallback error:", fallbackErr)
      return false
    }
  }

  const handleShare = async () => {
    const damagesSummary =
      inspection.damages.length > 0
        ? inspection.damages
            .map((d, idx) => {
              const minK = Math.round(d.costMin / 1000)
              const maxK = Math.round(d.costMax / 1000)
              const conf = Math.round(
                d.confidence > 1 ? d.confidence : d.confidence * 100,
              )
              return `  ${idx + 1}. ${d.part} - ${d.type} [${d.severity.toUpperCase()}] • Conf: ${conf}% • Est. ₹${minK}K–₹${maxK}K`
            })
            .join("\n")
        : "  No detected damages."

    const summaryText = `AUTOINSPECT AI — INSPECTION SUMMARY
[DEMO SIMULATION ESTIMATES]

Report ID: #${inspection.id.toUpperCase()}
Vehicle: ${vehicle.make} ${vehicle.model} (${vehicle.year})
Registration: ${vehicle.registration}
Date: ${inspection.date}
Score: ${inspection.overallScore}/100
Damages Detected: ${inspection.damages.length}
Est. Repair Cost: ₹${Math.round(totalMin / 1000)},000 – ₹${Math.round(totalMax / 1000)},000

DAMAGE BREAKDOWN:
${damagesSummary}

* Notice: Inspection damages and cost estimates are demo simulations for preview. Not real AI predictions.`

    const success = await copyToClipboard(summaryText)
    if (success) {
      setShareFeedback({
        success: true,
        message: `Inspection summary for #${inspection.id.toUpperCase()} copied to clipboard!`,
      })
    } else {
      setShareFeedback({
        success: false,
        message: "Failed to copy inspection summary. Please check clipboard permissions.",
      })
    }

    setTimeout(() => {
      setShareFeedback(null)
    }, 3000)
  }

  return (
    <div className="space-y-5">
      {/* Header info */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-body" style={{ color: "#4b5d7a" }}>
            {vehicle.make} {vehicle.model} • {vehicle.registration} •{" "}
            {inspection.date}
          </p>
          <h2 className="font-display font-700 text-xl text-white mt-0.5">
            Inspection #{inspection.id.toUpperCase()}
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-body transition-all cursor-pointer hover:opacity-90"
            style={{
              background:
                shareFeedback?.success
                  ? "rgba(34,197,94,0.15)"
                  : shareFeedback && !shareFeedback.success
                    ? "rgba(239,68,68,0.15)"
                    : "rgba(255,255,255,0.05)",
              border:
                shareFeedback?.success
                  ? "1px solid rgba(34,197,94,0.3)"
                  : shareFeedback && !shareFeedback.success
                    ? "1px solid rgba(239,68,68,0.3)"
                    : "1px solid rgba(255,255,255,0.07)",
              color:
                shareFeedback?.success
                  ? "#4ade80"
                  : shareFeedback && !shareFeedback.success
                    ? "#f87171"
                    : "#94a3b8",
            }}
          >
            {shareFeedback?.success ? (
              <>
                <IconCheck size={14} style={{ color: "#22c55e" }} /> Copied!
              </>
            ) : shareFeedback && !shareFeedback.success ? (
              <>Failed</>
            ) : (
              <>
                <IconShare size={14} /> Share
              </>
            )}
          </button>
          <button
            onClick={() => setScreen("reports")}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 font-body text-white transition-all cursor-pointer hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #0ea5e9, #06b6d4)" }}
          >
            <IconDownload size={14} /> Download Report
          </button>
        </div>
      </div>

      {/* Share feedback banner */}
      {shareFeedback && (
        <div
          role="status"
          className="p-3 px-4 rounded-xl text-xs font-body flex items-center justify-between"
          style={{
            background: shareFeedback.success
              ? "rgba(34,197,94,0.12)"
              : "rgba(239,68,68,0.12)",
            border: shareFeedback.success
              ? "1px solid rgba(34,197,94,0.25)"
              : "1px solid rgba(239,68,68,0.25)",
            color: shareFeedback.success ? "#4ade80" : "#f87171",
          }}
        >
          <div className="flex items-center gap-2">
            {shareFeedback.success ? (
              <IconCheck size={14} style={{ color: "#22c55e" }} />
            ) : (
              <span>⚠️</span>
            )}
            <span>{shareFeedback.message}</span>
          </div>
          <span className="text-[10px] font-mono-data uppercase">
            {shareFeedback.success ? "COPIED" : "ERROR"}
          </span>
        </div>
      )}

      {/* Demo notice banner */}
      <div
        className="rounded-xl p-3 px-4 flex items-center gap-3"
        style={{
          background: "rgba(14,165,233,0.06)",
          border: "1px solid rgba(14,165,233,0.18)",
        }}
      >
        <span
          className="text-[9.5px] font-mono-data font-700 px-2 py-0.5 rounded flex-shrink-0"
          style={{ background: "rgba(14,165,233,0.18)", color: "#38bdf8" }}
        >
          DEMO ESTIMATES
        </span>
        <span className="text-xs font-body text-slate-400">
          Inspection findings and damage annotations are simulated demo estimates. Real AI model inference will connect in Phase 3.
        </span>
      </div>

      {/* Main content */}
      <div className="grid xl:grid-cols-[1fr_380px] gap-5">
        {/* Left: image + overlays */}
        <div className="space-y-4">
          <div
            className="rounded-2xl overflow-hidden relative"
            style={{
              background: "#080f1e",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <div className="relative" style={{ paddingBottom: "60%" }}>
              {mainImageErrors[`${inspection.id}-${activeImage}`] ? (
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center p-6 select-none"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, rgba(14,165,233,0.12) 0%, rgba(8,15,30,0.96) 75%)",
                    backgroundImage: `
                      linear-gradient(rgba(14,165,233,0.04) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(14,165,233,0.04) 1px, transparent 1px)
                    `,
                    backgroundSize: "28px 28px",
                  }}
                >
                  <div className="relative flex flex-col items-center justify-center text-center">
                    <svg
                      viewBox="0 0 240 110"
                      className="w-44 sm:w-60 h-auto text-sky-400/50 mb-3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M 30 70 L 45 42 C 50 32, 70 28, 95 28 L 145 28 C 170 28, 190 32, 195 42 L 210 70 C 215 74, 220 80, 220 86 L 20 86 C 20 80, 25 74, 30 70 Z" />
                      <path
                        d="M 55 42 L 95 42 L 95 62 L 42 62 Z"
                        fill="rgba(14,165,233,0.08)"
                      />
                      <path
                        d="M 145 42 L 185 42 L 198 62 L 145 62 Z"
                        fill="rgba(14,165,233,0.08)"
                      />
                      <rect
                        x="100"
                        y="42"
                        width="40"
                        height="20"
                        rx="1"
                        fill="rgba(14,165,233,0.12)"
                      />
                      <path
                        d="M 28 72 L 48 72"
                        stroke="rgba(56,189,248,0.8)"
                        strokeWidth="2"
                      />
                      <path
                        d="M 192 72 L 212 72"
                        stroke="rgba(56,189,248,0.8)"
                        strokeWidth="2"
                      />
                      <rect
                        x="75"
                        y="70"
                        width="90"
                        height="12"
                        rx="3"
                        stroke="rgba(14,165,233,0.4)"
                        strokeWidth="1"
                      />
                      <circle
                        cx="55"
                        cy="86"
                        r="14"
                        fill="#080f1e"
                        stroke="rgba(14,165,233,0.6)"
                        strokeWidth="2"
                      />
                      <circle
                        cx="55"
                        cy="86"
                        r="6"
                        fill="rgba(14,165,233,0.3)"
                      />
                      <circle
                        cx="185"
                        cy="86"
                        r="14"
                        fill="#080f1e"
                        stroke="rgba(14,165,233,0.6)"
                        strokeWidth="2"
                      />
                      <circle
                        cx="185"
                        cy="86"
                        r="6"
                        fill="rgba(14,165,233,0.3)"
                      />
                    </svg>

                    <div className="flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono-data bg-slate-900/90 border border-sky-500/20 text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
                      <span>
                        {vehicle.make} {vehicle.model} • {currentImage.label}{" "}
                        Schematic View
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-body mt-1">
                      Visual schematic preview (image asset offline / fallback)
                    </p>
                  </div>
                </div>
              ) : (
                <img
                  src={currentImage.url}
                  alt={currentImage.label}
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ filter: "brightness(0.85)" }}
                  onError={(e) => {
                    const key = `${inspection.id}-${activeImage}`
                    if (
                      vehicle.image &&
                      !fallbackAttempted[key] &&
                      e.currentTarget.src !== vehicle.image &&
                      currentImage.url !== vehicle.image
                    ) {
                      setFallbackAttempted((prev) => ({
                        ...prev,
                        [key]: true,
                      }))
                      e.currentTarget.src = vehicle.image
                    } else {
                      setMainImageErrors((prev) => ({
                        ...prev,
                        [key]: true,
                      }))
                    }
                  }}
                />
              )}

              {/* Bounding boxes */}
              {visibleDamages.map((d) => {
                const isActive = activeDamage === d.id
                return (
                  <div
                    key={d.id}
                    className={`damage-bbox ${d.severity} ${
                      isActive ? "active" : ""
                    } cursor-pointer`}
                    style={{
                      left: `${d.bbox.x}%`,
                      top: `${d.bbox.y}%`,
                      width: `${d.bbox.w}%`,
                      height: `${d.bbox.h}%`,
                      pointerEvents: "auto",
                      zIndex: isActive ? 10 : 5,
                      borderWidth: isActive ? 2.5 : 2,
                    }}
                    onClick={() => setActiveDamage(isActive ? null : d.id)}
                  >
                    <div
                      className="bbox-label"
                      style={{
                        background: severityColor[d.severity],
                        color: "#fff",
                        opacity: isActive ? 1 : 0.85,
                      }}
                    >
                      {d.part} • {d.confidence}%
                    </div>
                  </div>
                )
              })}

              {/* Scan overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to bottom, transparent 70%, rgba(6,11,20,0.7) 100%)",
                }}
              />

              {/* Image label */}
              <div
                className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-mono-data"
                style={{
                  background: "rgba(6,11,20,0.8)",
                  color: "#0ea5e9",
                  backdropFilter: "blur(8px)",
                }}
              >
                {currentImage.label.toUpperCase()} VIEW
              </div>

              {visibleDamages.length === 0 && (
                <div
                  className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-mono-data"
                  style={{
                    background: "rgba(34,197,94,0.15)",
                    color: "#22c55e",
                    border: "1px solid rgba(34,197,94,0.3)",
                  }}
                >
                  NO DAMAGE DETECTED
                </div>
              )}
            </div>

            {/* Image selector */}
            <div
              className="flex gap-2 p-3 overflow-x-auto"
              style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
            >
              {resolvedImages.map((img, i) => {
                const key = `${inspection.id}-${i}`
                const isThumbError = thumbImageErrors[key]
                const thumbUrl = img.url.includes("images.unsplash.com")
                  ? `${img.url.split("?")[0]}?w=144&h=96&fit=crop&auto=format`
                  : img.url

                return (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className="relative rounded-lg overflow-hidden flex-shrink-0 transition-all cursor-pointer"
                    style={{
                      width: 72,
                      height: 48,
                      border:
                        activeImage === i
                          ? "1.5px solid #0ea5e9"
                          : "1px solid rgba(255,255,255,0.08)",
                      boxShadow:
                        activeImage === i
                          ? "0 0 12px rgba(14,165,233,0.3)"
                          : "none",
                      background: "#080f1e",
                    }}
                  >
                    {isThumbError ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900/90 text-slate-500">
                        <IconCar size={16} />
                      </div>
                    ) : (
                      <img
                        src={thumbUrl}
                        alt={img.label}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          if (
                            vehicle.image &&
                            e.currentTarget.src !== vehicle.image &&
                            img.url !== vehicle.image
                          ) {
                            e.currentTarget.src = vehicle.image
                          } else {
                            setThumbImageErrors((prev) => ({
                              ...prev,
                              [key]: true,
                            }))
                          }
                        }}
                      />
                    )}
                    {img.damages.length > 0 && (
                      <div
                        className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full"
                        style={{ background: "#f97316" }}
                      />
                    )}
                    <div
                      className="absolute bottom-0 left-0 right-0 text-center py-0.5 text-[8px] font-mono-data"
                      style={{
                        background: "rgba(6,11,20,0.7)",
                        color: "#94a3b8",
                      }}
                    >
                      {img.label}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* AI Insights */}
          <div
            className="rounded-2xl p-5"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-6 h-6 rounded-lg flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #0ea5e9, #8b5cf6)",
                }}
              >
                <IconZap size={12} className="text-white" />
              </div>
              <h4 className="font-display font-700 text-sm text-white">
                AI Insights
              </h4>
            </div>
            <div className="space-y-2">
              {inspection.aiInsights.map((insight, i) => {
                const colors = ["#f97316", "#0ea5e9", "#ef4444", "#22c55e"]
                const Icons = [
                  IconAlertTriangle,
                  IconInfo,
                  IconZap,
                  IconCheckCircle,
                ]
                const Icon = Icons[i % Icons.length]
                const color = colors[i % colors.length]
                return (
                  <div
                    key={i}
                    className="flex gap-2.5 p-3 rounded-xl"
                    style={{
                      background: `${color}08`,
                      border: `1px solid ${color}18`,
                    }}
                  >
                    <Icon
                      size={13}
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
          </div>
        </div>

        {/* Right: damage analysis panel */}
        <div className="space-y-4">
          {/* Health score */}
          <div
            className="rounded-2xl p-5 flex items-center gap-5"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <ScoreRing score={inspection.overallScore} size={100} />
            <div className="flex-1">
              <p
                className="text-[10px] font-mono-data tracking-widest mb-1"
                style={{ color: "#4b5d7a" }}
              >
                VEHICLE CONDITION
              </p>
              <p className="font-display font-700 text-base text-white">
                {inspection.overallScore >= 80
                  ? "Good Condition"
                  : inspection.overallScore >= 60
                    ? "Moderate Attention"
                    : "Critical Condition"}
              </p>
              <p
                className="text-xs font-body mt-1"
                style={{ color: "#64748b" }}
              >
                {inspection.damages.length} damage
                {inspection.damages.length !== 1 ? "s" : ""} detected across{" "}
                {inspection.images.length} images
              </p>
              <div className="flex gap-3 mt-3">
                {(["minor", "moderate", "severe"] as const).map((sev) => {
                  const count = inspection.damages.filter(
                    (d) => d.severity === sev,
                  ).length
                  return (
                    <div key={sev} className="text-center">
                      <div
                        className="font-display font-800 text-lg"
                        style={{ color: severityColor[sev] }}
                      >
                        {count}
                      </div>
                      <div
                        className="text-[9px] font-mono-data capitalize"
                        style={{ color: "#4b5d7a" }}
                      >
                        {sev}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Damage list */}
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <div
              className="px-5 py-4"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            >
              <h4 className="font-display font-700 text-sm text-white">
                Damage Analysis
              </h4>
            </div>
            <div
              className="divide-y"
              style={{ borderColor: "rgba(255,255,255,0.04)" }}
            >
              {inspection.damages.map((d) => {
                const Icon = recIcons[d.recommendation] ?? IconInfo
                const isSelected = activeDamage === d.id
                return (
                  <button
                    key={d.id}
                    className="w-full px-5 py-4 text-left transition-all"
                    style={{
                      background: isSelected
                        ? `${severityColor[d.severity]}08`
                        : "transparent",
                      borderLeft: isSelected
                        ? `3px solid ${severityColor[d.severity]}`
                        : "3px solid transparent",
                    }}
                    onClick={() => {
                      setActiveDamage(isSelected ? null : d.id)
                      setActiveImage(d.imageIndex)
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-display font-600 text-sm text-white">
                            {d.part}
                          </span>
                          <span className={`severity-badge ${d.severity}`}>
                            {d.severity}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mb-2">
                          <span
                            className="text-xs font-body"
                            style={{ color: "#64748b" }}
                          >
                            {d.type}
                          </span>
                          <span
                            className="text-[10.5px] font-mono-data"
                            style={{ color: "#4b5d7a" }}
                          >
                            {d.confidence}% confidence
                          </span>
                        </div>
                        {/* Confidence bar */}
                        <div
                          className="rounded-full overflow-hidden mb-2"
                          style={{
                            height: 3,
                            background: "rgba(255,255,255,0.06)",
                          }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${d.confidence}%`,
                              background: severityColor[d.severity],
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div
                            className="flex items-center gap-1.5 text-[11px] font-body"
                            style={{ color: "#64748b" }}
                          >
                            <Icon
                              size={11}
                              style={{ color: severityColor[d.severity] }}
                            />
                            {d.recommendation}
                          </div>
                          <span
                            className="font-display font-700 text-sm"
                            style={{ color: "#38bdf8" }}
                          >
                            ₹{(d.costMin / 1000).toFixed(0)}K–
                            {(d.costMax / 1000).toFixed(0)}K
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Cost breakdown */}
          <div
            className="rounded-2xl p-5"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <h4 className="font-display font-700 text-sm text-white mb-4">
              Repair Cost Breakdown
            </h4>
            <div className="space-y-3 mb-4">
              {inspection.damages.map((d) => {
                const pct = Math.round((d.costMax / totalMax) * 100)
                return (
                  <div key={d.id}>
                    <div className="flex justify-between items-center mb-1">
                      <span
                        className="text-xs font-body"
                        style={{ color: "#94a3b8" }}
                      >
                        {d.part}
                      </span>
                      <span
                        className="text-xs font-display font-600"
                        style={{ color: "#38bdf8" }}
                      >
                        ₹{(d.costMin / 1000).toFixed(0)}K–
                        {(d.costMax / 1000).toFixed(0)}K
                      </span>
                    </div>
                    <div
                      className="rounded-full overflow-hidden"
                      style={{
                        height: 4,
                        background: "rgba(255,255,255,0.05)",
                      }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          background: `linear-gradient(90deg, ${severityColor[d.severity]}, ${severityColor[d.severity]}aa)`,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            <div
              className="rounded-xl p-4"
              style={{
                background: "rgba(14,165,233,0.07)",
                border: "1px solid rgba(14,165,233,0.18)",
              }}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p
                    className="text-[10px] font-mono-data"
                    style={{ color: "#4b5d7a" }}
                  >
                    AI ESTIMATED TOTAL
                  </p>
                  <p
                    className="font-display font-800 text-xl mt-0.5"
                    style={{ color: "#38bdf8" }}
                  >
                    ₹{(totalMin / 1000).toFixed(0)},000 – ₹
                    {(totalMax / 1000).toFixed(0)},000
                  </p>
                </div>
                <button
                  onClick={() => setScreen("repair-estimates")}
                  className="flex items-center gap-1 text-xs font-600 font-body"
                  style={{ color: "#0ea5e9" }}
                >
                  Compare <IconChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => setScreen("reports")}
            className="w-full py-3 rounded-xl font-display font-600 text-sm text-white flex items-center justify-center gap-2 transition-all hover:opacity-90"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <IconFileText size={15} /> View Full Report
          </button>
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from "react"
import type { Screen, Inspection, Vehicle } from "../types"
import { inspections as initialInspections, vehicles as initialVehicles } from "../data"
import {
  IconFileText,
  IconDownload,
  IconShare,
  IconEye,
  IconZap,
  IconChevronRight,
  IconCheck,
} from "../components/Icons"

interface Props {
  setScreen: (s: Screen) => void
  setSelectedInspection: (id: string) => void
  inspections?: Inspection[]
  vehicles?: Vehicle[]
  selectedInspectionId?: string | null
}

export default function Reports({
  setScreen,
  setSelectedInspection,
  inspections: propInspections,
  vehicles: propVehicles,
  selectedInspectionId,
}: Props) {
  const allInspections =
    propInspections && propInspections.length > 0
      ? propInspections
      : initialInspections
  const allVehicles =
    propVehicles && propVehicles.length > 0 ? propVehicles : initialVehicles

  const [previewId, setPreviewId] = useState<string>(
    () => selectedInspectionId || allInspections[0]?.id || "i1"
  )

  useEffect(() => {
    if (
      selectedInspectionId &&
      allInspections.some((i) => i.id === selectedInspectionId)
    ) {
      setPreviewId(selectedInspectionId)
    }
  }, [selectedInspectionId, allInspections])

  const previewInspection =
    allInspections.find((i) => i.id === previewId) ?? allInspections[0]
  const previewVehicle =
    allVehicles.find((v) => v.id === previewInspection?.vehicleId) ?? {
      id: previewInspection?.vehicleId ?? "v1",
      make: "Vehicle",
      model: "",
      year: 2024,
      registration: "N/A",
      color: "N/A",
      image:
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&h=380&fit=crop&auto=format",
      inspections: [previewInspection?.id ?? "i1"],
      healthScore: previewInspection?.overallScore ?? 80,
    }

  const handleDownloadPDF = (id?: string) => {
    const targetId = id || previewInspection?.id
    if (targetId) {
      setSelectedInspection(targetId)
    }
    if (id && id !== previewId) {
      setPreviewId(id)
      setTimeout(() => {
        window.print()
      }, 100)
    } else {
      window.print()
    }
  }

  const [shareFeedback, setShareFeedback] = useState<{
    id: string
    success: boolean
    message: string
  } | null>(null)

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

  const generateReportSummary = (insp: Inspection): string => {
    const v = allVehicles.find((veh) => veh.id === insp.vehicleId)
    const vehicleName = v ? `${v.make} ${v.model} (${v.year})` : "Vehicle"
    const reg = v?.registration || "N/A"
    const color = v?.color || "N/A"

    const damagesSummary =
      insp.damages.length > 0
        ? insp.damages
            .map((d, idx) => {
              const minK = Math.round(d.costMin / 1000)
              const maxK = Math.round(d.costMax / 1000)
              const conf = Math.round(d.confidence > 1 ? d.confidence : d.confidence * 100)
              return `  ${idx + 1}. ${d.part} - ${d.type} [${d.severity.toUpperCase()}] • Conf: ${conf}% • Est. ₹${minK}K–₹${maxK}K`
            })
            .join("\n")
        : "  No detected damages."

    const totalMinK = Math.round(insp.totalCostMin / 1000)
    const totalMaxK = Math.round(insp.totalCostMax / 1000)
    const costRange = `₹${totalMinK},000 – ₹${totalMaxK},000`

    return `AUTOINSPECT AI — INSPECTION REPORT SUMMARY
[DEMO SIMULATION ESTIMATES]

Report ID: #${insp.id.toUpperCase()}
Inspection Date: ${insp.date}
Status: ${insp.status.toUpperCase()}

VEHICLE DETAILS
• Make & Model: ${vehicleName}
• Registration: ${reg}
• Color: ${color}

SUMMARY
• Overall Health Score: ${insp.overallScore}/100
• Total Damages Detected: ${insp.damages.length}
• Estimated Repair Cost: ${costRange}

DAMAGE BREAKDOWN:
${damagesSummary}

${
  insp.aiInsights && insp.aiInsights.length > 0
    ? `OBSERVATIONS:\n` +
      insp.aiInsights.map((insight) => `  • ${insight}`).join("\n") +
      `\n\n`
    : ""
}* Notice: Inspection damages and repair cost projections are demo simulations for preview. Not real AI predictions.`
  }

  const handleShare = async (insp: Inspection) => {
    if (insp.id !== previewId) {
      setPreviewId(insp.id)
      setSelectedInspection(insp.id)
    }

    const summaryText = generateReportSummary(insp)
    const success = await copyToClipboard(summaryText)

    if (success) {
      setShareFeedback({
        id: insp.id,
        success: true,
        message: `Report summary for #${insp.id.toUpperCase()} copied to clipboard!`,
      })
    } else {
      setShareFeedback({
        id: insp.id,
        success: false,
        message: `Failed to copy report #${insp.id.toUpperCase()} summary. Please check clipboard permissions.`,
      })
    }

    setTimeout(() => {
      setShareFeedback(null)
    }, 3000)
  }

  const handleSelectInspection = (id: string) => {
    setPreviewId(id)
    setSelectedInspection(id)
  }

  return (
    <div className="print:bg-white print:min-h-0 print:w-full">
      <div className="reports-screen-ui print:hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-700 text-xl text-white">
            Inspection Reports
          </h2>
          <p className="text-sm font-body mt-0.5" style={{ color: "#4b5d7a" }}>
            {allInspections.length} reports generated
          </p>
        </div>
        <button
          onClick={() => setScreen("new-inspection")}
          className="px-4 py-2.5 rounded-xl text-sm font-600 font-display text-white transition-all hover:opacity-90"
          style={{ background: "linear-gradient(135deg, #0ea5e9, #06b6d4)" }}
        >
          <IconZap size={14} className="inline mr-2" />
          Generate New Report
        </button>
      </div>

      {shareFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 px-4 py-2.5 rounded-xl text-xs font-body flex items-center justify-between transition-all"
          style={{
            background: shareFeedback.success
              ? "rgba(34,197,94,0.12)"
              : "rgba(239,68,68,0.12)",
            border: shareFeedback.success
              ? "1px solid rgba(34,197,94,0.3)"
              : "1px solid rgba(239,68,68,0.3)",
            color: shareFeedback.success ? "#4ade80" : "#f87171",
          }}
        >
          <div className="flex items-center gap-2">
            {shareFeedback.success ? (
              <IconCheck size={14} style={{ color: "#22c55e" }} />
            ) : (
              <span className="text-sm">⚠️</span>
            )}
            <span>{shareFeedback.message}</span>
          </div>
          <span
            className="text-[10px] font-mono-data uppercase px-1.5 py-0.5 rounded"
            style={{
              background: shareFeedback.success
                ? "rgba(34,197,94,0.2)"
                : "rgba(239,68,68,0.2)",
            }}
          >
            {shareFeedback.success ? "COPIED" : "ERROR"}
          </span>
        </div>
      )}

      <div className="grid xl:grid-cols-[1fr_400px] gap-6">
        {/* Report cards */}
        <div className="space-y-4">
          {allInspections.map((insp) => {
            const v = allVehicles.find((veh) => veh.id === insp.vehicleId) ?? {
              make: "Vehicle",
              model: "",
              registration: "N/A",
            }
            const isSelected = previewId === insp.id
            return (
              <div
                key={insp.id}
                className="rounded-2xl p-5 cursor-pointer transition-all"
                style={{
                  background: "#0d1526",
                  border: isSelected
                    ? "1.5px solid rgba(14,165,233,0.4)"
                    : "1px solid rgba(255,255,255,0.055)",
                  boxShadow: isSelected
                    ? "0 0 20px rgba(14,165,233,0.1)"
                    : "none",
                }}
                onClick={() => handleSelectInspection(insp.id)}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: isSelected
                        ? "rgba(14,165,233,0.15)"
                        : "rgba(255,255,255,0.05)",
                      border: isSelected
                        ? "1px solid rgba(14,165,233,0.3)"
                        : "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <IconFileText
                      size={20}
                      style={{ color: isSelected ? "#38bdf8" : "#4b5d7a" }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-700 text-sm text-white">
                        {v.make} {v.model} — {insp.date}
                      </h3>
                      <span
                        className="text-[9.5px] font-mono-data px-2 py-0.5 rounded-full flex-shrink-0"
                        style={{
                          background: "rgba(34,197,94,0.1)",
                          color: "#22c55e",
                          border: "1px solid rgba(34,197,94,0.2)",
                        }}
                      >
                        READY
                      </span>
                    </div>
                    <p
                      className="text-xs font-body mt-0.5"
                      style={{ color: "#64748b" }}
                    >
                      #{insp.id.toUpperCase()} • {v.registration}
                    </p>
                    <div className="flex items-center gap-4 mt-3">
                      <span
                        className="text-xs font-body"
                        style={{ color: "#4b5d7a" }}
                      >
                        {insp.damages.length} damages
                      </span>
                      <span
                        className="font-display font-600 text-sm"
                        style={{ color: "#38bdf8" }}
                      >
                        ₹{(insp.totalCostMin / 1000).toFixed(0)}K–
                        {(insp.totalCostMax / 1000).toFixed(0)}K
                      </span>
                      <span
                        className="text-xs font-body"
                        style={{ color: "#4b5d7a" }}
                      >
                        Score: {insp.overallScore}/100
                      </span>
                    </div>
                  </div>
                </div>
                <div
                  className="flex items-center gap-2 mt-4 pt-4"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleSelectInspection(insp.id)
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body transition-all"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      color: "#94a3b8",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }}
                  >
                    <IconEye size={12} /> Preview
                  </button>
                  <button
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-600 font-body transition-all"
                    style={{
                      background: "rgba(14,165,233,0.1)",
                      color: "#38bdf8",
                      border: "1px solid rgba(14,165,233,0.2)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDownloadPDF(insp.id)
                    }}
                  >
                    <IconDownload size={12} /> Download PDF
                  </button>
                  <button
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body transition-all hover:opacity-90"
                    style={{
                      background:
                        shareFeedback?.id === insp.id && shareFeedback.success
                          ? "rgba(34,197,94,0.12)"
                          : shareFeedback?.id === insp.id && !shareFeedback.success
                          ? "rgba(239,68,68,0.12)"
                          : "rgba(255,255,255,0.04)",
                      color:
                        shareFeedback?.id === insp.id && shareFeedback.success
                          ? "#4ade80"
                          : shareFeedback?.id === insp.id && !shareFeedback.success
                          ? "#f87171"
                          : "#94a3b8",
                      border:
                        shareFeedback?.id === insp.id && shareFeedback.success
                          ? "1px solid rgba(34,197,94,0.3)"
                          : shareFeedback?.id === insp.id && !shareFeedback.success
                          ? "1px solid rgba(239,68,68,0.3)"
                          : "1px solid rgba(255,255,255,0.06)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleShare(insp)
                    }}
                    title="Copy report summary to clipboard"
                  >
                    {shareFeedback?.id === insp.id && shareFeedback.success ? (
                      <>
                        <IconCheck size={12} style={{ color: "#22c55e" }} /> Copied!
                      </>
                    ) : shareFeedback?.id === insp.id && !shareFeedback.success ? (
                      <>Failed</>
                    ) : (
                      <>
                        <IconShare size={12} /> Share
                      </>
                    )}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedInspection(insp.id)
                      setScreen("inspection-results")
                    }}
                    className="ml-auto flex items-center gap-1 text-xs font-body"
                    style={{ color: "#0ea5e9" }}
                  >
                    View Analysis <IconChevronRight size={11} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Report Preview */}
        <div
          className="rounded-2xl overflow-hidden sticky top-6"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
            maxHeight: "calc(100vh - 120px)",
            overflowY: "auto",
          }}
        >
          <div
            className="px-5 py-4 flex items-center justify-between"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
          >
            <h4 className="font-display font-700 text-sm text-white">
              Report Preview
            </h4>
            <div className="flex items-center gap-2">
              <button
                onClick={() => previewInspection && handleShare(previewInspection)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-600 transition-all hover:opacity-90"
                style={{
                  background:
                    shareFeedback?.id === previewInspection?.id &&
                    shareFeedback.success
                      ? "rgba(34,197,94,0.15)"
                      : shareFeedback?.id === previewInspection?.id &&
                        !shareFeedback.success
                      ? "rgba(239,68,68,0.15)"
                      : "rgba(255,255,255,0.06)",
                  color:
                    shareFeedback?.id === previewInspection?.id &&
                    shareFeedback.success
                      ? "#4ade80"
                      : shareFeedback?.id === previewInspection?.id &&
                        !shareFeedback.success
                      ? "#f87171"
                      : "#cbd5e1",
                  border:
                    shareFeedback?.id === previewInspection?.id &&
                    shareFeedback.success
                      ? "1px solid rgba(34,197,94,0.3)"
                      : shareFeedback?.id === previewInspection?.id &&
                        !shareFeedback.success
                      ? "1px solid rgba(239,68,68,0.3)"
                      : "1px solid rgba(255,255,255,0.08)",
                }}
                title="Copy report summary to clipboard"
              >
                {shareFeedback?.id === previewInspection?.id &&
                shareFeedback.success ? (
                  <>
                    <IconCheck size={11} style={{ color: "#22c55e" }} /> Copied
                  </>
                ) : shareFeedback?.id === previewInspection?.id &&
                  !shareFeedback.success ? (
                  <>Failed</>
                ) : (
                  <>
                    <IconShare size={11} /> Share
                  </>
                )}
              </button>
              <button
                onClick={() => handleDownloadPDF(previewInspection?.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-600 text-white transition-opacity hover:opacity-90"
                style={{
                  background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                }}
              >
                <IconDownload size={11} /> PDF
              </button>
            </div>
          </div>

          {/* Preview content — styled like a real report */}
          <div className="p-6 space-y-5">
            {/* Report header */}
            <div
              className="rounded-xl p-4"
              style={{
                background:
                  "linear-gradient(135deg, rgba(14,165,233,0.12), rgba(139,92,246,0.08))",
                border: "1px solid rgba(14,165,233,0.2)",
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                  }}
                >
                  <IconZap size={14} className="text-white" />
                </div>
                <div>
                  <div className="font-display font-700 text-xs text-white">
                    AutoInspect AI
                  </div>
                  <div
                    className="text-[9px] font-mono-data"
                    style={{ color: "#0ea5e9" }}
                  >
                    OFFICIAL INSPECTION REPORT
                  </div>
                </div>
              </div>
              <div
                className="text-[10px] font-mono-data"
                style={{ color: "#64748b" }}
              >
                Report #{previewInspection.id.toUpperCase()} • Generated{" "}
                {previewInspection.date}
              </div>
            </div>

            {/* Demo notice */}
            <div
              className="p-2.5 rounded-lg flex items-center gap-2"
              style={{
                background: "rgba(14,165,233,0.06)",
                border: "1px solid rgba(14,165,233,0.18)",
              }}
            >
              <span
                className="text-[9px] font-mono-data font-700 px-1.5 py-0.5 rounded"
                style={{ background: "rgba(14,165,233,0.2)", color: "#38bdf8" }}
              >
                DEMO
              </span>
              <p className="text-[10px] font-body text-slate-400">
                Inspection damages and cost estimates are demo simulations for preview.
              </p>
            </div>

            {/* Vehicle info */}
            <div className="space-y-2">
              <p
                className="text-[9.5px] font-mono-data tracking-widest"
                style={{ color: "#4b5d7a" }}
              >
                VEHICLE DETAILS
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  [
                    "Make & Model",
                    `${previewVehicle.make} ${previewVehicle.model}`,
                  ],
                  ["Year", previewVehicle.year.toString()],
                  ["Registration", previewVehicle.registration],
                  ["Color", previewVehicle.color],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="p-2.5 rounded-lg"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    <p
                      className="text-[9px] font-mono-data"
                      style={{ color: "#4b5d7a" }}
                    >
                      {label}
                    </p>
                    <p className="text-xs font-display font-600 text-white mt-0.5">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div>
              <p
                className="text-[9.5px] font-mono-data tracking-widest mb-2"
                style={{ color: "#4b5d7a" }}
              >
                INSPECTION SUMMARY
              </p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                  {
                    label: "Total Damages",
                    value: previewInspection.damages.length.toString(),
                    color: "#38bdf8",
                  },
                  {
                    label: "Score",
                    value: `${previewInspection.overallScore}/100`,
                    color: "#22c55e",
                  },
                  { label: "Status", value: "Complete", color: "#22c55e" },
                ].map(({ label, value, color }) => (
                  <div
                    key={label}
                    className="text-center p-2.5 rounded-lg"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    <div
                      className="font-display font-800 text-sm"
                      style={{ color }}
                    >
                      {value}
                    </div>
                    <div
                      className="text-[8.5px] font-mono-data mt-0.5"
                      style={{ color: "#4b5d7a" }}
                    >
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Damage list */}
            <div>
              <p
                className="text-[9.5px] font-mono-data tracking-widest mb-2"
                style={{ color: "#4b5d7a" }}
              >
                DAMAGE DETAILS
              </p>
              <div className="space-y-2">
                {previewInspection.damages.length === 0 ? (
                  <div
                    className="p-3 rounded-lg text-center"
                    style={{
                      background: "rgba(255,255,255,0.025)",
                      border: "1px solid rgba(255,255,255,0.04)",
                    }}
                  >
                    <p className="text-xs font-body text-slate-400">
                      No damages detected. Vehicle is in good health.
                    </p>
                  </div>
                ) : (
                  previewInspection.damages.map((d, i) => (
                    <div
                      key={d.id}
                      className="flex items-center gap-3 p-2.5 rounded-lg"
                      style={{
                        background: "rgba(255,255,255,0.025)",
                        border: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      <span
                        className="text-[9px] font-mono-data w-4"
                        style={{ color: "#4b5d7a" }}
                      >
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-display font-600 text-white">
                          {d.part}
                        </span>
                        <span
                          className="text-[9.5px] font-body ml-1.5"
                          style={{ color: "#64748b" }}
                        >
                          {d.type}
                        </span>
                      </div>
                      <span
                        className={`severity-badge ${d.severity}`}
                        style={{ fontSize: 8 }}
                      >
                        {d.severity}
                      </span>
                      <span
                        className="text-[10px] font-mono-data font-600"
                        style={{ color: "#38bdf8" }}
                      >
                        ₹{(d.costMin / 1000).toFixed(0)}K
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Cost estimate */}
            <div
              className="p-3 rounded-xl"
              style={{
                background: "rgba(14,165,233,0.08)",
                border: "1px solid rgba(14,165,233,0.2)",
              }}
            >
              <p
                className="text-[9px] font-mono-data mb-1"
                style={{ color: "#4b5d7a" }}
              >
                TOTAL ESTIMATED REPAIR COST
              </p>
              <p
                className="font-display font-800 text-base"
                style={{ color: "#38bdf8" }}
              >
                ₹{(previewInspection.totalCostMin / 1000).toFixed(0)},000 – ₹
                {(previewInspection.totalCostMax / 1000).toFixed(0)},000
              </p>
            </div>

            {/* Certification */}
            <div
              className="p-3 rounded-xl text-center"
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <div className="flex justify-center gap-2 mb-2">
                {["AI Verified", "ISO 27001", "Tamper-proof"].map((tag) => (
                  <span
                    key={tag}
                    className="text-[8.5px] font-mono-data flex items-center gap-1"
                    style={{ color: "#4b5d7a" }}
                  >
                    <IconCheck size={8} style={{ color: "#22c55e" }} />
                    {tag}
                  </span>
                ))}
              </div>
              <p
                className="text-[9px] font-mono-data"
                style={{ color: "#2d3d55" }}
              >
                This report is generated by AutoInspect AI and is digitally
                signed.
              </p>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Printable Report Document (Rendered for Print / PDF Export) */}
      {previewInspection && (
        <div
          className="hidden print:block printable-report bg-white text-slate-900 font-body text-xs p-6"
          style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
        >
          {/* Header */}
          <div
            className="flex items-start justify-between pb-4 mb-5"
            style={{ borderBottom: "2px solid #0f172a" }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold font-display text-base"
                style={{ backgroundColor: "#0284c7" }}
              >
                AI
              </div>
              <div>
                <h1
                  className="text-xl font-bold font-display tracking-tight leading-tight"
                  style={{ color: "#0f172a" }}
                >
                  AutoInspect AI
                </h1>
                <p
                  className="text-[10px] font-mono-data font-semibold uppercase tracking-wider"
                  style={{ color: "#0369a1" }}
                >
                  Official Vehicle Inspection &amp; Damage Assessment Report
                </p>
              </div>
            </div>
            <div className="text-right font-mono-data text-[11px] text-slate-600 space-y-0.5">
              <div>
                <span className="font-semibold text-slate-900">Report ID:</span>{" "}
                #{previewInspection.id.toUpperCase()}
              </div>
              <div>
                <span className="font-semibold text-slate-900">Inspection Date:</span>{" "}
                {previewInspection.date}
              </div>
              <div>
                <span className="font-semibold text-slate-900">Status:</span>{" "}
                <span
                  className="font-bold uppercase"
                  style={{ color: "#15803d" }}
                >
                  {previewInspection.status}
                </span>
              </div>
            </div>
          </div>

          {/* Demo Notice Banner */}
          <div
            className="rounded-lg p-3 mb-5 flex items-center gap-2"
            style={{
              backgroundColor: "#f0f9ff",
              border: "1px solid #bae6fd",
              color: "#0369a1",
            }}
          >
            <span
              className="text-[9px] font-mono-data font-bold px-1.5 py-0.5 rounded uppercase"
              style={{ backgroundColor: "#bae6fd", color: "#0369a1" }}
            >
              DEMO
            </span>
            <p className="text-[10px] font-body text-slate-700 m-0">
              Inspection damages and cost estimates are demo simulations for preview. All findings and projections are illustrative.
            </p>
          </div>

          {/* Vehicle Details */}
          <div className="mb-5 avoid-break">
            <h2
              className="text-[11px] font-mono-data font-bold uppercase tracking-wider mb-2 pb-1"
              style={{ color: "#475569", borderBottom: "1px solid #e2e8f0" }}
            >
              Vehicle Information
            </h2>
            <div
              className="grid grid-cols-4 gap-3 rounded-lg p-3"
              style={{
                backgroundColor: "#f8fafc",
                border: "1px solid #e2e8f0",
              }}
            >
              <div>
                <p
                  className="text-[9px] font-mono-data uppercase"
                  style={{ color: "#64748b" }}
                >
                  Make &amp; Model
                </p>
                <p className="text-xs font-display font-bold text-slate-900 mt-0.5">
                  {previewVehicle.make} {previewVehicle.model}
                </p>
              </div>
              <div>
                <p
                  className="text-[9px] font-mono-data uppercase"
                  style={{ color: "#64748b" }}
                >
                  Registration
                </p>
                <p className="text-xs font-display font-bold text-slate-900 mt-0.5">
                  {previewVehicle.registration}
                </p>
              </div>
              <div>
                <p
                  className="text-[9px] font-mono-data uppercase"
                  style={{ color: "#64748b" }}
                >
                  Year &amp; Color
                </p>
                <p className="text-xs font-display font-bold text-slate-900 mt-0.5">
                  {previewVehicle.year} • {previewVehicle.color}
                </p>
              </div>
              <div>
                <p
                  className="text-[9px] font-mono-data uppercase"
                  style={{ color: "#64748b" }}
                >
                  Vehicle ID
                </p>
                <p className="text-xs font-mono-data font-bold text-slate-900 mt-0.5">
                  {previewVehicle.id}
                </p>
              </div>
            </div>
          </div>

          {/* Inspection Summary */}
          <div className="mb-5 avoid-break">
            <h2
              className="text-[11px] font-mono-data font-bold uppercase tracking-wider mb-2 pb-1"
              style={{ color: "#475569", borderBottom: "1px solid #e2e8f0" }}
            >
              Inspection Summary
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <div
                className="rounded-lg p-3 text-center"
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  className="text-2xl font-display font-bold"
                  style={{ color: "#16a34a" }}
                >
                  {previewInspection.overallScore}/100
                </div>
                <div
                  className="text-[10px] font-mono-data font-semibold uppercase mt-0.5"
                  style={{ color: "#64748b" }}
                >
                  Health Score
                </div>
              </div>
              <div
                className="rounded-lg p-3 text-center"
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  className="text-2xl font-display font-bold"
                  style={{ color: "#0284c7" }}
                >
                  {previewInspection.damages.length}
                </div>
                <div
                  className="text-[10px] font-mono-data font-semibold uppercase mt-0.5"
                  style={{ color: "#64748b" }}
                >
                  Damages Detected
                </div>
              </div>
              <div
                className="rounded-lg p-3 text-center"
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  className="text-xl font-display font-bold"
                  style={{ color: "#0369a1" }}
                >
                  ₹{(previewInspection.totalCostMin / 1000).toFixed(0)},000 – ₹
                  {(previewInspection.totalCostMax / 1000).toFixed(0)},000
                </div>
                <div
                  className="text-[10px] font-mono-data font-semibold uppercase mt-0.5"
                  style={{ color: "#64748b" }}
                >
                  Est. Repair Cost Range
                </div>
              </div>
            </div>
          </div>

          {/* Damage Findings Table */}
          <div className="mb-5 avoid-break">
            <h2
              className="text-[11px] font-mono-data font-bold uppercase tracking-wider mb-2 pb-1"
              style={{ color: "#475569", borderBottom: "1px solid #e2e8f0" }}
            >
              Damage Breakdown &amp; Severity Assessment
            </h2>
            <table
              className="w-full text-left text-[11px]"
              style={{
                borderCollapse: "collapse",
                border: "1px solid #cbd5e1",
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: "#f1f5f9",
                    borderBottom: "1px solid #cbd5e1",
                    color: "#334155",
                  }}
                >
                  <th
                    className="p-2 text-center font-mono-data text-[10px]"
                    style={{ borderRight: "1px solid #cbd5e1", width: 32 }}
                  >
                    #
                  </th>
                  <th
                    className="p-2 font-display font-bold text-[10px]"
                    style={{ borderRight: "1px solid #cbd5e1" }}
                  >
                    Part / Component
                  </th>
                  <th
                    className="p-2 font-display font-bold text-[10px]"
                    style={{ borderRight: "1px solid #cbd5e1" }}
                  >
                    Damage Type
                  </th>
                  <th
                    className="p-2 text-center font-mono-data font-bold text-[10px]"
                    style={{ borderRight: "1px solid #cbd5e1", width: 80 }}
                  >
                    Severity
                  </th>
                  <th
                    className="p-2 text-center font-mono-data font-bold text-[10px]"
                    style={{ borderRight: "1px solid #cbd5e1", width: 75 }}
                  >
                    Confidence
                  </th>
                  <th
                    className="p-2 font-display font-bold text-[10px]"
                    style={{ borderRight: "1px solid #cbd5e1" }}
                  >
                    Recommendation
                  </th>
                  <th
                    className="p-2 text-right font-mono-data font-bold text-[10px]"
                    style={{ width: 95 }}
                  >
                    Est. Cost
                  </th>
                </tr>
              </thead>
              <tbody>
                {previewInspection.damages.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-4 text-center font-body text-slate-500 italic"
                      style={{ borderBottom: "1px solid #e2e8f0" }}
                    >
                      No damages detected. Vehicle is in good condition.
                    </td>
                  </tr>
                ) : (
                  previewInspection.damages.map((d, index) => {
                  const badgeStyles =
                    d.severity === "severe"
                      ? { bg: "#fee2e2", color: "#991b1b", border: "#fca5a5" }
                      : d.severity === "moderate"
                      ? { bg: "#ffedd5", color: "#9a3412", border: "#fdba74" }
                      : { bg: "#dcfce7", color: "#166534", border: "#86efac" }

                  return (
                    <tr
                      key={d.id}
                      style={{
                        backgroundColor: index % 2 === 1 ? "#f8fafc" : "#ffffff",
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      <td
                        className="p-2 text-center font-mono-data text-slate-500"
                        style={{ borderRight: "1px solid #e2e8f0" }}
                      >
                        {index + 1}
                      </td>
                      <td
                        className="p-2 font-bold text-slate-900"
                        style={{ borderRight: "1px solid #e2e8f0" }}
                      >
                        {d.part}
                      </td>
                      <td
                        className="p-2 text-slate-700"
                        style={{ borderRight: "1px solid #e2e8f0" }}
                      >
                        {d.type}
                      </td>
                      <td
                        className="p-2 text-center"
                        style={{ borderRight: "1px solid #e2e8f0" }}
                      >
                        <span
                          className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono-data font-bold uppercase"
                          style={{
                            backgroundColor: badgeStyles.bg,
                            color: badgeStyles.color,
                            border: `1px solid ${badgeStyles.border}`,
                          }}
                        >
                          {d.severity}
                        </span>
                      </td>
                      <td
                        className="p-2 text-center font-mono-data text-slate-700"
                        style={{ borderRight: "1px solid #e2e8f0" }}
                      >
                        {Math.round(d.confidence > 1 ? d.confidence : d.confidence * 100)}%
                      </td>
                      <td
                        className="p-2 text-[10.5px] text-slate-600"
                        style={{ borderRight: "1px solid #e2e8f0" }}
                      >
                        {d.recommendation}
                      </td>
                      <td
                        className="p-2 text-right font-mono-data font-bold"
                        style={{ color: "#0369a1" }}
                      >
                        ₹{(d.costMin / 1000).toFixed(0)}K – ₹{(d.costMax / 1000).toFixed(0)}K
                      </td>
                    </tr>
                  )
                }))}
              </tbody>
            </table>
          </div>

          {/* AI Insights & Observations */}
          {previewInspection.aiInsights &&
            previewInspection.aiInsights.length > 0 && (
              <div className="mb-5 avoid-break">
                <h2
                  className="text-[11px] font-mono-data font-bold uppercase tracking-wider mb-2 pb-1"
                  style={{
                    color: "#475569",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  Automated Observations &amp; Insights
                </h2>
                <div
                  className="rounded-lg p-3 space-y-1.5"
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  {previewInspection.aiInsights.map((insight, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-[11px] text-slate-700"
                    >
                      <span style={{ color: "#0284c7", fontWeight: 700 }}>•</span>
                      <span>{insight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* Cost Estimation Summary Box */}
          <div
            className="rounded-lg p-3.5 mb-5 flex items-center justify-between avoid-break"
            style={{
              backgroundColor: "#f0f9ff",
              border: "1px solid #bae6fd",
            }}
          >
            <div>
              <div
                className="text-[10px] font-mono-data font-bold uppercase tracking-wider"
                style={{ color: "#0369a1" }}
              >
                Total Estimated Repair Cost Range
              </div>
              <p className="text-[10px] text-slate-600 mt-0.5 m-0">
                Calculated based on standard OEM parts and regional workshop labor benchmarks.
              </p>
            </div>
            <div className="text-right">
              <div
                className="text-xl font-display font-bold"
                style={{ color: "#0369a1" }}
              >
                ₹{(previewInspection.totalCostMin / 1000).toFixed(0)},000 – ₹
                {(previewInspection.totalCostMax / 1000).toFixed(0)},000
              </div>
            </div>
          </div>

          {/* Footer Certification */}
          <div
            className="pt-4 mt-6 text-center text-[10px] text-slate-500 font-mono-data space-y-1 avoid-break"
            style={{ borderTop: "2px solid #e2e8f0" }}
          >
            <div className="flex justify-center gap-4 text-slate-700 font-semibold">
              <span>✓ AI Verified Model v2.4</span>
              <span>✓ ISO 27001 Certified System</span>
              <span>✓ Tamper-proof Digital Signature</span>
            </div>
            <p className="m-0 text-slate-400">
              This report is generated by AutoInspect AI. Digitally validated assessment document.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

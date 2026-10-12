import { useState, useRef, useEffect } from "react"
import type { ChatMessage, Vehicle, Inspection } from "../types"
import {
  inspections as defaultInspections,
  vehicles as defaultVehicles,
} from "../data"
import {
  IconSend,
  IconZap,
  IconCar,
  IconAlertTriangle,
} from "../components/Icons"

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="rounded-full"
          style={{
            width: 6,
            height: 6,
            background: "#0ea5e9",
            animation: `blink 1.2s ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </div>
  )
}

interface Props {
  selectedVehicle?: Vehicle | null
  selectedVehicleId?: string | null
  inspections?: Inspection[]
  vehicles?: Vehicle[]
  selectedInspectionId?: string | null
}

export default function AIAssistant({
  selectedVehicle,
  selectedVehicleId,
  inspections: propInspections,
  vehicles: propVehicles,
  selectedInspectionId,
}: Props) {
  const allVehicles =
    propVehicles && propVehicles.length > 0 ? propVehicles : defaultVehicles
  const allInspections =
    propInspections && propInspections.length > 0
      ? propInspections
      : defaultInspections

  // Resolve the active vehicle
  const vehicle =
    selectedVehicle ??
    (selectedVehicleId
      ? allVehicles.find((v) => v.id === selectedVehicleId)
      : null) ??
    allVehicles[0] ?? {
      id: "v_fallback",
      make: "Vehicle",
      model: "",
      year: 2024,
      registration: "N/A",
      color: "N/A",
      image: "",
      inspections: [],
      healthScore: 100,
    }

  // Resolve the active inspection for this vehicle
  const vehicleInspections = allInspections.filter(
    (i) => i.vehicleId === vehicle.id,
  )
  const inspection =
    (selectedInspectionId
      ? vehicleInspections.find((i) => i.id === selectedInspectionId)
      : null) ??
    vehicleInspections[0] ??
    (selectedInspectionId
      ? allInspections.find((i) => i.id === selectedInspectionId)
      : null) ??
    allInspections[0]

  const createInitialGreeting = (
    veh: Vehicle,
    insp: Inspection,
  ): ChatMessage => {
    const count = insp?.damages?.length ?? 0
    const costMinK = insp ? Math.round(insp.totalCostMin / 1000) : 0
    const costMaxK = insp ? Math.round(insp.totalCostMax / 1000) : 0
    const damagePhrase =
      count > 0
        ? `detected **${count} ${count === 1 ? "damage" : "damages"}** with an estimated repair range of **₹${costMinK},000–₹${costMaxK},000**`
        : "showed **no detected damages** and the vehicle is in great health"
    return {
      id: `greeting_${veh.id}_${insp?.id ?? "none"}`,
      role: "assistant",
      content: `Hello Alfiya! I'm your AutoInspect AI assistant. I have full context of your **${veh.make} ${veh.model}** (${veh.registration}). The latest inspection on ${insp?.date ?? "record"} ${damagePhrase}. How can I help you understand the results?`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }
  }

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createInitialGreeting(vehicle, inspection),
  ])
  const [input, setInput] = useState("")
  const [typing, setTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  // Update initial greeting when active vehicle or inspection changes
  useEffect(() => {
    setMessages([createInitialGreeting(vehicle, inspection)])
  }, [vehicle.id, inspection?.id])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, typing])

  // Suggested questions dynamically generated for this vehicle and inspection
  const severeDamages = (inspection?.damages ?? []).filter(
    (d) => d.severity === "severe",
  )
  const moderateDamages = (inspection?.damages ?? []).filter(
    (d) => d.severity === "moderate",
  )
  const minorDamages = (inspection?.damages ?? []).filter(
    (d) => d.severity === "minor",
  )
  const firstDamage = inspection?.damages?.[0]

  const dynamicQuestions = [
    `What damage was detected on my ${vehicle.make}?`,
    severeDamages.length > 0
      ? `Why is the ${severeDamages[0].part} severity rated severe?`
      : firstDamage
        ? `What is recommended for the ${firstDamage.part}?`
        : `What is the health status of my ${vehicle.make}?`,
    `How was the repair cost estimated for my ${vehicle.make}?`,
    `What should I prioritize repairing first?`,
    `Is it safe to drive with the detected damages?`,
    `How does this compare to typical ${vehicle.make} repairs?`,
  ]

  const generateAiResponse = (query: string): string => {
    const q = query.toLowerCase()
    const damages = inspection?.damages ?? []

    if (
      q.includes("what damage") ||
      q.includes("detected") ||
      q.includes("summary")
    ) {
      if (damages.length === 0) {
        return `Your **${vehicle.make} ${vehicle.model}** has no detected damages in inspection **#${inspection?.id?.toUpperCase() ?? "CURRENT"}**. The overall health score is **${inspection?.overallScore ?? vehicle.healthScore}/100**.`
      }
      const damageList = damages
        .map(
          (d, idx) =>
            `(${idx + 1}) **${d.part} ${d.type}** — ${d.severity} severity at ${d.confidence}% confidence (${d.recommendation}, est. ₹${d.costMin.toLocaleString()}–₹${d.costMax.toLocaleString()})`,
        )
        .join("\n\n")
      const topIssue =
        severeDamages[0] ?? moderateDamages[0] ?? minorDamages[0]
      return `Your **${vehicle.make} ${vehicle.model}** inspection detected **${damages.length} ${damages.length === 1 ? "damage" : "damages"}**:\n\n${damageList}\n\n${topIssue ? `The most critical item to address is the **${topIssue.part}** (${topIssue.severity}).` : ""}`
    }

    if (
      q.includes("why") &&
      (q.includes("severe") || q.includes("severity") || q.includes("broken"))
    ) {
      const targetDamage = severeDamages[0] ?? damages[0]
      if (targetDamage) {
        return `The **${targetDamage.part} ${targetDamage.type}** was rated **${targetDamage.severity}** because the demo visual analysis detected structural compromise and potential safety/environmental exposure. Damage of this depth requires **${targetDamage.recommendation.toLowerCase()}** to restore factory tolerances and prevent secondary deterioration.`
      }
      return `No severe damages were identified on your **${vehicle.make} ${vehicle.model}**. All components meet regular operational guidelines.`
    }

    if (
      q.includes("prioritize") ||
      q.includes("first") ||
      q.includes("order")
    ) {
      if (damages.length === 0) {
        return `No repairs are currently needed for your **${vehicle.make} ${vehicle.model}**. Keep up with scheduled routine servicing.`
      }
      const sorted = [...severeDamages, ...moderateDamages, ...minorDamages]
      const priorityList = sorted.map((d, i) => {
        const urgency =
          d.severity === "severe"
            ? "Immediate — safety priority"
            : d.severity === "moderate"
              ? "Within 2–4 weeks — avoid paint/part fatigue"
              : "Cosmetic — address at convenience"
        return `**${i + 1}. ${d.part} (${urgency})**: ${d.recommendation}`
      })
      return `Based on inspection data for your **${vehicle.make} ${vehicle.model}**, here is the recommended priority order:\n\n${priorityList.join("\n\n")}`
    }

    if (q.includes("safe") || q.includes("drive")) {
      if (severeDamages.length > 0) {
        return `Caution: The **${severeDamages.map((d) => d.part).join(", ")}** on your **${vehicle.make}** has severe damage. Driving with damaged lighting, structural lenses, or exterior panels can be a safety violation or reduce visibility. We recommend immediate inspection and repair before highway travel.`
      }
      if (moderateDamages.length > 0) {
        return `Yes, your **${vehicle.make} ${vehicle.model}** is generally **safe for local driving** in the short term. The detected issues (${moderateDamages.map((d) => d.part).join(", ")}) are not immediate structural failures, but you should schedule repairs within 30 days to avoid worsening.`
      }
      return `Yes, your **${vehicle.make} ${vehicle.model}** is completely safe to drive. The inspection found no critical mechanical or exterior hazards.`
    }

    if (
      q.includes("cost") ||
      q.includes("estimate") ||
      q.includes("how was")
    ) {
      const minK = Math.round((inspection?.totalCostMin ?? 0) / 1000)
      const maxK = Math.round((inspection?.totalCostMax ?? 0) / 1000)
      return `The repair estimate of **₹${minK},000–₹${maxK},000** for your **${vehicle.make} ${vehicle.model}** is calculated using: (1) **Regional parts & labor benchmarks** in Pune, Maharashtra, (2) **OEM vs certified aftermarket cost factors** for a ${vehicle.year} ${vehicle.make}, (3) **Damage severity multipliers** across the ${damages.length} findings, and (4) **Historical repair averages**. *(Note: This is a demo simulation for preview purposes.)*`
    }

    if (
      q.includes("compare") ||
      q.includes("typical") ||
      q.includes("health")
    ) {
      const score = inspection?.overallScore ?? vehicle.healthScore
      return `Your **${vehicle.make} ${vehicle.model}** currently has an overall health score of **${score}/100**. For a ${vehicle.year} ${vehicle.make}, this is in the ${score >= 85 ? "top tier" : score >= 70 ? "average range" : "below-average range"}. Addressing the detected findings will restore its condition back to 95+.`
    }

    // Default intelligent contextual response
    return `Thank you for asking about your **${vehicle.make} ${vehicle.model}** (${vehicle.registration}). Inspection **#${inspection?.id?.toUpperCase() ?? "CURRENT"}** lists **${damages.length} detected damages** with an estimated repair budget of **₹${((inspection?.totalCostMin ?? 0) / 1000).toFixed(0)}K–₹${((inspection?.totalCostMax ?? 0) / 1000).toFixed(0)}K**. You can ask about damage breakdown, repair priorities, driving safety, or specific part recommendations.`
  }

  const sendMessage = (text: string) => {
    if (!text.trim()) return
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setTyping(true)

    setTimeout(() => {
      const response = generateAiResponse(text)
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      }
      setTyping(false)
      setMessages((prev) => [...prev, aiMsg])
    }, 900)
  }

  const renderContent = (content: string) => {
    const parts = content.split(/\*\*(.*?)\*\*/g)
    return parts.map((part, i) =>
      i % 2 === 1 ? (
        <strong key={i} style={{ color: "#f0f6ff" }}>
          {part}
        </strong>
      ) : (
        part
      ),
    )
  }

  const topPriorityDamage =
    severeDamages[0] ?? moderateDamages[0] ?? minorDamages[0]

  return (
    <div
      className="h-full flex flex-col"
      style={{ height: "calc(100vh - 130px)" }}
    >
      {/* Demo disclaimer banner */}
      <div
        className="mb-4 p-3 rounded-xl flex items-center justify-between gap-3"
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
            DEMO ASSISTANT
          </span>
          <p className="text-xs font-body" style={{ color: "#94a3b8" }}>
            Conversational insights and repair recommendations are simulated demo responses based on inspection templates.
          </p>
        </div>
        <span
          className="text-[10.5px] font-mono-data flex-shrink-0 hidden sm:inline"
          style={{ color: "#4b5d7a" }}
        >
          Vehicle: {vehicle.make} {vehicle.model}
        </span>
      </div>

      <div className="grid lg:grid-cols-[1fr_280px] gap-5 flex-1 min-h-0">
        {/* Chat */}
        <div
          className="flex flex-col rounded-2xl overflow-hidden"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
          }}
        >
          {/* Chat header */}
          <div
            className="flex items-center gap-3 px-5 py-4"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #0ea5e9, #8b5cf6)",
              }}
            >
              <IconZap size={16} className="text-white" />
            </div>
            <div>
              <div className="font-display font-700 text-sm text-white">
                AutoInspect AI Assistant
              </div>
              <div
                className="flex items-center gap-1.5 text-[10.5px] font-mono-data"
                style={{ color: "#22c55e" }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Active Context: {vehicle.make} {vehicle.model}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-600 font-display"
                  style={{
                    background:
                      msg.role === "assistant"
                        ? "linear-gradient(135deg, #0ea5e9, #8b5cf6)"
                        : "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                    color: "#fff",
                    marginTop: 2,
                  }}
                >
                  {msg.role === "assistant" ? "AI" : "AG"}
                </div>
                <div
                  className={`max-w-[85%] ${
                    msg.role === "user" ? "items-end" : "items-start"
                  } flex flex-col gap-1`}
                >
                  <div
                    className="px-4 py-3 rounded-2xl text-sm font-body leading-relaxed whitespace-pre-wrap"
                    style={{
                      background:
                        msg.role === "user"
                          ? "linear-gradient(135deg, #0ea5e9, #06b6d4)"
                          : "rgba(255,255,255,0.04)",
                      color: msg.role === "user" ? "#fff" : "#94a3b8",
                      border:
                        msg.role === "assistant"
                          ? "1px solid rgba(255,255,255,0.06)"
                          : "none",
                      borderRadius:
                        msg.role === "user"
                          ? "20px 6px 20px 20px"
                          : "6px 20px 20px 20px",
                    }}
                  >
                    {renderContent(msg.content)}
                  </div>
                  <span
                    className="text-[9.5px] font-mono-data px-1"
                    style={{ color: "#2d3d55" }}
                  >
                    {msg.timestamp}

                  </span>
                </div>
              </div>
            ))}
            
            {typing && (
              <div className="flex gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-600 font-display"
                  style={{
                    background: "linear-gradient(135deg, #0ea5e9, #8b5cf6)",
                    color: "#fff",
                  }}
                >
                  AI
                </div>
                <div
                  className="rounded-2xl"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "6px 20px 20px 20px",
                  }}
                >
                  <TypingIndicator />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested questions */}
          <div
            className="px-4 py-3 overflow-x-auto"
            style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
          >
            <div className="flex gap-2 pb-1">
              {dynamicQuestions.slice(0, 4).map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-body whitespace-nowrap flex-shrink-0 transition-all cursor-pointer hover:opacity-85"
                  style={{
                    background: "rgba(14,165,233,0.07)",
                    border: "1px solid rgba(14,165,233,0.15)",
                    color: "#38bdf8",
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-4 pt-2">
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-3"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && !e.shiftKey && sendMessage(input)
                }
                placeholder={`Ask about your ${vehicle.make} ${vehicle.model} inspection...`}
                className="flex-1 bg-transparent text-sm font-body outline-none"
                style={{ color: "#f0f6ff" }}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim()}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all disabled:opacity-30 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                }}
              >
                <IconSend size={14} className="text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Context panel */}
        <div className="space-y-4">
          <div
            className="rounded-2xl p-5"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <p
              className="text-[10px] font-mono-data mb-3 tracking-widest"
              style={{ color: "#4b5d7a" }}
            >
              ACTIVE CONTEXT
            </p>
            <div className="space-y-3">
              <div
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{
                  background: "rgba(14,165,233,0.07)",
                  border: "1px solid rgba(14,165,233,0.15)",
                }}
              >
                <IconCar size={16} style={{ color: "#0ea5e9" }} />
                <div>
                  <p className="text-xs font-display font-600 text-white">
                    {vehicle.make} {vehicle.model}
                  </p>
                  <p
                    className="text-[10px] font-mono-data"
                    style={{ color: "#4b5d7a" }}
                  >
                    {vehicle.registration}
                  </p>
                </div>
              </div>
              {[
                {
                  label: "Latest Inspection",
                  value: inspection?.date ?? "N/A",
                },
                {
                  label: "Damages Detected",
                  value: `${inspection?.damages?.length ?? 0} damages`,
                },
                {
                  label: "Estimated Cost",
                  value: `₹${((inspection?.totalCostMin ?? 0) / 1000).toFixed(0)}K–₹${((inspection?.totalCostMax ?? 0) / 1000).toFixed(0)}K`,
                },
                {
                  label: "Vehicle Score",
                  value: `${inspection?.overallScore ?? vehicle.healthScore}/100`,
                },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center">
                  <span
                    className="text-[11px] font-body"
                    style={{ color: "#64748b" }}
                  >
                    {label}
                  </span>
                  <span
                    className="text-[11px] font-mono-data font-600"
                    style={{ color: "#94a3b8" }}
                  >
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl p-5"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <p
              className="text-[10px] font-mono-data mb-3 tracking-widest"
              style={{ color: "#4b5d7a" }}
            >
              MORE QUESTIONS
            </p>
            <div className="space-y-2">
              {dynamicQuestions.slice(4).map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="w-full text-left p-3 rounded-xl text-xs font-body transition-all cursor-pointer hover:bg-white/5"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.05)",
                    color: "#94a3b8",
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl p-4"
            style={{
              background:
                severeDamages.length > 0
                  ? "rgba(239,68,68,0.07)"
                  : moderateDamages.length > 0
                    ? "rgba(249,115,22,0.06)"
                    : "rgba(34,197,94,0.06)",
              border:
                severeDamages.length > 0
                  ? "1px solid rgba(239,68,68,0.2)"
                  : moderateDamages.length > 0
                    ? "1px solid rgba(249,115,22,0.15)"
                    : "1px solid rgba(34,197,94,0.15)",
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <IconAlertTriangle
                size={13}
                style={{
                  color:
                    severeDamages.length > 0
                      ? "#ef4444"
                      : moderateDamages.length > 0
                        ? "#f97316"
                        : "#22c55e",
                }}
              />
              <span
                className="text-[11px] font-600 font-display"
                style={{
                  color:
                    severeDamages.length > 0
                      ? "#ef4444"
                      : moderateDamages.length > 0
                        ? "#f97316"
                        : "#22c55e",
                }}
              >
                {severeDamages.length > 0
                  ? "Priority Alert"
                  : moderateDamages.length > 0
                    ? "Moderate Notice"
                    : "Health Status"}
              </span>
            </div>
            <p
              className="text-[11px] font-body leading-relaxed"
              style={{ color: "#94a3b8" }}
            >
              {topPriorityDamage
                ? `${topPriorityDamage.part} is marked ${topPriorityDamage.severity} — ${topPriorityDamage.recommendation.toLowerCase()}.`
                : "Vehicle has no critical exterior hazards. Normal maintenance advised."}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}


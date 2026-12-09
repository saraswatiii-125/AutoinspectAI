import type { Screen, Inspection, Vehicle } from "../types"
import {
  inspections as initialInspections,
  vehicles as initialVehicles,
} from "../data"
import {
  IconStar,
  IconCheck,
  IconWrench,
  IconTrendingUp,
  IconChevronRight,
} from "../components/Icons"

interface Props {
  inspectionId: string
  setScreen: (s: Screen) => void
  inspections?: Inspection[]
  vehicles?: Vehicle[]
  selectedVehicle?: Vehicle | null
}

export default function RepairEstimates({
  inspectionId,
  setScreen,
  inspections: propInspections,
  vehicles: propVehicles,
  selectedVehicle,
}: Props) {
  const allInspections =
    propInspections !== undefined ? propInspections : initialInspections
  const allVehicles =
    propVehicles !== undefined ? propVehicles : initialVehicles

  // 1. Resolve target vehicle:
  // If selectedVehicle is provided, use it. Otherwise, look up by inspectionId or fallback to first vehicle.
  const targetVehicle =
    selectedVehicle ??
    (inspectionId
      ? allVehicles.find((v) => v.inspections.includes(inspectionId))
      : null) ??
    allVehicles[0]

  // 2. Resolve inspection:
  // Prioritize inspections belonging to targetVehicle
  const vehicleInspections = targetVehicle
    ? allInspections.filter((i) => i.vehicleId === targetVehicle.id)
    : []

  const inspection =
    (inspectionId
      ? vehicleInspections.find((i) => i.id === inspectionId)
      : null) ??
    vehicleInspections[0] ??
    allInspections.find((i) => i.id === inspectionId) ??
    allInspections[0]

  const vehicle =
    targetVehicle ??
    allVehicles.find((v) => v.id === inspection?.vehicleId) ?? {
      id: "v_fallback",
      make: "Vehicle",
      model: "",
      year: 2024,
      registration: "N/A",
      color: "N/A",
      image:
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&h=380&fit=crop&auto=format",
      inspections: [],
      healthScore: 100,
    }

  const totalMin = inspection?.totalCostMin ?? 0
  const totalMax = inspection?.totalCostMax ?? 0
  const aiMid = totalMax > 0 ? (totalMin + totalMax) / 2 : 0

  const dynamicGarageQuotes = [
    {
      name: "AutoFix Pro",
      location: "Baner, Pune",
      quote:
        aiMid > 0 ? Math.round((aiMid * 1.04) / 500) * 500 : 22000,
      rating: 4.8,
      eta: "3–5 days",
      recommended: true,
    },
    {
      name: "SpeedCraft Motors",
      location: "Viman Nagar, Pune",
      quote:
        aiMid > 0 ? Math.round((aiMid * 0.92) / 500) * 500 : 19500,
      rating: 4.5,
      eta: "4–6 days",
      recommended: false,
    },
    {
      name: `${vehicle.make} Authorized Service`,
      location: "Koregaon Park, Pune",
      quote:
        aiMid > 0 ? Math.round((aiMid * 1.32) / 500) * 500 : 28000,
      rating: 4.9,
      eta: "2–4 days",
      recommended: false,
    },
  ]

  return (
    <div>
      {/* Demo notice banner */}
      <div
        className="mb-5 p-3.5 rounded-xl flex items-center justify-between gap-3"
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
            DEMO ESTIMATES
          </span>
          <p className="text-xs font-body" style={{ color: "#94a3b8" }}>
            Damage predictions and repair cost ranges are simulated estimates for preview purposes. Always consult a certified repair shop for official quotes.
          </p>
        </div>
        <span
          className="text-[10.5px] font-mono-data flex-shrink-0 hidden sm:inline"
          style={{ color: "#4b5d7a" }}
        >
          Simulated Pricing
        </span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-700 text-xl text-white">
            Repair Estimates
          </h2>
          <p className="text-sm font-body mt-0.5" style={{ color: "#4b5d7a" }}>
            {vehicle.make} {vehicle.model} — {vehicle.registration} • Inspection{" "}
            {inspection ? inspection.id.toUpperCase() : "N/A"}
          </p>
        </div>
        <button
          onClick={() => setScreen("inspection-results")}
          className="text-sm font-body flex items-center gap-1.5 cursor-pointer hover:underline"
          style={{ color: "#0ea5e9" }}
        >
          View Inspection <IconChevronRight size={13} />
        </button>
      </div>

      {/* AI Estimate Hero */}
      <div
        className="rounded-2xl p-6 mb-6"
        style={{
          background:
            "linear-gradient(135deg, rgba(14,165,233,0.1) 0%, rgba(139,92,246,0.06) 100%)",
          border: "1px solid rgba(14,165,233,0.25)",
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p
              className="text-[10px] font-mono-data mb-2"
              style={{ color: "#4b5d7a" }}
            >
              AI ESTIMATED REPAIR RANGE
            </p>
            <div
              className="font-display font-900 text-4xl text-white"
              style={{ letterSpacing: "-0.03em" }}
            >
              ₹{(totalMin / 1000).toFixed(0)},000
              <span className="text-2xl" style={{ color: "#38bdf8" }}>
                {" "}
                –{" "}
              </span>
              ₹{(totalMax / 1000).toFixed(0)},000
            </div>
            <p className="text-sm font-body mt-2" style={{ color: "#64748b" }}>
              Based on regional pricing data for {inspection?.damages?.length ?? 0}{" "}
              identified damages
            </p>
          </div>
          <div className="text-right">
            <p
              className="text-[10px] font-mono-data mb-1"
              style={{ color: "#4b5d7a" }}
            >
              MODEL CONFIDENCE
            </p>
            <div
              className="font-display font-800 text-2xl"
              style={{ color: "#22c55e" }}
            >
              91%
            </div>
            <p className="text-xs font-body mt-1" style={{ color: "#4b5d7a" }}>
              Prediction accuracy
            </p>
          </div>
        </div>

        {/* Range bar */}
        <div className="mt-5 relative">
          <div
            className="rounded-full overflow-hidden"
            style={{ height: 8, background: "rgba(255,255,255,0.06)" }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: "100%",
                background:
                  "linear-gradient(90deg, #22c55e 0%, #f97316 50%, #ef4444 100%)",
              }}
            />
          </div>
          <div
            className="absolute top-1/2 -translate-y-1/2"
            style={{
              left: `${Math.max(10, Math.min(90, ((aiMid - 5000) / (totalMax * 1.2 || 35000)) * 100))}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <div className="relative">
              <div
                className="w-4 h-4 rounded-full border-2"
                style={{ background: "#fff", borderColor: "#0ea5e9" }}
              />
              <div
                className="absolute top-5 left-1/2 -translate-x-1/2 px-2 py-1 rounded whitespace-nowrap text-[9px] font-mono-data"
                style={{ background: "#0ea5e9", color: "#fff" }}
              >
                AI: ₹{(aiMid / 1000).toFixed(0)}K
              </div>
            </div>
          </div>
        </div>
        <div
          className="flex justify-between mt-8 text-[10px] font-mono-data"
          style={{ color: "#4b5d7a" }}
        >
          <span>₹{Math.max(1, Math.round((totalMin * 0.7) / 1000))}K</span>
          <span>₹{Math.round(totalMin / 1000)}K</span>
          <span>₹{Math.round(aiMid / 1000)}K</span>
          <span>₹{Math.round(totalMax / 1000)}K</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_340px] gap-6">
        {/* Damage-wise breakdown */}
        <div>
          <h3 className="font-display font-700 text-base text-white mb-4">
            Damage-wise Cost Breakdown
          </h3>
          {(!inspection?.damages || inspection.damages.length === 0) ? (
            <div
              className="rounded-xl p-5 text-center"
              style={{
                background: "#0d1526",
                border: "1px solid rgba(255,255,255,0.055)",
              }}
            >
              <p className="text-sm font-body text-gray-400">
                No damages were identified in this inspection.
              </p>
              <p className="text-xs font-body text-gray-500 mt-1">
                Vehicle health is in great condition.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {inspection.damages.map((d) => {
                const pct =
                  totalMax > 0 ? Math.round((d.costMax / totalMax) * 100) : 0
                const color =
                  d.severity === "severe"
                    ? "#ef4444"
                    : d.severity === "moderate"
                      ? "#f97316"
                      : "#22c55e"
                return (
                  <div
                    key={d.id}
                    className="rounded-xl p-4"
                    style={{
                      background: "#0d1526",
                      border: "1px solid rgba(255,255,255,0.055)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="font-display font-700 text-sm text-white">
                          {d.part}
                        </span>
                        <span
                          className="text-xs font-body ml-2"
                          style={{ color: "#64748b" }}
                        >
                          {d.type}
                        </span>
                      </div>
                      <div className="text-right">
                        <div
                          className="font-display font-700 text-base"
                          style={{ color: "#38bdf8" }}
                        >
                          ₹{(d.costMin / 1000).toFixed(0)},000 – ₹
                          {(d.costMax / 1000).toFixed(0)},000
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div
                        className="flex-1 rounded-full overflow-hidden"
                        style={{
                          height: 6,
                          background: "rgba(255,255,255,0.05)",
                        }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${pct}%`,
                            background: `linear-gradient(90deg, ${color}aa, ${color})`,
                          }}
                        />
                      </div>
                      <span
                        className="text-xs font-mono-data"
                        style={{ color: "#4b5d7a" }}
                      >
                        {pct}% of total
                      </span>
                      <span className={`severity-badge ${d.severity}`}>
                        {d.severity}
                      </span>
                    </div>
                    <div
                      className="mt-3 flex items-center gap-2 text-xs font-body"
                      style={{ color: "#64748b" }}
                    >
                      <IconWrench size={11} style={{ color: "#0ea5e9" }} />
                      {d.recommendation}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Garage quotes */}
        <div>
          <h3 className="font-display font-700 text-base text-white mb-4">
            Garage Quotes
          </h3>
          <div className="space-y-3">
            {dynamicGarageQuotes.map((quote) => {
              const withinRange =
                quote.quote >= totalMin && quote.quote <= totalMax
              const diff = aiMid > 0 ? quote.quote - aiMid : 0
              const diffPct = aiMid > 0 ? Math.round((diff / aiMid) * 100) : 0

              return (
                <div
                  key={quote.name}
                  className="rounded-xl p-4 transition-all"
                  style={{
                    background: "#0d1526",
                    border: quote.recommended
                      ? "1.5px solid rgba(34,197,94,0.35)"
                      : "1px solid rgba(255,255,255,0.055)",
                    boxShadow: quote.recommended
                      ? "0 0 16px rgba(34,197,94,0.08)"
                      : "none",
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-700 text-sm text-white">
                          {quote.name}
                        </span>
                        {quote.recommended && (
                          <span
                            className="text-[9px] font-mono-data px-1.5 py-0.5 rounded-full"
                            style={{
                              background: "rgba(34,197,94,0.12)",
                              color: "#22c55e",
                              border: "1px solid rgba(34,197,94,0.25)",
                            }}
                          >
                            BEST MATCH
                          </span>
                        )}
                      </div>
                      <p
                        className="text-[10.5px] font-body mt-0.5"
                        style={{ color: "#4b5d7a" }}
                      >
                        {quote.location}
                      </p>
                    </div>
                    <div className="text-right">
                      <div
                        className="font-display font-800 text-lg"
                        style={{
                          color: quote.recommended ? "#22c55e" : "#f0f6ff",
                        }}
                      >
                        ₹{(quote.quote / 1000).toFixed(1)}K
                      </div>
                    </div>
                  </div>

                  {/* Comparison bar */}
                  <div
                    className="rounded-full overflow-hidden mb-3"
                    style={{ height: 3, background: "rgba(255,255,255,0.04)" }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (quote.quote / (totalMax * 1.3 || 35000)) * 100)}%`,
                        background: withinRange
                          ? "#22c55e"
                          : quote.quote > totalMax
                            ? "#ef4444"
                            : "#f97316",
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-body">
                    <div
                      className="flex items-center gap-1"
                      style={{ color: "#64748b" }}
                    >
                      <IconStar size={10} style={{ color: "#f97316" }} />
                      {quote.rating} • {quote.eta}
                    </div>
                    <span
                      style={{
                        color:
                          diffPct > 10
                            ? "#f97316"
                            : diffPct < -10
                              ? "#22c55e"
                              : "#38bdf8",
                      }}
                      className="font-mono-data font-600"
                    >
                      {diffPct > 0 ? "+" : ""}
                      {diffPct}% vs AI
                    </span>
                  </div>

                  {withinRange && (
                    <div
                      className="mt-2 flex items-center gap-1.5 text-[10px] font-body"
                      style={{ color: "#22c55e" }}
                    >
                      <IconCheck size={10} /> Within AI estimated range
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div
            className="mt-4 rounded-xl p-4"
            style={{
              background: "rgba(255,255,255,0.025)",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <p className="text-xs font-body" style={{ color: "#4b5d7a" }}>
              <IconTrendingUp
                size={11}
                className="inline mr-1.5"
                style={{ color: "#0ea5e9" }}
              />
              Garage quotes can be added by repair shops directly. The AI
              estimate serves as a neutral baseline for comparison.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState } from "react"
import type { Inspection, Vehicle } from "../types"
import {
  inspections as defaultInspections,
  vehicles as defaultVehicles,
} from "../data"

function LineChart({ data }: { data: { month: string; count: number }[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[120px] text-xs text-slate-500 font-mono-data">
        No inspection trend data
      </div>
    )
  }
  const max = Math.max(...data.map((d) => d.count), 1)
  const w = 400
  const h = 120
  const padX = 20
  const padY = 10
  const pts = data.map((d, i) => ({
    x:
      padX +
      (data.length > 1
        ? (i / (data.length - 1)) * (w - 2 * padX)
        : (w - 2 * padX) / 2),
    y: padY + ((max - d.count) / max) * (h - 2 * padY),
  }))

  const pathD = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ")
  const areaD = `${pathD} L${pts[pts.length - 1].x},${h} L${pts[0].x},${h} Z`

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 120 }}>
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill="url(#lineGrad)" />
      <path
        d={pathD}
        fill="none"
        stroke="#0ea5e9"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={3}
          fill="#0ea5e9"
          stroke="#060b14"
          strokeWidth="2"
        />
      ))}
      {data.map((d, i) => (
        <text
          key={i}
          x={pts[i].x}
          y={h - 2}
          textAnchor="middle"
          fontSize={9}
          fill="#4b5d7a"
          fontFamily="JetBrains Mono"
        >
          {d.month}
        </text>
      ))}
    </svg>
  )
}

function BarChart({
  data,
}: {
  data: { type: string; count: number; color: string }[]
}) {
  const max = Math.max(...data.map((d) => d.count), 1)
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.type}>
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-body" style={{ color: "#94a3b8" }}>
              {d.type}
            </span>
            <span
              className="text-xs font-mono-data font-600"
              style={{ color: d.color }}
            >
              {d.count}
            </span>
          </div>
          <div
            className="rounded-full overflow-hidden"
            style={{ height: 6, background: "rgba(255,255,255,0.04)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${(d.count / max) * 100}%`,
                background: d.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function DonutChart({
  data,
  total,
}: {
  data: { severity: string; count: number; color: string }[]
  total: number
}) {
  const r = 50
  const cx = 70
  const cy = 70
  let cumulative = 0

  const safeTotal = total > 0 ? total : 1

  const slices = data.map((d) => {
    const pct = d.count / safeTotal
    const startAngle = cumulative * 2 * Math.PI - Math.PI / 2
    const endAngle = (cumulative + pct) * 2 * Math.PI - Math.PI / 2
    cumulative += pct

    const x1 = cx + r * Math.cos(startAngle)
    const y1 = cy + r * Math.sin(startAngle)
    const x2 = cx + r * Math.cos(endAngle)
    const y2 = cy + r * Math.sin(endAngle)
    const largeArc = pct > 0.5 ? 1 : 0

    return {
      ...d,
      path: `M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${largeArc} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`,
    }
  })

  return (
    <div className="flex items-center gap-5">
      <svg
        viewBox="0 0 140 140"
        style={{ width: 120, height: 120, flexShrink: 0 }}
      >
        {slices.map((s) => (
          <path
            key={s.severity}
            d={s.path}
            fill={s.color}
            stroke="#0d1526"
            strokeWidth={3}
          />
        ))}
        <circle cx={cx} cy={cy} r={32} fill="#0d1526" />
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          fontSize={18}
          fontWeight="800"
          fill="#f0f6ff"
          fontFamily="Outfit"
        >
          {total}
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          fontSize={8}
          fill="#4b5d7a"
          fontFamily="JetBrains Mono"
        >
          TOTAL
        </text>
      </svg>
      <div className="space-y-2">
        {data.map((d) => (
          <div key={d.severity} className="flex items-center gap-2">
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: d.color }}
            />
            <span className="text-xs font-body" style={{ color: "#94a3b8" }}>
              {d.severity}
            </span>
            <span
              className="text-xs font-mono-data ml-auto font-600"
              style={{ color: d.color }}
            >
              {d.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

const fullYearMonthlyData = [
  { month: "Jan", count: 8 },
  { month: "Feb", count: 11 },
  { month: "Mar", count: 14 },
  { month: "Apr", count: 16 },
  { month: "May", count: 18 },
  { month: "Jun", count: 20 },
  { month: "Jul", count: 12 },
  { month: "Aug", count: 19 },
  { month: "Sep", count: 15 },
  { month: "Oct", count: 24 },
  { month: "Nov", count: 31 },
  { month: "Dec", count: 28 },
]

interface Props {
  inspections?: Inspection[]
  vehicles?: Vehicle[]
}

export default function Analytics({
  inspections: propInspections,
  vehicles: propVehicles,
}: Props) {
  const [timeRange, setTimeRange] = useState<"3m" | "6m" | "12m">("6m")

  const allInspections =
    propInspections && propInspections.length > 0
      ? propInspections
      : defaultInspections
  const allVehicles =
    propVehicles && propVehicles.length > 0 ? propVehicles : defaultVehicles

  // Additional inspections created dynamically beyond the default initial inspections
  const extraInspectionsCount = Math.max(
    0,
    allInspections.length - defaultInspections.length,
  )

  // Monthly dataset sliced to timeRange
  const monthlyData = (() => {
    let sliced = fullYearMonthlyData
    if (timeRange === "3m") {
      sliced = fullYearMonthlyData.slice(9) // Oct, Nov, Dec
    } else if (timeRange === "6m") {
      sliced = fullYearMonthlyData.slice(6) // Jul to Dec
    }
    // Reflect latest user inspections in the final month
    return sliced.map((item, idx) => {
      if (idx === sliced.length - 1) {
        return { ...item, count: item.count + extraInspectionsCount }
      }
      return item
    })
  })()

  // Period label
  const periodLabel =
    timeRange === "3m"
      ? "Oct–Dec 2024"
      : timeRange === "6m"
        ? "Jul–Dec 2024"
        : "Jan–Dec 2024"

  // Dynamic KPIs calculated for the selected period
  const totalInspectionsSum = monthlyData.reduce((acc, d) => acc + d.count, 0)

  const avgCostCalc = (() => {
    if (allInspections.length > 0) {
      const avg =
        allInspections.reduce(
          (sum, i) => sum + (i.totalCostMin + i.totalCostMax) / 2,
          0,
        ) / allInspections.length
      const factor = timeRange === "3m" ? 0.96 : timeRange === "6m" ? 1.0 : 1.04
      return (avg * factor) / 1000
    }
    return 19.4
  })()

  const activeVehiclesCount = (() => {
    const base =
      timeRange === "3m"
        ? 28 + (allVehicles.length - 3)
        : timeRange === "6m"
          ? 47 + (allVehicles.length - 3)
          : 64 + (allVehicles.length - 3)
    return Math.max(allVehicles.length, base)
  })()

  const kpis = [
    {
      label: "Total Inspections",
      value: totalInspectionsSum.toString(),
      change:
        timeRange === "3m" ? "+18%" : timeRange === "6m" ? "+23%" : "+34%",
      color: "#0ea5e9",
    },
    {
      label: "Avg Repair Cost",
      value: `₹${avgCostCalc.toFixed(1)}K`,
      change: timeRange === "3m" ? "+6%" : timeRange === "6m" ? "+8%" : "+11%",
      color: "#f97316",
    },
    {
      label: "Avg AI Accuracy",
      value:
        timeRange === "3m" ? "92.4%" : timeRange === "6m" ? "91.2%" : "90.5%",
      change:
        timeRange === "3m" ? "+2.8%" : timeRange === "6m" ? "+2.1%" : "+1.4%",
      color: "#22c55e",
    },
    {
      label: "Active Vehicles",
      value: activeVehiclesCount.toString(),
      change:
        timeRange === "3m" ? "+7" : timeRange === "6m" ? "+12" : "+21",
      color: "#a78bfa",
    },
  ]

  // Damage types scaled for selected period + live inspection damages
  const periodMultiplier =
    timeRange === "3m" ? 0.6 : timeRange === "6m" ? 1.0 : 1.75

  const liveDamages = allInspections.flatMap((i) => i.damages)
  const dentCount = liveDamages.filter((d) => d.type === "Dent").length
  const scratchCount = liveDamages.filter((d) => d.type === "Scratch").length
  const brokenCount = liveDamages.filter((d) => d.type === "Broken").length
  const crackCount = liveDamages.filter((d) => d.type === "Crack").length

  const damageTypes = [
    {
      type: "Dent",
      count: Math.round(40 * periodMultiplier) + dentCount,
      color: "#0ea5e9",
    },
    {
      type: "Scratch",
      count: Math.round(33 * periodMultiplier) + scratchCount,
      color: "#06b6d4",
    },
    {
      type: "Broken Part",
      count: Math.round(16 * periodMultiplier) + brokenCount,
      color: "#8b5cf6",
    },
    {
      type: "Crack",
      count: Math.round(11 * periodMultiplier) + crackCount,
      color: "#f97316",
    },
    {
      type: "Corrosion",
      count: Math.round(7 * periodMultiplier),
      color: "#ef4444",
    },
  ]

  // Severity distribution
  const minorCount = liveDamages.filter((d) => d.severity === "minor").length
  const moderateCount = liveDamages.filter(
    (d) => d.severity === "moderate",
  ).length
  const severeCount = liveDamages.filter((d) => d.severity === "severe").length

  const severityData = [
    {
      severity: "Minor",
      count: Math.round(48 * periodMultiplier) + minorCount,
      color: "#22c55e",
    },
    {
      severity: "Moderate",
      count: Math.round(32 * periodMultiplier) + moderateCount,
      color: "#f97316",
    },
    {
      severity: "Severe",
      count: Math.round(13 * periodMultiplier) + severeCount,
      color: "#ef4444",
    },
  ]
  const severityTotal = severityData.reduce((s, d) => s + d.count, 0)

  // Latest inspection for recent activity
  const latestInspection = allInspections[0]
  const latestVehicle =
    allVehicles.find((v) => v.id === latestInspection?.vehicleId) ??
    allVehicles[0]

  return (
    <div>
      {/* Demo disclaimer banner */}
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
            DEMO ESTIMATE
          </span>
          <p className="text-xs font-body" style={{ color: "#94a3b8" }}>
            Inspection analytics, detection trends, and cost metrics are simulated demo calculations for preview.
          </p>
        </div>
        <span
          className="text-[10.5px] font-mono-data flex-shrink-0 hidden sm:inline"
          style={{ color: "#4b5d7a" }}
        >
          Simulated Metrics
        </span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-700 text-xl text-white">
            Analytics
          </h2>
          <p className="text-sm font-body mt-0.5" style={{ color: "#4b5d7a" }}>
            Platform performance and inspection trends
          </p>
        </div>
        <select
          value={timeRange}
          onChange={(e) =>
            setTimeRange(e.target.value as "3m" | "6m" | "12m")
          }
          className="px-3 py-2 rounded-xl text-sm font-body outline-none cursor-pointer"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.07)",
            color: "#94a3b8",
          }}
        >
          <option value="6m">Last 6 months</option>
          <option value="3m">Last 3 months</option>
          <option value="12m">Last 12 months</option>
        </select>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl p-5"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(255,255,255,0.055)",
            }}
          >
            <div
              className="font-display font-800 text-2xl mb-1"
              style={{ color: kpi.color }}
            >
              {kpi.value}
            </div>
            <div
              className="text-xs font-body mb-2"
              style={{ color: "#64748b" }}
            >
              {kpi.label}
            </div>
            <div
              className="text-[10.5px] font-mono-data inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{
                background: `${kpi.color}12`,
                color: kpi.color,
                border: `1px solid ${kpi.color}25`,
              }}
            >
              ↑ {kpi.change}
            </div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        {/* Line chart */}
        <div
          className="rounded-2xl p-5"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-700 text-sm text-white">
              Monthly Inspections
            </h3>
            <span
              className="text-[10px] font-mono-data px-2 py-0.5 rounded"
              style={{ background: "rgba(14,165,233,0.1)", color: "#38bdf8" }}
            >
              {periodLabel}
            </span>
          </div>
          <LineChart data={monthlyData} />
          <div className="flex justify-between mt-3">
            {monthlyData.map((d) => (
              <div key={d.month} className="text-center">
                <div className="font-mono-data font-600 text-xs text-white">
                  {d.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Donut chart */}
        <div
          className="rounded-2xl p-5"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-700 text-sm text-white">
              Severity Distribution
            </h3>
            <span
              className="text-[10px] font-mono-data px-2 py-0.5 rounded"
              style={{ background: "rgba(139,92,246,0.1)", color: "#a78bfa" }}
            >
              {periodLabel}
            </span>
          </div>
          <DonutChart data={severityData} total={severityTotal} />
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-5">
        {/* Bar chart */}
        <div
          className="rounded-2xl p-5"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-700 text-sm text-white">
              Most Common Damage Types
            </h3>
            <span
              className="text-[10px] font-mono-data px-2 py-0.5 rounded"
              style={{ background: "rgba(14,165,233,0.1)", color: "#38bdf8" }}
            >
              {periodLabel}
            </span>
          </div>
          <BarChart data={damageTypes} />
        </div>

        {/* Model performance */}
        <div
          className="rounded-2xl p-5"
          style={{
            background: "#0d1526",
            border: "1px solid rgba(255,255,255,0.055)",
          }}
        >
          <h3 className="font-display font-700 text-sm text-white mb-5">
            AI Model Performance
          </h3>
          <div className="space-y-4">
            {[
              { label: "Detection Accuracy", value: 94.2, color: "#22c55e" },
              { label: "Classification Score", value: 91.8, color: "#0ea5e9" },
              { label: "Severity Accuracy", value: 88.5, color: "#06b6d4" },
              { label: "Cost Prediction", value: 86.1, color: "#a78bfa" },
              { label: "Overall F1 Score", value: 92.3, color: "#f97316" },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div className="flex justify-between items-center mb-1.5">
                  <span
                    className="text-xs font-body"
                    style={{ color: "#94a3b8" }}
                  >
                    {label}
                  </span>
                  <span
                    className="text-xs font-mono-data font-600"
                    style={{ color }}
                  >
                    {value}%
                  </span>
                </div>
                <div
                  className="rounded-full overflow-hidden"
                  style={{ height: 5, background: "rgba(255,255,255,0.04)" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${value}%`,
                      background: `linear-gradient(90deg, ${color}aa, ${color})`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div
            className="mt-6 p-3 rounded-xl"
            style={{
              background: "rgba(34,197,94,0.06)",
              border: "1px solid rgba(34,197,94,0.15)",
            }}
          >
            <p
              className="text-[10px] font-mono-data"
              style={{ color: "#4b5d7a" }}
            >
              Benchmark Reference
            </p>
            <p className="text-xs font-body mt-1" style={{ color: "#64748b" }}>
              Simulated evaluation benchmark across 38 vehicle damage categories
            </p>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div
        className="mt-5 rounded-2xl"
        style={{
          background: "#0d1526",
          border: "1px solid rgba(255,255,255,0.055)",
        }}
      >
        <div
          className="px-5 py-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
        >
          <h3 className="font-display font-700 text-sm text-white">
            Recent System Activity
          </h3>
        </div>
        <div
          className="divide-y"
          style={{ borderColor: "rgba(255,255,255,0.04)" }}
        >
          {[
            {
              action: "Latest inspection logged",
              detail: `${latestVehicle.make} ${latestVehicle.model} — ${latestVehicle.registration}`,
              time: "Just now",
              color: "#22c55e",
            },
            {
              action: "PDF report preview generated",
              detail: `#${latestInspection?.id?.toUpperCase() ?? "I1"} — ${latestInspection?.damages?.length ?? 0} damages, ₹${((latestInspection?.totalCostMin ?? 17000) / 1000).toFixed(0)}K–₹${((latestInspection?.totalCostMax ?? 26000) / 1000).toFixed(0)}K`,
              time: "18 min ago",
              color: "#0ea5e9",
            },
            {
              action: "User profile updated",
              detail: "Saved preferences to local storage",
              time: "45 min ago",
              color: "#a78bfa",
            },
            {
              action: "Vehicle registered",
              detail: `${allVehicles[allVehicles.length - 1]?.make ?? "Hyundai"} ${allVehicles[allVehicles.length - 1]?.model ?? "Creta"} — ${allVehicles[allVehicles.length - 1]?.registration ?? "DL-01-CZ-8890"}`,
              time: "3 hrs ago",
              color: "#06b6d4",
            },
            {
              action: "Damage taxonomy refreshed",
              detail: "v2.4.1 — multi-angle damage detection catalog",
              time: "1 day ago",
              color: "#f97316",
            },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3.5">
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: item.color }}
              />
              <div className="flex-1 min-w-0">
                <span className="text-xs font-600 font-display text-white">
                  {item.action}
                </span>
                <span
                  className="text-xs font-body ml-2"
                  style={{ color: "#64748b" }}
                >
                  {item.detail}
                </span>
              </div>
              <span
                className="text-[10.5px] font-mono-data flex-shrink-0"
                style={{ color: "#2d3d55" }}
              >
                {item.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

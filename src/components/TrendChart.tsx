import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine,
} from "recharts"
import { format } from "date-fns"
import type { TrendPoint } from "../types"

const COLORS = [
  "#06b6d4", "#34d399", "#8b5cf6", "#fbbf24",
  "#f87171", "#60a5fa", "#fb923c", "#a3e635",
]

export interface TrendSeries {
  key: string
  label: string
  data: TrendPoint[]
  unit?: string
}

interface Props {
  series: TrendSeries[]
  height?: number
  showMinMax?: boolean
}

type MergedPoint = { bucket: number } & Record<string, number>

function mergeSeries(series: TrendSeries[]): MergedPoint[] {
  const map = new Map<number, MergedPoint>()
  for (const s of series) {
    for (const pt of s.data) {
      const t = new Date(pt.bucket).getTime()
      const existing = map.get(t) ?? { bucket: t }
      existing[s.key]                = pt.avg_val
      existing[`${s.key}_min`]       = pt.min_val
      existing[`${s.key}_max`]       = pt.max_val
      map.set(t, existing as MergedPoint)
    }
  }
  return Array.from(map.values()).sort((a, b) => a.bucket - b.bucket)
}

function formatTick(ts: number): string {
  return format(new Date(ts), "HH:mm")
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-of-panel border border-of-border-hi rounded-lg p-3 text-xs shadow-xl min-w-[140px]">
      <p className="text-slate-400 mb-2">{format(new Date(label), "dd/MM HH:mm:ss")}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex justify-between gap-4 mb-1">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="font-mono text-white">{typeof p.value === "number" ? p.value.toFixed(2) : "—"}</span>
        </div>
      ))}
    </div>
  )
}

export default function TrendChart({ series, height = 320, showMinMax = false }: Props) {
  const merged = mergeSeries(series)

  if (!merged.length) {
    return (
      <div className="flex items-center justify-center text-slate-500 text-sm" style={{ height }}>
        Sem dados no período selecionado
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={merged} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis
          dataKey="bucket"
          type="number"
          scale="time"
          domain={["auto", "auto"]}
          tickFormatter={formatTick}
          tick={{ fontSize: 11, fill: "#64748b" }}
          axisLine={{ stroke: "#132540" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#64748b" }}
          axisLine={false}
          tickLine={false}
          width={48}
        />
        <Tooltip content={<CustomTooltip />} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />}

        {series.map((s, i) => {
          const color = COLORS[i % COLORS.length]
          return (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={color}
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3, fill: color }}
              connectNulls
            />
          )
        })}
      </LineChart>
    </ResponsiveContainer>
  )
}

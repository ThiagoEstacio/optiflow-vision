import { useEffect, useState } from "react"
import { Activity, Cpu, Database, TrendingUp, AlertTriangle, RefreshCw } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { historianApi } from "../api/historian"
import { gatewayApi } from "../api/gateway"
import QualityBadge from "../components/QualityBadge"
import type { TagMeta, GatewayDevice } from "../types"

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  icon: React.ReactNode
  accent?: "cyan" | "emerald" | "amber" | "red"
}

function StatCard({ label, value, sub, icon, accent = "cyan" }: StatCardProps) {
  const accentCls = {
    cyan:    "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    amber:   "text-amber-400 bg-amber-500/10 border-amber-500/20",
    red:     "text-red-400 bg-red-500/10 border-red-500/20",
  }[accent]

  return (
    <div className="of-stat-card">
      <div className="flex items-start justify-between">
        <span className="of-label">{label}</span>
        <span className={`p-1.5 rounded-lg border ${accentCls}`}>{icon}</span>
      </div>
      <span className="text-2xl font-semibold text-white tabular-nums">{value}</span>
      {sub && <span className="text-xs text-slate-500">{sub}</span>}
    </div>
  )
}

export default function Dashboard() {
  const [tags, setTags]       = useState<TagMeta[]>([])
  const [devices, setDevices] = useState<GatewayDevice[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(new Date())

  const load = async () => {
    setLoading(true)
    try {
      const [t, d] = await Promise.allSettled([
        historianApi.getTags(),
        gatewayApi.getDevices(),
      ])
      if (t.status === "fulfilled") setTags(t.value)
      if (d.status === "fulfilled") setDevices(d.value)
      setLastUpdate(new Date())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const id = setInterval(load, 15_000)
    return () => clearInterval(id)
  }, [])

  const goodTags  = tags.filter(t => t.last_val !== null)
  const protocols = [...new Set(devices.map(d => d.protocol))]

  // Últimas 10 leituras recentes ordenadas por timestamp
  const recent = [...tags]
    .filter(t => t.last_ts)
    .sort((a, b) => new Date(b.last_ts!).getTime() - new Date(a.last_ts!).getTime())
    .slice(0, 10)

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-of-border">
        <div>
          <h1 className="text-lg font-semibold text-white">Dashboard</h1>
          <p className="text-xs text-slate-500">Visão geral do processo industrial</p>
        </div>
        <button onClick={load} className="of-btn" disabled={loading}>
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Atualizar
        </button>
      </div>

      <div className="flex-1 p-6 space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Dispositivos"
            value={devices.length}
            sub={`${protocols.join(", ") || "—"}`}
            icon={<Cpu size={14} />}
            accent="cyan"
          />
          <StatCard
            label="Tags ativos"
            value={goodTags.length}
            sub={`de ${tags.length} total`}
            icon={<Database size={14} />}
            accent="emerald"
          />
          <StatCard
            label="Protocolos"
            value={protocols.length}
            sub={protocols.slice(0, 3).join(" · ") || "—"}
            icon={<Activity size={14} />}
            accent="cyan"
          />
          <StatCard
            label="Última leitura"
            value={recent[0]?.last_ts
              ? formatDistanceToNow(new Date(recent[0].last_ts), { locale: ptBR, addSuffix: true })
              : "—"}
            icon={<TrendingUp size={14} />}
            accent="emerald"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Últimas leituras */}
          <div className="of-panel">
            <div className="flex items-center justify-between px-4 py-3 border-b border-of-border">
              <span className="text-sm font-medium text-slate-300">Últimas Leituras</span>
              <span className="text-xs text-slate-500">{recent.length} tags</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="of-th">Dispositivo</th>
                    <th className="of-th">Tag</th>
                    <th className="of-th text-right">Valor</th>
                    <th className="of-th">Qualidade</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map(tag => (
                    <tr key={`${tag.device_id}.${tag.tag_id}`} className="hover:bg-of-muted/30 transition-colors">
                      <td className="of-td">
                        <div className="text-xs text-slate-400">{tag.device_id}</div>
                        <div className="text-xs text-slate-500">{tag.device_type}</div>
                      </td>
                      <td className="of-td font-mono text-xs text-cyan-300">{tag.tag_id}</td>
                      <td className="of-td text-right">
                        <span className="font-mono text-white">
                          {tag.last_val?.toFixed(2) ?? "—"}
                        </span>
                        {tag.unit && <span className="text-slate-500 ml-1 text-xs">{tag.unit}</span>}
                      </td>
                      <td className="of-td">
                        <QualityBadge quality="good" />
                      </td>
                    </tr>
                  ))}
                  {!recent.length && (
                    <tr>
                      <td colSpan={4} className="of-td text-center text-slate-500 py-8">
                        Nenhuma leitura disponível
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Status dos dispositivos */}
          <div className="of-panel">
            <div className="flex items-center justify-between px-4 py-3 border-b border-of-border">
              <span className="text-sm font-medium text-slate-300">Dispositivos</span>
              <span className="text-xs text-slate-500">{devices.length} registrados</span>
            </div>
            <div className="divide-y divide-of-border">
              {devices.map(dev => (
                <div key={dev.device_id} className="flex items-center justify-between px-4 py-3 hover:bg-of-muted/30">
                  <div>
                    <div className="text-sm text-white">{dev.device_id}</div>
                    <div className="text-xs text-slate-500">{dev.device_type} · {dev.endpoint}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 font-mono uppercase">{dev.protocol}</span>
                    <span className="flex items-center gap-1 text-xs text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-slow" />
                      Online
                    </span>
                  </div>
                </div>
              ))}
              {!devices.length && (
                <div className="px-4 py-8 text-center text-sm text-slate-500">
                  Gateway não acessível ou sem dispositivos registrados
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from "react"
import { Cpu, RefreshCw, Wifi, WifiOff, Tag } from "lucide-react"
import { gatewayApi } from "../api/gateway"
import type { GatewayDevice } from "../types"
import clsx from "clsx"

const PROTOCOL_COLOR: Record<string, string> = {
  mqtt:     "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  opcua:    "text-violet-400 bg-violet-500/10 border-violet-500/20",
  modbus:   "text-amber-400 bg-amber-500/10 border-amber-500/20",
  s7:       "text-blue-400 bg-blue-500/10 border-blue-500/20",
  enip:     "text-orange-400 bg-orange-500/10 border-orange-500/20",
  simulator:"text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
}

export default function DeviceStatus() {
  const [devices, setDevices] = useState<GatewayDevice[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [gatewayOk, setGatewayOk] = useState<boolean | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const d = await gatewayApi.getDevices()
      setDevices(d)
      setGatewayOk(true)
    } catch {
      setGatewayOk(false)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const id = setInterval(load, 20_000)
    return () => clearInterval(id)
  }, [])

  const byType = devices.reduce<Record<string, GatewayDevice[]>>((acc, d) => {
    acc[d.device_type] = [...(acc[d.device_type] ?? []), d]
    return acc
  }, {})

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-of-border">
        <div>
          <h1 className="text-lg font-semibold text-white">Dispositivos</h1>
          <p className="text-xs text-slate-500">{devices.length} registrados no gateway</p>
        </div>
        <div className="flex items-center gap-3">
          {gatewayOk !== null && (
            <div className={clsx(
              "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border",
              gatewayOk
                ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                : "text-red-400 bg-red-500/10 border-red-500/20",
            )}>
              {gatewayOk ? <Wifi size={12} /> : <WifiOff size={12} />}
              Gateway {gatewayOk ? "Online" : "Offline"}
            </div>
          )}
          <button onClick={load} className="of-btn" disabled={loading}>
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">

        {!devices.length && !loading && (
          <div className="of-panel flex flex-col items-center justify-center py-16 gap-3 text-slate-500">
            <Cpu size={32} className="opacity-20" />
            <p className="text-sm">
              {gatewayOk === false
                ? "Gateway não acessível — verifique se está em execução"
                : "Nenhum dispositivo registrado"}
            </p>
          </div>
        )}

        {Object.entries(byType).map(([type, devs]) => (
          <div key={type} className="of-panel overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-of-border">
              <div className="flex items-center gap-2">
                <Cpu size={14} className="text-slate-400" />
                <span className="text-sm font-medium text-slate-300">{type}</span>
              </div>
              <span className="text-xs text-slate-500">{devs.length} dispositivos</span>
            </div>

            <div className="divide-y divide-of-border">
              {devs.map(dev => (
                <div key={dev.device_id}>
                  <button
                    className="w-full flex items-center justify-between px-4 py-3
                               hover:bg-of-muted/30 transition-colors text-left"
                    onClick={() => setExpanded(expanded === dev.device_id ? null : dev.device_id)}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow" />
                      <div>
                        <div className="text-sm text-white font-mono">{dev.device_id}</div>
                        <div className="text-xs text-slate-500">{dev.endpoint}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={clsx(
                        "text-xs px-2 py-0.5 rounded border font-mono uppercase",
                        PROTOCOL_COLOR[dev.protocol] ?? "text-slate-400 bg-of-muted border-of-border",
                      )}>
                        {dev.protocol}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Tag size={10} />
                        {dev.tags.length}
                      </span>
                    </div>
                  </button>

                  {/* Tags expandidas */}
                  {expanded === dev.device_id && (
                    <div className="bg-of-deep border-t border-of-border px-4 py-3 animate-fade-up">
                      <p className="of-label mb-2">Tags ({dev.tags.length})</p>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                        {dev.tags.map(tag => (
                          <div key={tag.tag_id}
                            className="bg-of-surface border border-of-border rounded-lg px-3 py-2">
                            <div className="font-mono text-xs text-cyan-300">{tag.tag_id}</div>
                            <div className="text-xs text-slate-500 truncate">{tag.address}</div>
                            {tag.unit && <div className="text-xs text-slate-600">{tag.unit}</div>}
                            {tag.writable && (
                              <span className="text-[10px] text-amber-400 border border-amber-500/20
                                bg-amber-500/10 px-1.5 py-0.5 rounded mt-1 inline-block">
                                writable
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

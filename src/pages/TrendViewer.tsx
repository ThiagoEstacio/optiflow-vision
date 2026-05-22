import { useState, useCallback } from "react"
import { Plus, X, TrendingUp } from "lucide-react"
import { useTags } from "../hooks/useHistorian"
import { historianApi } from "../api/historian"
import TrendChart, { type TrendSeries } from "../components/TrendChart"
import type { Resolution, TimePreset } from "../types"
import { subHours, subDays } from "date-fns"
import clsx from "clsx"

const TIME_PRESETS: { value: TimePreset; label: string }[] = [
  { value: "1h",  label: "1h"  },
  { value: "6h",  label: "6h"  },
  { value: "24h", label: "24h" },
  { value: "7d",  label: "7d"  },
  { value: "30d", label: "30d" },
]

const RESOLUTIONS: { value: Resolution; label: string }[] = [
  { value: "1min",  label: "1 min"  },
  { value: "1hour", label: "1 hora" },
  { value: "1day",  label: "1 dia"  },
]

interface SelectedTag { device_id: string; tag_id: string; unit?: string; label: string }

export default function TrendViewer() {
  const { tags } = useTags()
  const [selected, setSelected] = useState<SelectedTag[]>([])
  const [series, setSeries]     = useState<TrendSeries[]>([])
  const [preset, setPreset]     = useState<TimePreset>("1h")
  const [resolution, setResolution] = useState<Resolution>("1min")
  const [loading, setLoading]   = useState(false)
  const [search, setSearch]     = useState("")

  const filteredTags = tags.filter(t =>
    !search ||
    t.device_id.toLowerCase().includes(search.toLowerCase()) ||
    t.tag_id.toLowerCase().includes(search.toLowerCase())
  )

  const addTag = (device_id: string, tag_id: string, unit?: string) => {
    const key = `${device_id}.${tag_id}`
    if (selected.find(s => `${s.device_id}.${s.tag_id}` === key)) return
    if (selected.length >= 8) return
    setSelected(prev => [...prev, { device_id, tag_id, unit, label: `${device_id} · ${tag_id}` }])
  }

  const removeTag = (key: string) =>
    setSelected(prev => prev.filter(s => `${s.device_id}.${s.tag_id}` !== key))

  const loadTrends = useCallback(async () => {
    if (!selected.length) return
    setLoading(true)

    const now   = new Date()
    const start = preset === "1h"  ? subHours(now, 1)
                : preset === "6h"  ? subHours(now, 6)
                : preset === "24h" ? subHours(now, 24)
                : preset === "7d"  ? subDays(now, 7)
                :                    subDays(now, 30)

    const results = await Promise.allSettled(
      selected.map(s =>
        historianApi.getTrend(s.device_id, s.tag_id, start, now, resolution)
          .then(data => ({ key: `${s.device_id}.${s.tag_id}`, label: s.label, data, unit: s.unit }))
      )
    )

    setSeries(
      results
        .filter(r => r.status === "fulfilled")
        .map(r => (r as PromiseFulfilledResult<TrendSeries>).value)
    )
    setLoading(false)
  }, [selected, preset, resolution])

  // Auto-load when params change
  useState(() => { loadTrends() })

  return (
    <div className="flex h-full overflow-hidden">

      {/* Tag picker sidebar */}
      <div className="w-64 flex-shrink-0 border-r border-of-border flex flex-col bg-of-deep">
        <div className="px-4 py-3 border-b border-of-border">
          <p className="text-xs font-medium text-slate-400 mb-2">Selecionar Tags</p>
          <input
            className="of-input w-full"
            placeholder="Buscar device / tag..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex-1 overflow-y-auto py-1">
          {filteredTags.map(t => {
            const key = `${t.device_id}.${t.tag_id}`
            const isSelected = !!selected.find(s => `${s.device_id}.${s.tag_id}` === key)
            return (
              <button
                key={key}
                onClick={() => addTag(t.device_id, t.tag_id, t.unit)}
                disabled={isSelected}
                className={clsx(
                  "w-full text-left px-4 py-2 text-xs transition-colors",
                  isSelected
                    ? "text-cyan-400 bg-cyan-500/10"
                    : "text-slate-400 hover:text-white hover:bg-of-muted",
                )}
              >
                <div className="font-mono">{t.tag_id}</div>
                <div className="text-slate-500 truncate">{t.device_id}</div>
              </button>
            )
          })}
          {!filteredTags.length && (
            <p className="px-4 py-6 text-xs text-slate-500 text-center">Sem tags</p>
          )}
        </div>
      </div>

      {/* Chart area */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Toolbar */}
        <div className="flex items-center gap-3 px-6 py-3 border-b border-of-border flex-wrap">
          <TrendingUp size={15} className="text-slate-400" />

          {/* Selected tags chips */}
          <div className="flex flex-wrap gap-2 flex-1 min-w-0">
            {selected.map(s => {
              const key = `${s.device_id}.${s.tag_id}`
              return (
                <span key={key} className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md
                  bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300">
                  {s.label}
                  <button onClick={() => removeTag(key)} className="hover:text-white">
                    <X size={10} />
                  </button>
                </span>
              )
            })}
            {!selected.length && (
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Plus size={12} /> Selecione tags no painel esquerdo
              </span>
            )}
          </div>

          {/* Time preset */}
          <div className="flex gap-1">
            {TIME_PRESETS.map(p => (
              <button
                key={p.value}
                onClick={() => { setPreset(p.value); loadTrends() }}
                className={clsx(
                  "px-2.5 py-1 rounded text-xs font-medium transition-colors",
                  preset === p.value
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    : "text-slate-400 hover:text-white hover:bg-of-muted",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Resolution */}
          <div className="flex gap-1">
            {RESOLUTIONS.map(r => (
              <button
                key={r.value}
                onClick={() => { setResolution(r.value); loadTrends() }}
                className={clsx(
                  "px-2.5 py-1 rounded text-xs font-medium transition-colors",
                  resolution === r.value
                    ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                    : "text-slate-400 hover:text-white hover:bg-of-muted",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button onClick={loadTrends} className="of-btn-primary" disabled={loading || !selected.length}>
            {loading ? "Carregando..." : "Aplicar"}
          </button>
        </div>

        {/* Chart */}
        <div className="flex-1 p-6 overflow-y-auto">
          {selected.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-3">
              <TrendingUp size={32} className="opacity-20" />
              <p className="text-sm">Selecione até 8 tags para visualizar tendências</p>
            </div>
          ) : (
            <div className="of-panel p-4 h-full min-h-[320px]">
              <TrendChart series={series} height={400} />
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

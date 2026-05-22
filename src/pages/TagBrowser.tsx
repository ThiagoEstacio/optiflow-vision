import { useState } from "react"
import { Search, Database, RefreshCw } from "lucide-react"
import { useTags, useSites } from "../hooks/useHistorian"
import QualityBadge from "../components/QualityBadge"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import clsx from "clsx"

export default function TagBrowser() {
  const { sites }            = useSites()
  const [site, setSite]      = useState<string | undefined>(undefined)
  const [dtype, setDtype]    = useState<string | undefined>(undefined)
  const [search, setSearch]  = useState("")
  const { tags, loading, reload } = useTags(site, dtype)

  const deviceTypes = [...new Set(tags.map(t => t.device_type))].sort()

  const filtered = tags.filter(t =>
    !search ||
    t.device_id.toLowerCase().includes(search.toLowerCase()) ||
    t.tag_id.toLowerCase().includes(search.toLowerCase()) ||
    t.device_type.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-of-border">
        <div>
          <h1 className="text-lg font-semibold text-white">Tags</h1>
          <p className="text-xs text-slate-500">{tags.length} tags · atualiza a cada 10s</p>
        </div>
        <button onClick={reload} className="of-btn" disabled={loading}>
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-of-border flex-wrap">
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="of-input pl-8 w-56"
            placeholder="Buscar..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Site filter */}
        <select
          className="of-input"
          value={site ?? ""}
          onChange={e => setSite(e.target.value || undefined)}
        >
          <option value="">Todos os sites</option>
          {sites.map(s => <option key={s} value={s}>{s || "(sem site)"}</option>)}
        </select>

        {/* Device type filter */}
        <select
          className="of-input"
          value={dtype ?? ""}
          onChange={e => setDtype(e.target.value || undefined)}
        >
          <option value="">Todos os tipos</option>
          {deviceTypes.map(d => <option key={d} value={d}>{d}</option>)}
        </select>

        <span className="text-xs text-slate-500">{filtered.length} resultados</span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {loading && !tags.length ? (
          <div className="flex items-center justify-center h-32 text-slate-500 gap-2">
            <RefreshCw size={14} className="animate-spin" />
            <span className="text-sm">Carregando tags...</span>
          </div>
        ) : (
          <table className="w-full">
            <thead className="sticky top-0 bg-of-deep z-10">
              <tr>
                <th className="of-th">Dispositivo</th>
                <th className="of-th">Tipo</th>
                <th className="of-th">Tag</th>
                <th className="of-th text-right">Último Valor</th>
                <th className="of-th">Qualidade</th>
                <th className="of-th">Atualizado</th>
                <th className="of-th">Site</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(tag => (
                <tr
                  key={`${tag.device_id}.${tag.tag_id}`}
                  className="hover:bg-of-muted/30 transition-colors"
                >
                  <td className="of-td font-mono text-xs text-slate-300">{tag.device_id}</td>
                  <td className="of-td">
                    <span className="text-xs px-2 py-0.5 rounded bg-of-muted text-slate-400 border border-of-border">
                      {tag.device_type}
                    </span>
                  </td>
                  <td className="of-td font-mono text-xs text-cyan-300">{tag.tag_id}</td>
                  <td className="of-td text-right">
                    {tag.last_val !== null ? (
                      <span className="font-mono text-white">
                        {tag.last_val.toFixed(3)}
                        {tag.unit && <span className="text-slate-500 ml-1">{tag.unit}</span>}
                      </span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="of-td">
                    <QualityBadge quality="good" />
                  </td>
                  <td className="of-td text-xs text-slate-500">
                    {tag.last_ts
                      ? formatDistanceToNow(new Date(tag.last_ts), { locale: ptBR, addSuffix: true })
                      : "—"}
                  </td>
                  <td className="of-td text-xs text-slate-500">{tag.site_id || "—"}</td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-500">
                      <Database size={24} className="opacity-30" />
                      <span className="text-sm">Nenhuma tag encontrada</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

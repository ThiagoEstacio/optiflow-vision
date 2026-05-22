import { useState, useEffect } from "react"
import { Settings as SettingsIcon, RefreshCw, Save } from "lucide-react"
import { historianApi } from "../api/historian"
import type { CompressionConfig } from "../types"

export default function Settings() {
  const [config, setConfig]   = useState<CompressionConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState<string | null>(null)

  useEffect(() => {
    historianApi.getCompressionConfig()
      .then(setConfig)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const save = async (cfg: CompressionConfig) => {
    const key = `${cfg.device_id}.${cfg.tag_id}`
    setSaving(key)
    try {
      await historianApi.updateCompressionConfig(cfg.device_id, cfg.tag_id, cfg)
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-of-border">
        <SettingsIcon size={16} className="text-slate-400" />
        <div>
          <h1 className="text-lg font-semibold text-white">Configurações</h1>
          <p className="text-xs text-slate-500">Compressão por tag — Deadband e Swinging Door</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="of-panel overflow-hidden max-w-4xl">
          <div className="px-4 py-3 border-b border-of-border">
            <p className="text-sm font-medium text-slate-300">Configuração de Compressão</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Deadband = exceção por threshold absoluto. SDT Deviation = tolerância angular (Swinging Door).
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 gap-2 text-slate-500">
              <RefreshCw size={14} className="animate-spin" />
              <span className="text-sm">Carregando configuração...</span>
            </div>
          ) : config.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Nenhuma configuração customizada. Usando defaults do servidor.
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th className="of-th">Dispositivo</th>
                  <th className="of-th">Tag</th>
                  <th className="of-th">Deadband</th>
                  <th className="of-th">SDT Deviation</th>
                  <th className="of-th">Ativo</th>
                  <th className="of-th" />
                </tr>
              </thead>
              <tbody>
                {config.map(cfg => {
                  const key = `${cfg.device_id}.${cfg.tag_id}`
                  return (
                    <tr key={key}>
                      <td className="of-td font-mono text-xs">{cfg.device_id}</td>
                      <td className="of-td font-mono text-xs text-cyan-300">{cfg.tag_id}</td>
                      <td className="of-td">
                        <input
                          type="number"
                          step="0.01"
                          className="of-input w-24"
                          value={cfg.deadband}
                          onChange={e => setConfig(prev =>
                            prev.map(c => c === cfg ? { ...c, deadband: parseFloat(e.target.value) || 0 } : c)
                          )}
                        />
                      </td>
                      <td className="of-td">
                        <input
                          type="number"
                          step="0.1"
                          className="of-input w-24"
                          value={cfg.sdt_deviation}
                          onChange={e => setConfig(prev =>
                            prev.map(c => c === cfg ? { ...c, sdt_deviation: parseFloat(e.target.value) || 0 } : c)
                          )}
                        />
                      </td>
                      <td className="of-td">
                        <input
                          type="checkbox"
                          checked={cfg.enabled}
                          onChange={e => setConfig(prev =>
                            prev.map(c => c === cfg ? { ...c, enabled: e.target.checked } : c)
                          )}
                          className="w-4 h-4 accent-cyan-500"
                        />
                      </td>
                      <td className="of-td">
                        <button
                          onClick={() => save(cfg)}
                          disabled={saving === key}
                          className="of-btn-primary"
                        >
                          {saving === key ? <RefreshCw size={11} className="animate-spin" /> : <Save size={11} />}
                          Salvar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect, useCallback } from "react"
import { historianApi } from "../api/historian"
import type { TagMeta, TrendPoint, Resolution } from "../types"
import { subHours, subDays } from "date-fns"
import type { TimePreset } from "../types"

export function useTags(site_id?: string, device_type?: string) {
  const [tags, setTags]       = useState<TagMeta[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await historianApi.getTags({ site_id, device_type })
      setTags(data)
    } catch (e: any) {
      setError(e.message ?? "Historian unavailable")
    } finally {
      setLoading(false)
    }
  }, [site_id, device_type])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    const id = setInterval(load, 10_000)
    return () => clearInterval(id)
  }, [load])

  return { tags, loading, error, reload: load }
}

export function useTrend(
  device_id: string,
  tag_id: string,
  preset: TimePreset,
  resolution: Resolution,
) {
  const [data, setData]       = useState<TrendPoint[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!device_id || !tag_id) return
    const now   = new Date()
    const start = presetToStart(preset, now)
    try {
      setLoading(true)
      setError(null)
      const pts = await historianApi.getTrend(device_id, tag_id, start, now, resolution)
      setData(pts)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [device_id, tag_id, preset, resolution])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    const id = setInterval(load, 30_000)
    return () => clearInterval(id)
  }, [load])

  return { data, loading, error }
}

export function useSites() {
  const [sites, setSites]     = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    historianApi.getSites()
      .then(setSites)
      .catch(() => setSites([]))
      .finally(() => setLoading(false))
  }, [])

  return { sites, loading }
}

function presetToStart(preset: TimePreset, now: Date): Date {
  switch (preset) {
    case "1h":  return subHours(now, 1)
    case "6h":  return subHours(now, 6)
    case "24h": return subHours(now, 24)
    case "7d":  return subDays(now, 7)
    case "30d": return subDays(now, 30)
  }
}

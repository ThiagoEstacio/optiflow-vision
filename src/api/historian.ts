import axios from "axios"
import type { TagMeta, RawPoint, TrendPoint, CompressionConfig, Resolution } from "../types"

const BASE = import.meta.env.VITE_HISTORIAN_URL ?? "http://localhost:8100/api/v1"

const http = axios.create({ baseURL: BASE, timeout: 15_000 })

export const historianApi = {

  getTags: (params?: { site_id?: string; device_type?: string }) =>
    http.get<TagMeta[]>("/tags", { params }).then(r => r.data),

  getLastValue: (device_id: string, tag_id: string) =>
    http.get<RawPoint>(`/tags/${device_id}/${tag_id}/last`).then(r => r.data),

  getRaw: (device_id: string, tag_id: string, start: Date, end: Date, limit = 10_000) =>
    http.get<RawPoint[]>(`/tags/${device_id}/${tag_id}/raw`, {
      params: {
        start: start.toISOString(),
        end:   end.toISOString(),
        limit,
      },
    }).then(r => r.data),

  getTrend: (
    device_id: string,
    tag_id: string,
    start: Date,
    end: Date,
    resolution: Resolution = "1min",
  ) =>
    http.get<TrendPoint[]>(`/tags/${device_id}/${tag_id}/trend`, {
      params: {
        start: start.toISOString(),
        end:   end.toISOString(),
        resolution,
      },
    }).then(r => r.data),

  getSites: () =>
    http.get<string[]>("/sites").then(r => r.data),

  getCompressionConfig: () =>
    http.get<CompressionConfig[]>("/compression/config").then(r => r.data),

  updateCompressionConfig: (device_id: string, tag_id: string, cfg: Partial<CompressionConfig>) =>
    http.put<CompressionConfig>(`/compression/config/${device_id}/${tag_id}`, cfg).then(r => r.data),

  triggerParquetExport: (start: Date, end: Date, site_id?: string) =>
    http.post("/export/parquet", {
      start: start.toISOString(),
      end:   end.toISOString(),
      site_id,
    }).then(r => r.data),
}

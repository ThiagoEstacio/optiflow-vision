export interface TagMeta {
  site_id: string
  device_id: string
  device_type: string
  tag_id: string
  unit: string
  last_ts: string | null
  last_val: number | null
}

export interface RawPoint {
  ts: string
  value: number
  quality: string
}

export interface TrendPoint {
  bucket: string
  avg_val: number
  min_val: number
  max_val: number
  last_val: number
  sample_count: number
}

export interface GatewayDevice {
  device_id: string
  device_type: string
  protocol: string
  endpoint: string
  poll_interval_s: number
  tags: GatewayTag[]
  options?: Record<string, unknown>
}

export interface GatewayTag {
  tag_id: string
  address: string
  unit?: string
  writable?: boolean
}

export interface CompressionConfig {
  device_id: string
  tag_id: string
  deadband: number
  sdt_deviation: number
  enabled: boolean
}

export type Quality = "good" | "bad" | "uncertain" | "stale"
export type Resolution = "1min" | "1hour" | "1day"
export type TimePreset = "1h" | "6h" | "24h" | "7d" | "30d"

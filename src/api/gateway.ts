import axios from "axios"
import type { GatewayDevice } from "../types"

const BASE = import.meta.env.VITE_GATEWAY_URL ?? "http://localhost:8080"

const http = axios.create({ baseURL: BASE, timeout: 10_000 })

export const gatewayApi = {
  getDevices: () =>
    http.get<GatewayDevice[]>("/api/devices").then(r => r.data),

  getHealth: () =>
    http.get<{ status: string; uptime_s: number; devices: number }>("/api/health").then(r => r.data),

  getStats: () =>
    http.get<Record<string, unknown>>("/api/stats").then(r => r.data),
}

import type { Config } from "tailwindcss"

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        of: {
          void:        "#020507",
          deep:        "#050e18",
          surface:     "#091522",
          panel:       "#0c1c30",
          border:      "#132540",
          "border-hi": "#1c3860",
          muted:       "#182d48",
          cyan:        "#06b6d4",
          emerald:     "#34d399",
          amber:       "#fbbf24",
          red:         "#f87171",
          violet:      "#8b5cf6",
          slate:       "#94a3b8",
        },
      },
      boxShadow: {
        "glow-cyan":    "0 0 20px rgba(6,182,212,0.15), 0 0 40px rgba(6,182,212,0.05)",
        "glow-emerald": "0 0 20px rgba(52,211,153,0.12)",
        "glow-red":     "0 0 20px rgba(248,113,113,0.20)",
        "glow-amber":   "0 0 20px rgba(251,191,36,0.12)",
        "inner-hi":     "inset 0 1px 0 rgba(255,255,255,0.04)",
      },
      keyframes: {
        "fade-up": {
          "0%":   { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-slow": {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.4" },
        },
      },
      animation: {
        "fade-up":    "fade-up 0.25s ease-out",
        "pulse-slow": "pulse-slow 3s ease-in-out infinite",
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config

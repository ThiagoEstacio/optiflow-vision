import clsx from "clsx"
import type { Quality } from "../types"

const MAP: Record<Quality | string, { cls: string; dot: string; label: string }> = {
  good:      { cls: "of-badge-good",      dot: "bg-emerald-400", label: "Good"      },
  bad:       { cls: "of-badge-bad",       dot: "bg-red-400",     label: "Bad"       },
  uncertain: { cls: "of-badge-uncertain", dot: "bg-amber-400",   label: "Uncertain" },
  stale:     { cls: "of-badge-stale",     dot: "bg-slate-400",   label: "Stale"     },
}

export default function QualityBadge({ quality }: { quality: string }) {
  const cfg = MAP[quality] ?? MAP.uncertain
  return (
    <span className={cfg.cls}>
      <span className={clsx("w-1.5 h-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  )
}

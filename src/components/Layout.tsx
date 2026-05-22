import { NavLink, Outlet } from "react-router-dom"
import {
  LayoutDashboard, TrendingUp, Database,
  Cpu, Settings, Activity, Zap,
} from "lucide-react"
import clsx from "clsx"

const NAV = [
  { to: "/",         icon: LayoutDashboard, label: "Dashboard"   },
  { to: "/trends",   icon: TrendingUp,      label: "Trends"      },
  { to: "/tags",     icon: Database,        label: "Tags"        },
  { to: "/devices",  icon: Cpu,             label: "Devices"     },
  { to: "/settings", icon: Settings,        label: "Settings"    },
]

export default function Layout() {
  return (
    <div className="flex h-screen bg-of-void overflow-hidden">

      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-of-deep border-r border-of-border flex flex-col">
        {/* Logo */}
        <div className="h-14 flex items-center gap-2.5 px-4 border-b border-of-border">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
            <Zap size={14} className="text-cyan-400" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white tracking-tight">OptiFlow</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest">Vision</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-0.5">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) => clsx(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-of-muted",
              )}
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer status */}
        <div className="p-3 border-t border-of-border">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <Activity size={12} className="text-emerald-400 animate-pulse-slow" />
            <span className="text-xs text-slate-500">Historian connected</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <Outlet />
      </main>

    </div>
  )
}

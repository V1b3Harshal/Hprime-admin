import { TrendingUp, Send, Eye, MousePointerClick, Award } from 'lucide-react'

export function AnalyticsView() {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>Notification Performance Telemetry</span>
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          Historical conversion metrics, open rates, and click-through performance telemetry across all Android push channels.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-lg">
          <div className="text-zinc-400 text-xs font-semibold mb-1 flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5 text-blue-400" />
            <span>Total Delivered</span>
          </div>
          <div className="text-2xl font-black text-white font-mono">198,944</div>
          <span className="text-[10px] text-emerald-400 font-mono mt-2">+12.4% vs last month</span>
        </div>

        <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-lg">
          <div className="text-zinc-400 text-xs font-semibold mb-1 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span>Unique Opens</span>
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">36,921</div>
          <span className="text-[10px] text-emerald-400 font-mono mt-2">18.5% Open Rate</span>
        </div>

        <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-lg">
          <div className="text-zinc-400 text-xs font-semibold mb-1 flex items-center gap-1.5">
            <MousePointerClick className="w-3.5 h-3.5 text-amber-400" />
            <span>Click-Through Rate</span>
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">16.4%</div>
          <span className="text-[10px] text-amber-400 font-mono mt-2">Above industry avg (12%)</span>
        </div>

        <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-lg">
          <div className="text-zinc-400 text-xs font-semibold mb-1 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-purple-400" />
            <span>Best Performing</span>
          </div>
          <div className="text-sm font-extrabold text-white truncate">🎬 Marvel & TV drops</div>
          <span className="text-[10px] text-purple-400 font-mono mt-2">22.4% CTR peak</span>
        </div>
      </div>
    </div>
  )
}

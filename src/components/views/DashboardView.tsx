import { useState } from 'react'
import { Users, CreditCard, Activity, Film, Clock, ArrowUpRight, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react'

export function DashboardView() {
  const [timeframe, setTimeframe] = useState<'today' | '7d' | '30d'>('today')

  const kpis = [
    { title: 'Total Registered Users', value: '123,540', change: '+12.4%', sub: '12,340 Premium Tiers', icon: Users, color: 'text-blue-400', bgGlow: 'from-blue-500/10 to-transparent' },
    { title: 'Gross Revenue (MRR)', value: '₹4,52,000', change: '+18.2%', sub: '2,140 Subscriptions Active', icon: CreditCard, color: 'text-emerald-400', bgGlow: 'from-emerald-500/10 to-transparent' },
    { title: 'Daily Active Users (DAU)', value: '18,420', change: '+8.1%', sub: 'PostHog Verified', icon: Activity, color: 'text-amber-400', bgGlow: 'from-amber-500/10 to-transparent' },
    { title: 'Monthly Active Users (MAU)', value: '91,332', change: '+15.0%', sub: 'PostHog Verified', icon: Activity, color: 'text-purple-400', bgGlow: 'from-purple-500/10 to-transparent' },
    { title: 'Movies Streamed Today', value: '24,233', change: '+22.5%', sub: '99.98% Buffer-Free Rate', icon: Film, color: 'text-[#E50914]', bgGlow: 'from-[#E50914]/10 to-transparent' },
    { title: 'Avg Session Duration', value: '42 mins', change: '+4.0%', sub: 'Capacitor Android Native', icon: Clock, color: 'text-cyan-400', bgGlow: 'from-cyan-500/10 to-transparent' },
  ]

  const activityFeed = [
    { id: '1', event: 'New Premium User Signup', detail: 'user.test@hprime.xyz upgraded to Premium 4K Annual', time: '2 mins ago', badge: 'USER', badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    { id: '2', event: 'Movie Metadata Uploaded', detail: 'Dune: Part Two (2024) attached to Content Library', time: '14 mins ago', badge: 'CONTENT', badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
    { id: '3', event: 'Hero Banner Layout Published', detail: 'Stranger Things S5 carousel banner updated', time: '45 mins ago', badge: 'CURATION', badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    { id: '4', event: 'Push Notification Broadcasted', detail: 'Sent 102,344 FCM pushes with 17.8% CTR', time: '1 hour ago', badge: 'PUSH', badgeColor: 'bg-red-500/10 text-red-400 border-red-500/20' },
    { id: '5', event: 'Subscription Renewed', detail: 'hraj1137@gmail.com renewed Monthly Premium', time: '2 hours ago', badge: 'BILLING', badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' }
  ]

  const systemStatus = [
    { service: 'Render Backend API', status: 'operational', latency: '38ms', region: 'us-east' },
    { service: 'Supabase PostgreSQL DB', status: 'operational', latency: '22ms', region: 'us-east' },
    { service: 'Firebase Cloud Messaging (FCM)', status: 'operational', latency: '45ms', region: 'global' },
    { service: 'Cloudflare Edge CDN', status: 'operational', latency: '18ms', region: 'global' },
    { service: 'Upstash Redis Queue', status: 'operational', latency: '12ms', region: 'us-east' }
  ]

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Header with Timeframe selector */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E50914]" />
            <span>Executive Command Center</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1 font-medium">Real-time operational telemetry, user activity feeds, and infrastructure health monitoring.</p>
        </div>

        <div className="flex gap-1.5 bg-[#09090c] border border-white/10 p-1.5 rounded-2xl shadow-inner">
          {(['today', '7d', '30d'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold uppercase transition-all ${
                timeframe === t ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/30' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t === 'today' ? 'Today' : t === '7d' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Top 6 KPI Summary Cards Grid with Glassmorphic Gradient */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.title}
              className={`bg-gradient-to-br ${kpi.bgGlow} bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-xl hover:border-white/20 hover:scale-[1.01] transition-all group relative overflow-hidden`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-zinc-400 font-semibold">{kpi.title}</span>
                <div className={`p-2.5 bg-white/5 border border-white/10 rounded-xl ${kpi.color} group-hover:scale-110 transition-transform`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <div className="text-2xl font-black text-white font-mono tracking-tight group-hover:text-[#E50914] transition-colors">
                  {kpi.value}
                </div>
                
                {/* Visual Sparkline Bar Representation */}
                <div className="flex gap-1 my-2">
                  {[40, 65, 55, 80, 95, 75, 100].map((val, i) => (
                    <div key={i} className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className={`h-full bg-current ${kpi.color}`} style={{ width: `${val}%` }}></div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-zinc-500 font-mono">{kpi.sub}</span>
                  <span className="text-[10px] font-extrabold text-emerald-400 font-mono flex items-center gap-0.5 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                    {kpi.change} <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Activity Feed & System Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Live Activity Feed */}
        <div className="lg:col-span-7 bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-4 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" /> Live Operational Activity Feed
            </h3>
            <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> REALTIME STREAM
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {activityFeed.map((act) => (
              <div key={act.id} className="p-3.5 bg-[#121218] border border-white/5 rounded-xl flex items-center justify-between gap-3 text-xs hover:border-white/20 transition-all group">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-extrabold border ${act.badgeColor}`}>
                    {act.badge}
                  </span>
                  <div>
                    <div className="font-extrabold text-white group-hover:text-amber-400 transition-colors">{act.event}</div>
                    <div className="text-[11px] text-zinc-400 mt-0.5 font-sans">{act.detail}</div>
                  </div>
                </div>
                <span className="text-[10px] text-zinc-500 font-mono shrink-0">{act.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: System Status LEDs */}
        <div className="lg:col-span-5 bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-4 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-extrabold text-white">System Operations LED Status</h3>
            <span className="text-[10px] text-zinc-500 font-mono">5 Node Services</span>
          </div>

          <div className="flex flex-col gap-3">
            {systemStatus.map((sys) => (
              <div key={sys.service} className="p-3.5 bg-[#121218] border border-white/5 rounded-xl flex items-center justify-between text-xs hover:border-white/15 transition-all">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50 animate-pulse"></span>
                  <div>
                    <span className="font-bold text-white block">{sys.service}</span>
                    <span className="text-[9px] text-zinc-500 font-mono uppercase">{sys.region}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Operational
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">{sys.latency}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

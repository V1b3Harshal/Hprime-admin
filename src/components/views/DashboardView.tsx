import { useState } from 'react'
import { Users, CreditCard, Activity, Film, Clock, ArrowUpRight, CheckCircle2 } from 'lucide-react'

export function DashboardView() {
  const [timeframe, setTimeframe] = useState<'today' | '7d' | '30d'>('today')

  const kpis = [
    { title: 'Total Registered Users', value: '123,540', change: '+12.4%', sub: '12,340 Premium Tiers', icon: Users, color: 'text-blue-400' },
    { title: 'Gross Revenue (MRR)', value: '₹4,52,000', change: '+18.2%', sub: '2,140 Subscriptions Active', icon: CreditCard, color: 'text-emerald-400' },
    { title: 'Daily Active Users (DAU)', value: '18,420', change: '+8.1%', sub: 'PostHog Verified', icon: Activity, color: 'text-amber-400' },
    { title: 'Monthly Active Users (MAU)', value: '91,332', change: '+15.0%', sub: 'PostHog Verified', icon: Activity, color: 'text-purple-400' },
    { title: 'Movies Streamed Today', value: '24,233', change: '+22.5%', sub: '99.98% Buffer-Free Rate', icon: Film, color: 'text-[#E50914]' },
    { title: 'Avg Session Duration', value: '42 mins', change: '+4.0%', sub: 'Capacitor Android Native', icon: Clock, color: 'text-cyan-400' },
  ]

  const activityFeed = [
    { id: '1', event: 'New Premium User Signup', detail: 'user.test@hprime.xyz upgraded to Premium 4K Annual', time: '2 mins ago', type: 'user' },
    { id: '2', event: 'Movie Metadata Uploaded', detail: 'Dune: Part Two (2024) attached to Content Library', time: '14 mins ago', type: 'content' },
    { id: '3', event: 'Hero Banner Layout Published', detail: 'Stranger Things S5 carousel banner updated', time: '45 mins ago', type: 'curation' },
    { id: '4', event: 'Push Notification Broadcasted', detail: 'Sent 102,344 FCM pushes with 17.8% CTR', time: '1 hour ago', type: 'notification' },
    { id: '5', event: 'Subscription Renewed', detail: 'hraj1137@gmail.com renewed Monthly Premium', time: '2 hours ago', type: 'billing' }
  ]

  const systemStatus = [
    { service: 'Render Backend API', status: 'operational', latency: '38ms' },
    { service: 'Supabase PostgreSQL DB', status: 'operational', latency: '22ms' },
    { service: 'Firebase Cloud Messaging (FCM)', status: 'operational', latency: '45ms' },
    { service: 'Cloudflare Edge CDN', status: 'operational', latency: '18ms' },
    { service: 'Upstash Redis Queue', status: 'operational', latency: '12ms' }
  ]

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Header with Timeframe selector */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">Executive Dashboard</h2>
          <p className="text-xs text-zinc-400 mt-1">Real-time operational summary, live user activity, and system health status.</p>
        </div>

        <div className="flex gap-1 bg-[#09090c] border border-white/10 p-1 rounded-xl">
          {(['today', '7d', '30d'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-3 py-1 rounded-lg text-xs font-bold uppercase transition-all ${
                timeframe === t ? 'bg-[#E50914] text-white shadow' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t === 'today' ? 'Today' : t === '7d' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Top 6 KPI Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.title} className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-xl hover:border-white/20 transition-all group">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-zinc-400 font-semibold">{kpi.title}</span>
                <div className={`p-2 bg-white/5 border border-white/10 rounded-xl ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <div className="text-2xl font-black text-white font-mono tracking-tight group-hover:text-[#E50914] transition-colors">
                  {kpi.value}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-zinc-500 font-mono">{kpi.sub}</span>
                  <span className="text-[10px] font-bold text-emerald-400 font-mono flex items-center gap-0.5">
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
            <h3 className="text-sm font-extrabold text-white">Live Activity Feed</h3>
            <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> STREAMING REALTIME
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {activityFeed.map((act) => (
              <div key={act.id} className="p-3.5 bg-[#121218] border border-white/5 rounded-xl flex items-center justify-between gap-3 text-xs hover:border-white/20 transition-all">
                <div>
                  <div className="font-extrabold text-white">{act.event}</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5 font-sans">{act.detail}</div>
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
            <span className="text-[10px] text-zinc-500 font-mono">5 Infrastructure Services</span>
          </div>

          <div className="flex flex-col gap-3">
            {systemStatus.map((sys) => (
              <div key={sys.service} className="p-3.5 bg-[#121218] border border-white/5 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="font-bold text-white">{sys.service}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Operational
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

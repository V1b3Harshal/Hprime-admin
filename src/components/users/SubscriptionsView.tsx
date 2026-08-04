import { useState } from 'react'
import { CreditCard, Search, RefreshCw, Sparkles } from 'lucide-react'

interface SubscriptionItem {
  id: string
  user_email: string
  plan: string
  started_at: string
  expires_at: string
  status: 'active' | 'cancelled' | 'trial' | 'expired'
  auto_renew: boolean
}

export function SubscriptionsView() {
  const [filter, setFilter] = useState<'all' | 'premium' | 'trial' | 'expiring'>('all')
  const [search, setSearch] = useState('')

  const subscriptions: SubscriptionItem[] = [
    { id: 'sub_1', user_email: 'hraj1137@gmail.com', plan: 'Premium Monthly 4K', started_at: '2026-08-01', expires_at: '2026-09-01', status: 'active', auto_renew: true },
    { id: 'sub_2', user_email: 'streamer.pro@hprime.xyz', plan: 'Premium Annual', started_at: '2026-01-15', expires_at: '2027-01-15', status: 'active', auto_renew: true },
    { id: 'sub_3', user_email: 'trial.user@temp.com', plan: '7-Day Free Trial', started_at: '2026-08-03', expires_at: '2026-08-10', status: 'trial', auto_renew: false },
    { id: 'sub_4', user_email: 'expired.account@mail.com', plan: 'Premium Monthly', started_at: '2026-06-01', expires_at: '2026-07-01', status: 'expired', auto_renew: false }
  ]

  const filtered = subscriptions.filter(s => {
    if (filter === 'premium' && !s.plan.includes('Premium')) return false
    if (filter === 'trial' && s.status !== 'trial') return false
    if (search.trim() && !s.user_email.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-amber-400" />
            <span>Subscription & Billing Directory</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Manage user subscription plans, expiration dates, trials, and premium tier grants.
          </p>
        </div>

        <button className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-zinc-400 hover:text-white transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-[#09090c] border border-white/10 p-3 rounded-2xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search subscription email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#121218] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div className="flex gap-1.5 w-full sm:w-auto">
          {(['all', 'premium', 'trial'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all ${
                filter === f
                  ? 'bg-amber-500 text-black shadow'
                  : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full text-left text-xs text-zinc-300 border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#121218]/80 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
              <th className="p-4">Subscriber Email</th>
              <th className="p-4">Plan Name</th>
              <th className="p-4">Status</th>
              <th className="p-4">Expires On</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-sans">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-white/[0.03] transition-colors">
                <td className="p-4 font-bold text-white font-mono">{s.user_email}</td>
                <td className="p-4 font-bold text-amber-400">{s.plan}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                    s.status === 'active' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' :
                    s.status === 'trial' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'
                  }`}>
                    {s.status}
                  </span>
                </td>
                <td className="p-4 text-zinc-400 font-mono text-[11px]">{s.expires_at}</td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => alert(`Granted 30 days free extension to ${s.user_email}`)}
                    className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1 ml-auto"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Extend 30 Days
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

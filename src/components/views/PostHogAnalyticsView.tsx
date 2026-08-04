import { useState } from 'react'
import { Activity, ExternalLink, Play, Search, Flag, Video, CheckCircle2 } from 'lucide-react'

export function PostHogAnalyticsView() {
  const [subTab, setSubTab] = useState<'overview' | 'search' | 'funnels' | 'replays' | 'feature_flags'>('overview')

  const [featureFlags, setFeatureFlags] = useState([
    { key: 'new-video-[#E50914]-player-v2', name: 'New AV1 Video Player Engine', status: true },
    { id: 'flag_2', key: 'ai-recommendations-v2', name: 'AI Behavioral Recommendation Engine', status: false },
    { id: 'flag_3', key: 'offline-downloads-capability', name: 'Offline Downloads Support', status: true },
    { id: 'flag_4', key: 'community-reviews-comments', name: 'Community Movie Comments', status: false }
  ])

  const [flagNotice, setFlagNotice] = useState('')

  const toggleFlag = (key: string) => {
    setFeatureFlags(featureFlags.map(f => f.key === key ? { ...f, status: !f.status } : f))
    setFlagNotice(`Synced feature flag "${key}" with PostHog!`)
    setTimeout(() => setFlagNotice(''), 2500)
  }

  const searchAnalytics = {
    topSearches: [
      { term: 'Stranger Things S5', count: 48210, conversion: '82%' },
      { term: 'Dune: Part Two', count: 34100, conversion: '78%' },
      { term: 'Avengers: Secret Wars', count: 28900, conversion: '74%' },
      { term: 'Fight Club', count: 19400, conversion: '88%' }
    ],
    noResultSearches: [
      { term: 'Interstellar 2', count: 8410, actionNeeded: 'Add to Wishlist' },
      { term: 'Inception Season 2', count: 5200, actionNeeded: 'Content Licensing Request' },
      { term: 'Game of Thrones 4K', count: 3100, actionNeeded: 'Transcode to 4K AV1' }
    ]
  }

  const funnels = [
    { step: 1, name: 'Open Android App', conversion: '100%', users: 18420 },
    { step: 2, name: 'Search or Select Movie', conversion: '84%', users: 15472 },
    { step: 3, name: 'Open Detail Screen', conversion: '72%', users: 13262 },
    { step: 4, name: 'Press Stream Play', conversion: '68%', users: 12525 },
    { step: 5, name: 'Stream 80% Completed', conversion: '54%', users: 9946 }
  ]

  const sessionReplays = [
    { id: 'rep_1', user: 'hraj1137@gmail.com', duration: '14m 22s', platform: 'Android 16', date: 'Just now' },
    { id: 'rep_2', user: 'user.test@hprime.xyz', duration: '42m 10s', platform: 'Android TV', date: '12 mins ago' },
    { id: 'rep_3', user: 'spammer@tempmail.com', duration: '02m 05s', platform: 'Android 15', date: '1 hour ago' }
  ]

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5 tracking-tight">
            <Activity className="w-5 h-5 text-purple-400" />
            <span>PostHog Behavioral Analytics & Experimentation Engine</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1 font-medium">
            Track user retention, search conversion, conversion funnels, session replays, and sync PostHog Feature Flags.
          </p>
        </div>

        <div className="flex gap-1.5 bg-[#09090c] border border-white/10 p-1.5 rounded-2xl">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'search', label: 'Search Analytics', icon: Search },
            { id: 'funnels', label: 'Funnels', icon: Play },
            { id: 'replays', label: 'Session Replay', icon: Video },
            { id: 'feature_flags', label: 'Feature Flags', icon: Flag }
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = subTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Sub-Tab View Switching */}

      {subTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl">
            <span className="text-xs text-zinc-400 font-semibold block mb-1">30-Day User Retention</span>
            <div className="text-2xl font-black text-emerald-400 font-mono">48.2%</div>
            <span className="text-[10px] text-zinc-500 font-mono mt-1 block">PostHog Cohort Analytics</span>
          </div>

          <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl">
            <span className="text-xs text-zinc-400 font-semibold block mb-1">Stream Completion Rate</span>
            <div className="text-2xl font-black text-amber-400 font-mono">78.4%</div>
            <span className="text-[10px] text-zinc-500 font-mono mt-1 block">Completed &gt; 80% movie</span>
          </div>

          <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl">
            <span className="text-xs text-zinc-400 font-semibold block mb-1">Search to Play Conversion</span>
            <div className="text-2xl font-black text-purple-400 font-mono">68.0%</div>
            <span className="text-[10px] text-zinc-500 font-mono mt-1 block">Converted search queries</span>
          </div>
        </div>
      )}

      {subTab === 'search' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col gap-4 shadow-lg">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Top Searched Queries</h4>
            <div className="flex flex-col gap-2">
              {searchAnalytics.topSearches.map(s => (
                <div key={s.term} className="p-3 bg-[#121218] rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">{s.term}</div>
                    <div className="text-[10px] text-zinc-500 font-mono">{s.count.toLocaleString()} searches</div>
                  </div>
                  <span className="text-emerald-400 font-mono font-bold">{s.conversion} Conv.</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col gap-4 shadow-lg">
            <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider">No-Result Searches (Content Gap)</h4>
            <div className="flex flex-col gap-2">
              {searchAnalytics.noResultSearches.map(s => (
                <div key={s.term} className="p-3 bg-[#121218] rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">{s.term}</div>
                    <div className="text-[10px] text-zinc-500 font-mono">{s.count.toLocaleString()} missed searches</div>
                  </div>
                  <span className="text-amber-400 font-mono text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">{s.actionNeeded}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'funnels' && (
        <div className="bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-5 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-extrabold text-white">Stream Playback Conversion Funnel</h4>
              <p className="text-xs text-zinc-400 mt-0.5">App Open ➔ Search ➔ Movie Page ➔ Stream Play ➔ 80% Complete</p>
            </div>
            <button
              onClick={() => window.open('https://us.posthog.com', '_blank')}
              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow"
            >
              Open in PostHog <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {funnels.map(f => (
              <div key={f.step} className="p-4 bg-[#121218] rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center font-bold text-xs">
                    {f.step}
                  </span>
                  <div>
                    <div className="font-extrabold text-white">{f.name}</div>
                    <div className="text-[10px] text-zinc-500 font-mono">{f.users.toLocaleString()} users</div>
                  </div>
                </div>
                <span className="text-purple-400 font-mono font-black text-sm">{f.conversion}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'replays' && (
        <div className="bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-4 shadow-2xl">
          <h4 className="text-sm font-extrabold text-white">PostHog Session Replays</h4>
          <div className="flex flex-col gap-3">
            {sessionReplays.map(r => (
              <div key={r.id} className="p-3.5 bg-[#121218] rounded-xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{r.user}</div>
                  <div className="text-[10px] text-zinc-500 font-mono">{r.platform} • {r.duration} • {r.date}</div>
                </div>
                <button
                  onClick={() => window.open('https://us.posthog.com', '_blank')}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white font-bold text-[11px] rounded-xl border border-white/10 transition-all flex items-center gap-1"
                >
                  Open Replay <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'feature_flags' && (
        <div className="bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-5 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-extrabold text-white">PostHog Sync Feature Flags</h4>
              <p className="text-xs text-zinc-400 mt-0.5">Toggle runtime experimental features for connected Android app users.</p>
            </div>
          </div>

          {flagNotice && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {flagNotice}
            </div>
          )}

          <div className="flex flex-col gap-3">
            {featureFlags.map(f => (
              <div key={f.key} className="p-4 bg-[#121218] rounded-xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-extrabold text-white">{f.name}</div>
                  <div className="text-[10px] text-zinc-500 font-mono">Flag Key: {f.key}</div>
                </div>
                <button
                  onClick={() => toggleFlag(f.key)}
                  className={`w-12 h-7 rounded-full p-1 transition-colors ${f.status ? 'bg-purple-600' : 'bg-zinc-800'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${f.status ? 'translate-x-5' : 'translate-x-0'}`}></div>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

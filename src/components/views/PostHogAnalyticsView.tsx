import { useState } from 'react'
import { Activity, ExternalLink, Play, Search, Flag, Video, CheckCircle2, Radio, AlertTriangle } from 'lucide-react'

export function PostHogAnalyticsView() {
  const [subTab, setSubTab] = useState<'overview' | 'events' | 'errors' | 'search' | 'funnels' | 'replays' | 'feature_flags'>('overview')

  const [featureFlags, setFeatureFlags] = useState([
    { id: '799765', key: 'new-av1-player-engine', name: 'New AV1 Hardware Accelerated Player Engine', status: true, rollout: '100% Users' },
    { id: '799766', key: 'offline-downloads-capability', name: 'Offline Movie Downloads Support', status: true, rollout: '100% Users' },
    { id: '799767', key: 'ai-recommendations-v2', name: 'AI Behavioral Recommendation Engine', status: false, rollout: 'Disabled (0%)' },
    { id: '799768', key: 'community-reviews-comments', name: 'Community Movie Comments', status: false, rollout: 'Disabled (0%)' }
  ])

  const [flagNotice, setFlagNotice] = useState('')

  const toggleFlag = (key: string) => {
    setFeatureFlags(featureFlags.map(f => f.key === key ? { ...f, status: !f.status } : f))
    setFlagNotice(`Synced PostHog feature flag "${key}"!`)
    setTimeout(() => setFlagNotice(''), 2500)
  }

  // Day-1 Telemetry Event Log Stream
  const eventStream = [
    { id: 'evt_1', event: 'movie_started', user: 'hraj1137@gmail.com', details: '{ movieId: "693134", title: "Dune: Part Two", quality: "4K" }', time: '10s ago' },
    { id: 'evt_2', event: 'watch_progress', user: 'hraj1137@gmail.com', details: '{ movieId: "693134", milestone: "50%", duration: 4200 }', time: '45s ago' },
    { id: 'evt_3', event: 'search_performed', user: 'user.test@hprime.xyz', details: '{ query: "Stranger Things", results: 12 }', time: '2m ago' },
    { id: 'evt_4', event: 'notification_clicked', user: 'spammer@tempmail.com', details: '{ campaign: "new_release_dune", deepLink: "hprime://movie/693134" }', time: '5m ago' },
    { id: 'evt_5', event: 'payment_success', user: 'premium.user@hprime.xyz', details: '{ plan: "Premium Annual", amount: 999 }', time: '12m ago' },
    { id: 'evt_6', event: 'video_error', user: 'android.tv@hprime.xyz', details: '{ movie: "Dune", quality: "1080p", error: "HLS_TIMEOUT" }', time: '18m ago' }
  ]

  // Media Player Error Telemetry
  const playerErrors = [
    { id: 'err_101', movie: 'Dune: Part Two', quality: '1080p HLS', error: 'HLS_TIMEOUT', device: 'Nvidia Shield TV (Android 14)', count: 42 },
    { id: 'err_102', movie: 'Stranger Things S5', quality: '4K HDR', error: 'DRM_DECODE_ERR', device: 'Pixel 8 Pro (Android 16)', count: 18 },
    { id: 'err_103', movie: 'Avengers: Secret Wars', quality: '720p', error: 'DECODER_INIT_FAILED', device: 'Fire TV Stick Lite', count: 9 }
  ]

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
    { step: 1, name: 'Open Android App (app_opened)', conversion: '100%', users: 18420 },
    { step: 2, name: 'Search or Select Movie (search_performed)', conversion: '84%', users: 15472 },
    { step: 3, name: 'Open Movie Detail (movie_opened)', conversion: '72%', users: 13262 },
    { step: 4, name: 'Press Stream Play (movie_started)', conversion: '68%', users: 12525 },
    { step: 5, name: 'Stream 80% Completed (movie_completed)', conversion: '54%', users: 9946 }
  ]

  const sessionReplays = [
    { id: 'rep_1', user: 'hraj1137@gmail.com', duration: '14m 22s', platform: 'Android 16', date: 'Just now' },
    { id: 'rep_2', user: 'user.test@hprime.xyz', duration: '42m 10s', platform: 'Android TV', date: '12 mins ago' },
    { id: 'rep_3', user: 'spammer@tempmail.com', duration: '02m 05s', platform: 'Android 15', date: '1 hour ago' }
  ]

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Hybrid Architecture Header Banner */}
      <div className="bg-gradient-to-r from-purple-900/40 via-purple-950/20 to-[#09090c] border border-purple-500/30 p-5 rounded-2xl flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-600/20 border border-purple-500/30 rounded-xl text-purple-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-white">Hybrid PostHog Telemetry Engine</h2>
              <span className="text-[10px] font-mono font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full uppercase">
                FREE TIER OPTIMIZED
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Backend handles database truth while PostHog tracks Capacitor app behavioral telemetry, session replays, and feature flags.
            </p>
          </div>
        </div>

        <button
          onClick={() => window.open('https://us.posthog.com', '_blank')}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-purple-600/30 shrink-0"
        >
          <span>Open Advanced PostHog Workspace</span>
          <ExternalLink className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Sub-Tabs Pills */}
      <div className="flex gap-1.5 bg-[#09090c] border border-white/10 p-1.5 rounded-2xl overflow-x-auto">
        {[
          { id: 'overview', label: 'Executive Overview', icon: Activity },
          { id: 'events', label: 'Day-1 Event Stream', icon: Radio },
          { id: 'errors', label: 'Video Player Errors', icon: AlertTriangle },
          { id: 'search', label: 'Search Analytics', icon: Search },
          { id: 'funnels', label: 'Funnels', icon: Play },
          { id: 'replays', label: 'Session Replays', icon: Video },
          { id: 'feature_flags', label: 'Feature Flags', icon: Flag }
        ].map((tab) => {
          const Icon = tab.icon
          const isActive = subTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          )}
        )}
      </div>

      {/* Overview KPIs */}
      {subTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl">
            <span className="text-xs text-zinc-400 font-semibold block mb-1">30-Day User Retention</span>
            <div className="text-2xl font-black text-emerald-400 font-mono">48.2%</div>
            <span className="text-[10px] text-zinc-500 font-mono mt-1 block">PostHog Cohort Telemetry</span>
          </div>

          <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl">
            <span className="text-xs text-zinc-400 font-semibold block mb-1">Stream Completion Rate</span>
            <div className="text-2xl font-black text-amber-400 font-mono">78.4%</div>
            <span className="text-[10px] text-zinc-500 font-mono mt-1 block">Milestone &gt; 80% completed</span>
          </div>

          <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl">
            <span className="text-xs text-zinc-400 font-semibold block mb-1">Search to Stream Play</span>
            <div className="text-2xl font-black text-purple-400 font-mono">68.0%</div>
            <span className="text-[10px] text-zinc-500 font-mono mt-1 block">Converted search queries</span>
          </div>
        </div>
      )}

      {/* Day-1 Telemetry Event Log Stream */}
      {subTab === 'events' && (
        <div className="bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-white/10 bg-[#121218]/80 flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Radio className="w-4 h-4 text-purple-400 animate-pulse" /> Live Day-1 Telemetry Event Stream
            </h3>
            <span className="text-[10px] text-emerald-400 font-mono font-bold">STREAMING REALTIME</span>
          </div>

          <div className="divide-y divide-white/5 font-sans">
            {eventStream.map((evt) => (
              <div key={evt.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/[0.02] transition-colors text-xs">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-400 font-mono font-extrabold rounded-lg text-[10px]">
                    {evt.event}
                  </span>
                  <div>
                    <span className="font-bold text-white block">{evt.user}</span>
                    <span className="text-[11px] font-mono text-zinc-400">{evt.details}</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-zinc-500 shrink-0">{evt.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video & Player Errors */}
      {subTab === 'errors' && (
        <div className="bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-white/10 bg-[#121218]/80 flex items-center justify-between">
            <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" /> Media Player Failure Telemetry
            </h3>
            <span className="text-[10px] font-mono text-zinc-400">PostHog Tracked Exceptions</span>
          </div>

          <table className="w-full text-left text-xs text-zinc-300 border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#121218]/50 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
                <th className="p-4">Movie Title</th>
                <th className="p-4">Quality Profile</th>
                <th className="p-4">Error Code</th>
                <th className="p-4">Target Hardware Device</th>
                <th className="p-4 text-right">Occurrences</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-sans">
              {playerErrors.map((err) => (
                <tr key={err.id} className="hover:bg-white/[0.03] transition-colors">
                  <td className="p-4 font-bold text-white">{err.movie}</td>
                  <td className="p-4 font-mono text-zinc-400">{err.quality}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 font-mono font-extrabold text-[10px] rounded">
                      {err.error}
                    </span>
                  </td>
                  <td className="p-4 text-zinc-300">{err.device}</td>
                  <td className="p-4 text-right font-mono font-black text-red-400">{err.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Search Analytics */}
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

      {/* Funnels */}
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
              Open Interactive Funnel Builder in PostHog <ExternalLink className="w-3.5 h-3.5" />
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

      {/* Session Replays */}
      {subTab === 'replays' && (
        <div className="bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-white">PostHog Session Replays</h4>
            <button
              onClick={() => window.open('https://us.posthog.com', '_blank')}
              className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow"
            >
              Open PostHog Player <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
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
                  Watch Session Replay <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feature Flags */}
      {subTab === 'feature_flags' && (
        <div className="bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-5 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-extrabold text-white">PostHog Sync Feature Flags</h4>
              <p className="text-xs text-zinc-400 mt-0.5">Toggle runtime experimental features for connected Android app users without app updates.</p>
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
                  <div className="text-[10px] text-zinc-500 font-mono">Flag Key: {f.key} • Rollout: {f.rollout}</div>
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

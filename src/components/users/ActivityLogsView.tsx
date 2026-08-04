import { Activity, Clock } from 'lucide-react'

export function ActivityLogsView() {
  const events = [
    { id: 'act_1', user: 'hraj1137@gmail.com', event: 'Watched Interstellar (78% completed)', timestamp: 'Just now' },
    { id: 'act_2', user: 'hraj1137@gmail.com', event: 'Logged in from Samsung Galaxy S24 Ultra', timestamp: '2 hours ago' },
    { id: 'act_3', user: 'test.user@hprime.xyz', event: 'Added Dune: Part Two to Watchlist', timestamp: 'Yesterday' },
    { id: 'act_4', user: 'hraj1137@gmail.com', event: 'Purchased Premium Monthly Plan', timestamp: 'Aug 1, 2026' }
  ]

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>Real-time User Activity Log Feed</span>
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          Sequential audit of user interactions, logins, playback events, and watchlist additions.
        </p>
      </div>

      <div className="bg-[#09090c] border border-white/10 rounded-2xl p-6 flex flex-col gap-5 shadow-2xl">
        <div className="flex flex-col gap-4 relative pl-4 border-l border-white/10">
          {events.map((e) => (
            <div key={e.id} className="relative group">
              <div className="w-2.5 h-2.5 rounded-full bg-[#E50914] absolute -left-[21px] top-1"></div>
              <div className="text-xs font-mono font-bold text-amber-400">{e.user}</div>
              <div className="text-xs font-extrabold text-white mt-0.5">{e.event}</div>
              <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3 text-zinc-600" /> {e.timestamp}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

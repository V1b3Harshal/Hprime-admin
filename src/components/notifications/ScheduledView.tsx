import { useState } from 'react'
import { Calendar, Trash2, Clock, CheckCircle2 } from 'lucide-react'

interface ScheduledItem {
  id: string
  title: string
  body: string
  scheduled_at: string
  target: string
}

export function ScheduledView() {
  const [scheduledList, setScheduledList] = useState<ScheduledItem[]>([
    {
      id: 'sch_1',
      title: '🍿 Weekend Movie Binge: Top 10 Picks',
      body: 'Get ready for Friday night streaming with our curated collection.',
      scheduled_at: new Date(Date.now() + 3600000 * 48).toISOString(),
      target: 'Everyone'
    },
    {
      id: 'sch_2',
      title: '⚡ New Anime Episode Dropping at 8 PM',
      body: 'Episode 12 is live tonight! Set your reminder.',
      scheduled_at: new Date(Date.now() + 3600000 * 72).toISOString(),
      target: 'Anime Streamers Segment'
    }
  ])

  const [notice, setNotice] = useState('')

  const handleCancel = (id: string, title: string) => {
    setScheduledList(scheduledList.filter(s => s.id !== id))
    setNotice(`Cancelled scheduled notification "${title}"`)
    setTimeout(() => setNotice(''), 3000)
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-amber-400" />
          <span>Scheduled Notification Queue</span>
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          Automated upcoming campaign pushes queued to send at specific dates and timezones.
        </p>
      </div>

      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {notice}</span>
          <button onClick={() => setNotice('')} className="text-xs opacity-70 hover:opacity-100">Dismiss</button>
        </div>
      )}

      {scheduledList.length === 0 ? (
        <div className="bg-[#09090c] border border-white/10 p-12 rounded-2xl text-center flex flex-col items-center justify-center">
          <Clock className="w-8 h-8 text-zinc-600 mb-2" />
          <h4 className="text-sm font-bold text-white">No Scheduled Campaigns</h4>
          <p className="text-xs text-zinc-400 mt-1">Use the "Create Campaign" composer to schedule future notifications.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {scheduledList.map((s) => (
            <div key={s.id} className="bg-[#09090c] border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-lg hover:border-white/20 transition-all">
              <div className="flex flex-col gap-2 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(s.scheduled_at).toLocaleString()}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">{s.target}</span>
                </div>

                <h4 className="text-xs font-extrabold text-white mt-1">{s.title}</h4>
                <p className="text-[11px] text-zinc-400">{s.body}</p>
              </div>

              <div className="flex justify-end border-t border-white/5 pt-3">
                <button
                  onClick={() => handleCancel(s.id, s.title)}
                  className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Cancel Scheduled Push</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

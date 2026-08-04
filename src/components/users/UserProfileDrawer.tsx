import { useState } from 'react'
import { X, ShieldCheck, Ban, LogOut, Key, Clock, Smartphone, Play, Plus, Check } from 'lucide-react'

export interface DeepUser {
  user_id: string
  email: string
  display_name?: string
  avatar_url?: string
  phone?: string
  country?: string
  language?: string
  timezone?: string
  banned: boolean
  ban_reason?: string
  created_at: string
  last_login?: string
  is_online?: boolean
  plan?: 'Premium' | 'Free' | 'Trial'
  plan_expires?: string
  devices?: { id: string; name: string; platform: string; ip: string; lastSeen: string }[]
  watch_history?: { id: string; title: string; progress: number; watchedAt: string; poster?: string }[]
  notes?: { id: string; note: string; author: string; date: string }[]
  timeline?: { id: string; event: string; timestamp: string }[]
}

export function UserProfileDrawer({ user, onClose, onToggleBan, onRevokeSessions }: {
  user: DeepUser
  onClose: () => void
  onToggleBan: (u: DeepUser) => void
  onRevokeSessions: (userId: string, email: string) => void
}) {
  const [activeTab, setActiveTab] = useState<'info' | 'subscription' | 'devices' | 'history' | 'notes' | 'timeline'>('info')
  const [newNote, setNewNote] = useState('')
  const [notesList, setNotesList] = useState(user.notes || [
    { id: 'n1', note: 'User reported playback issue on Android TV. Issued 7 days premium credit.', author: 'Admin Harshal', date: '2026-08-01' }
  ])
  const [noteAddedMsg, setNoteAddedMsg] = useState(false)

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newNote.trim()) return
    const created = { id: `n_${Date.now()}`, note: newNote.trim(), author: 'Admin Console', date: new Date().toLocaleDateString() }
    setNotesList([created, ...notesList])
    setNewNote('')
    setNoteAddedMsg(true)
    setTimeout(() => setNoteAddedMsg(false), 2000)
  }

  const defaultDevices = user.devices || [
    { id: 'dev_pixel8_99a', name: 'Google Pixel 8 Pro', platform: 'Android 16', ip: '152.58.12.99', lastSeen: '2 hours ago' },
    { id: 'dev_tv_881b', name: 'Samsung 4K Android TV', platform: 'Android TV 14', ip: '152.58.12.99', lastSeen: 'Yesterday' }
  ]

  const defaultHistory = user.watch_history || [
    { id: 'm1', title: 'Interstellar (2014)', progress: 78, watchedAt: 'Yesterday', poster: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg' },
    { id: 'm2', title: 'Dune: Part Two (2024)', progress: 100, watchedAt: '3 days ago', poster: '/czembW0RhiL1RFvJjhx6r2Vo3v.jpg' },
    { id: 'm3', title: 'Breaking Bad S5 E16', progress: 45, watchedAt: '5 days ago', poster: '/zzW4wgTo2dCStBhSJHuGdoV0mY1.jpg' }
  ]

  const defaultTimeline = user.timeline || [
    { id: 't1', event: 'Watched Interstellar (78% completed)', timestamp: 'Yesterday at 10:45 PM' },
    { id: 't2', event: 'Added Dune: Part Two to Watchlist', timestamp: '3 days ago at 4:20 PM' },
    { id: 't3', event: 'Logged in from Google Pixel 8 Pro', timestamp: '3 days ago at 4:18 PM' },
    { id: 't4', event: 'Account Registered via Google Auth', timestamp: 'Aug 1, 2026' }
  ]

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#121218] border-l border-white/10 h-full flex flex-col shadow-2xl overflow-hidden relative">
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-white/10 bg-[#09090c] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#E50914] text-white flex items-center justify-center font-black text-lg shadow-lg shadow-[#E50914]/30">
              {user.display_name ? user.display_name.substring(0, 2).toUpperCase() : 'US'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">{user.display_name || 'Anonymous User'}</h3>
                {user.banned ? (
                  <span className="bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full">BANNED</span>
                ) : (
                  <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full">ACTIVE</span>
                )}
              </div>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">{user.email} • ID: {user.user_id}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="p-4 bg-[#0d0d12] border-b border-white/10 flex items-center justify-between gap-2 overflow-x-auto">
          <button
            onClick={() => onToggleBan(user)}
            className={`px-3 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 shrink-0 ${
              user.banned
                ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20'
            }`}
          >
            {user.banned ? <ShieldCheck className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
            <span>{user.banned ? 'Unban Account' : 'Ban Account'}</span>
          </button>

          <button
            onClick={() => onRevokeSessions(user.user_id, user.email)}
            className="px-3 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-xs font-extrabold rounded-xl transition-all flex items-center gap-1.5 shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout All Devices</span>
          </button>

          <button
            onClick={() => alert(`Password reset link dispatched to ${user.email}`)}
            className="px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 text-xs font-extrabold rounded-xl transition-all flex items-center gap-1.5 shrink-0"
          >
            <Key className="w-3.5 h-3.5" />
            <span>Reset Password</span>
          </button>
        </div>

        {/* Sub-Tabs Nav */}
        <div className="flex border-b border-white/10 bg-[#09090c] px-6 gap-2 overflow-x-auto">
          {[
            { id: 'info', label: 'Basic Info' },
            { id: 'subscription', label: 'Subscription' },
            { id: 'devices', label: 'Devices' },
            { id: 'history', label: 'Watch History' },
            { id: 'notes', label: 'Support Notes' },
            { id: 'timeline', label: 'Timeline' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`py-3 px-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap ${
                activeTab === t.id
                  ? 'border-[#E50914] text-white'
                  : 'border-transparent text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content Body Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'info' && (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
                  <span className="text-[11px] text-zinc-500 font-semibold block mb-1">Country / Region</span>
                  <span className="text-xs font-bold text-white">{user.country || 'India (IN)'}</span>
                </div>
                <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
                  <span className="text-[11px] text-zinc-500 font-semibold block mb-1">Language</span>
                  <span className="text-xs font-bold text-white">{user.language || 'English (US)'}</span>
                </div>
                <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
                  <span className="text-[11px] text-zinc-500 font-semibold block mb-1">Registration Date</span>
                  <span className="text-xs font-mono font-bold text-white">{new Date(user.created_at).toLocaleDateString()}</span>
                </div>
                <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
                  <span className="text-[11px] text-zinc-500 font-semibold block mb-1">Last Login</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">{user.last_login || '2 hours ago'}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'subscription' && (
            <div className="flex flex-col gap-5">
              <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-zinc-500 uppercase font-mono tracking-wider">Active Plan</span>
                  <h4 className="text-lg font-black text-amber-400 mt-0.5">{user.plan || 'Premium Monthly'}</h4>
                  <p className="text-xs text-zinc-400 mt-1">Renews on Sept 1, 2026 via Stripe</p>
                </div>
                <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold px-3 py-1.5 rounded-full text-xs">
                  AUTO-RENEW ON
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => alert(`Granted 30 days free Premium to ${user.email}`)}
                  className="flex-1 py-3 bg-[#E50914] hover:bg-[#B20710] text-white font-extrabold text-xs rounded-xl transition-all shadow-lg active:scale-95"
                >
                  Grant 30 Days Premium
                </button>
                <button
                  onClick={() => alert(`Refund issued for ${user.email}`)}
                  className="px-4 py-3 bg-white/5 hover:bg-white/10 text-zinc-300 font-bold text-xs rounded-xl transition-all border border-white/10"
                >
                  Issue Refund
                </button>
              </div>
            </div>
          )}

          {activeTab === 'devices' && (
            <div className="flex flex-col gap-3">
              {defaultDevices.map((d) => (
                <div key={d.id} className="bg-[#09090c] border border-white/10 p-4 rounded-2xl flex items-center justify-between text-xs">
                  <div>
                    <div className="font-extrabold text-white flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-blue-400" />
                      <span>{d.name}</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 font-mono mt-1">Platform: {d.platform} • IP: {d.ip}</div>
                    <div className="text-[10px] text-zinc-600 font-mono">Last active: {d.lastSeen}</div>
                  </div>
                  <button
                    onClick={() => alert(`Revoked device ${d.name}`)}
                    className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition-all"
                    title="Logout Device"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="flex flex-col gap-3">
              {defaultHistory.map((h) => (
                <div key={h.id} className="bg-[#09090c] border border-white/10 p-3.5 rounded-2xl flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-10 bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-500">
                      <Play className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <div className="font-extrabold text-white">{h.title}</div>
                      <div className="text-[11px] text-zinc-500 font-mono">Watched {h.watchedAt}</div>
                    </div>
                  </div>
                  <div className="text-right w-28">
                    <div className="text-xs font-mono font-bold text-amber-400">{h.progress}%</div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${h.progress}%` }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="flex flex-col gap-5">
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add internal support note (only visible to admins)..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="flex-1 bg-[#09090c] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                <button type="submit" className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl flex items-center gap-1">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </form>

              {noteAddedMsg && (
                <div className="bg-emerald-500/10 text-emerald-400 text-xs p-2.5 rounded-xl font-bold flex items-center gap-2">
                  <Check className="w-4 h-4" /> Support note saved!
                </div>
              )}

              <div className="flex flex-col gap-3">
                {notesList.map((n) => (
                  <div key={n.id} className="bg-[#09090c] border border-white/10 p-4 rounded-2xl text-xs">
                    <p className="text-zinc-200">{n.note}</p>
                    <div className="text-[10px] text-zinc-500 font-mono mt-2 flex justify-between">
                      <span>{n.author}</span>
                      <span>{n.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="flex flex-col gap-4 relative pl-4 border-l border-white/10">
              {defaultTimeline.map((t) => (
                <div key={t.id} className="relative group">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#E50914] absolute -left-[21px] top-1"></div>
                  <div className="text-xs font-bold text-white">{t.event}</div>
                  <div className="text-[11px] text-zinc-500 font-mono flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3 text-zinc-600" /> {t.timestamp}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

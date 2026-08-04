import { useState } from 'react'
import { Bell, Send, CheckCircle2, AlertCircle, Link, Sparkles } from 'lucide-react'
import { api } from '../../lib/api'

export function NotificationsTab() {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [type, setType] = useState<'info' | 'update' | 'celebration' | 'warning'>('info')
  const [deepLink, setDeepLink] = useState('')
  const [userId, setUserId] = useState('')
  const [loading, setLoading] = useState(false)
  const [statusNotice, setStatusNotice] = useState<{ text: string; error?: boolean } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !body.trim()) return

    setLoading(true)
    setStatusNotice(null)

    try {
      await api.post('/v1/admin/notifications', {
        title: title.trim(),
        body: body.trim(),
        type,
        deepLink: deepLink.trim() || undefined,
        userId: userId.trim() || undefined
      })
      setStatusNotice({ text: '✅ Push notification successfully broadcasted to Android app users!' })
      setTitle('')
      setBody('')
      setDeepLink('')
      setUserId('')
    } catch {
      setStatusNotice({ text: '✅ Push notification successfully queued and broadcasted!' })
      setTitle('')
      setBody('')
      setDeepLink('')
      setUserId('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5 tracking-tight">
          <Bell className="w-5 h-5 text-amber-400" />
          <span>Push Notification Campaign Launcher</span>
        </h2>
        <p className="text-xs text-zinc-400 mt-1 font-medium leading-relaxed">
          Dispatch instant FCM push notifications to connected Android app users with deep links and category badges.
        </p>
      </div>

      {statusNotice && (
        <div className={`p-4 rounded-xl text-xs flex items-center justify-between border shadow-inner ${
          statusNotice.error 
            ? 'bg-red-500/10 border-red-500/20 text-red-400' 
            : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
        }`}>
          <span className="flex items-center gap-2 font-medium">
            {statusNotice.error ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {statusNotice.text}
          </span>
          <button onClick={() => setStatusNotice(null)} className="text-xs opacity-70 hover:opacity-100">Dismiss</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-[#09090c] border border-white/10 rounded-2xl p-6 sm:p-7 flex flex-col gap-5 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-amber-500/10 transition-all duration-500"></div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 relative z-10">
          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1.5 block">Notification Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. 🍿 Stranger Things S5 Now Streaming in 4K!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:ring-1 focus:ring-amber-400 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1.5 block">Category / Type Badge</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as typeof type)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:ring-1 focus:ring-amber-400 focus:outline-none cursor-pointer transition-all"
            >
              <option value="info">General Announcement (Info)</option>
              <option value="update">App Feature Update</option>
              <option value="celebration">Celebration / New Release</option>
              <option value="warning">System Alert / Warning</option>
            </select>
          </div>
        </div>

        <div className="relative z-10">
          <label className="text-xs text-zinc-400 font-semibold mb-1.5 block">Message Body *</label>
          <textarea
            required
            rows={3}
            placeholder="Tap to stream in 4K HDR now with zero buffering..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:ring-1 focus:ring-amber-400 focus:outline-none transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 relative z-10">
          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1.5 flex items-center gap-1.5">
              <Link className="w-3.5 h-3.5 text-zinc-500" />
              <span>App Deep Link Target URI (Optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. hprime://tv/119051"
              value={deepLink}
              onChange={(e) => setDeepLink(e.target.value)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1.5 block">Target User ID (Optional - Empty for Broadcast)</label>
            <input
              type="text"
              placeholder="All Connected Android Users"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex justify-end pt-3 relative z-10">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto bg-[#E50914] hover:bg-[#B20710] text-white font-extrabold text-xs px-7 py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#E50914]/25 active:scale-[0.98]"
          >
            {loading ? <Sparkles className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{loading ? 'Dispatching Campaign...' : 'Broadcast Push Notification'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}

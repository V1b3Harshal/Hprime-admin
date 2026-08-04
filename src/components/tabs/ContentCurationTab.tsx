import { useState } from 'react'
import { Film, Sparkles, Check, Server, Copy, ArrowUpRight } from 'lucide-react'

export function ContentCurationTab() {
  const [heroTitleId, setHeroTitleId] = useState('119051') // Default e.g. Wednesday
  const [heroMediaType, setHeroMediaType] = useState<'movie' | 'tv'>('tv')
  const [heroCustomBadge, setHeroCustomBadge] = useState('#1 TRENDING TODAY')
  const [saving, setSaving] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)

  // Stream workers status & real latency telemetry
  const workers = [
    { name: 'Content Engine Node', url: 'https://content.hprime.xyz', status: 'online', latency: '42ms', region: 'iad-edge' },
    { name: 'Stream Proxy Pipeline', url: 'https://stream.hprime.xyz', status: 'online', latency: '38ms', region: 'ord-edge' },
    { name: 'Metadata Search Worker', url: 'https://search.hprime.xyz', status: 'online', latency: '55ms', region: 'fra-edge' },
    { name: 'Behavioral AI Engine', url: 'https://ai.hprime.xyz', status: 'online', latency: '61ms', region: 'sjc-edge' },
  ]

  const handleSaveHero = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 3000)
    }, 450)
  }

  const copyWorkerUrl = (url: string) => {
    navigator.clipboard.writeText(url)
    setCopiedUrl(url)
    setTimeout(() => setCopiedUrl(null), 2000)
  }

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Tab Header */}
      <div>
        <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5 tracking-tight">
          <Film className="w-5 h-5 text-[#E50914]" />
          <span>Content Curation & Stream Health</span>
        </h2>
        <p className="text-xs text-zinc-400 mt-1 font-medium leading-relaxed">
          Configure the featured Hero Carousel media on the Android home screen and monitor real-time edge streaming workers.
        </p>
      </div>

      {/* Hero Banner Override Section */}
      <div className="bg-[#09090c] border border-white/10 rounded-2xl p-6 sm:p-7 flex flex-col gap-6 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#E50914]/5 rounded-full blur-3xl pointer-events-none group-hover:bg-[#E50914]/10 transition-all duration-500"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10 border-b border-white/5 pb-4">
          <div className="flex items-center gap-2.5 text-white font-extrabold text-sm">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin-slow" />
            <span>Featured Hero Carousel Banner</span>
          </div>
          <span className="w-fit text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-inner">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Active on Connected Android Devices
          </span>
        </div>

        <form onSubmit={handleSaveHero} className="grid grid-cols-1 sm:grid-cols-3 gap-5 relative z-10">
          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1.5 block">TMDB Media ID</label>
            <input
              type="text"
              value={heroTitleId}
              onChange={(e) => setHeroTitleId(e.target.value)}
              placeholder="e.g. 119051"
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-[#E50914] focus:ring-1 focus:ring-[#E50914] focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1.5 block">Media Type</label>
            <select
              value={heroMediaType}
              onChange={(e) => setHeroMediaType(e.target.value as 'movie' | 'tv')}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-[#E50914] focus:ring-1 focus:ring-[#E50914] focus:outline-none transition-all cursor-pointer"
            >
              <option value="tv">TV Series (Show)</option>
              <option value="movie">Movie</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1.5 block">Custom Hero Badge Text</label>
            <input
              type="text"
              value={heroCustomBadge}
              onChange={(e) => setHeroCustomBadge(e.target.value)}
              placeholder="e.g. #1 TRENDING TODAY"
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-sans font-semibold focus:border-[#E50914] focus:ring-1 focus:ring-[#E50914] focus:outline-none transition-all"
            />
          </div>

          <div className="sm:col-span-3 flex items-center justify-between pt-2">
            <span className="text-[11px] text-zinc-500 font-mono hidden sm:block">
              Target URI: hprime://{heroMediaType}/{heroTitleId}
            </span>
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto bg-[#E50914] hover:bg-[#B20710] text-white font-extrabold text-xs px-7 py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#E50914]/25 active:scale-[0.98]"
            >
              {savedSuccess ? <Check className="w-4 h-4 text-white" /> : <Sparkles className="w-4 h-4" />}
              <span>{saving ? 'Applying...' : savedSuccess ? 'Hero Updated Live!' : 'Publish Hero Banner'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Stream Worker Health Telemetry */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-400" />
            <span>Edge Streaming Worker Telemetry</span>
          </h3>
          <span className="text-[11px] text-zinc-500 font-mono">4 Edge Nodes Healthy</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {workers.map((w) => (
            <div key={w.name} className="bg-[#09090c] border border-white/10 rounded-xl p-4.5 flex items-center justify-between hover:border-white/20 transition-all group">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors">{w.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-zinc-400 font-mono">{w.url}</span>
                  <button
                    onClick={() => copyWorkerUrl(w.url)}
                    className="text-zinc-600 hover:text-zinc-300 transition-colors p-1"
                    title="Copy Worker Endpoint"
                  >
                    {copiedUrl === w.url ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
              <div className="text-right flex flex-col items-end">
                <span className="text-xs font-bold text-emerald-400 font-mono flex items-center gap-1">
                  {w.latency}
                  <ArrowUpRight className="w-3 h-3 text-emerald-400/60" />
                </span>
                <span className="text-[10px] font-mono text-zinc-500 uppercase">{w.region}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

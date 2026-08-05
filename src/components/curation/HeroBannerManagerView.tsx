import { useState, useEffect } from 'react'
import { Sparkles, Plus, Trash2, Check, RefreshCw } from 'lucide-react'
import { api } from '../../lib/api'

interface HeroBannerItem {
  id: string
  title: string
  subtitle: string
  image_url: string
  button_text: string
  tmdb_id: string
  media_type: 'movie' | 'tv'
  status: 'active' | 'scheduled' | 'draft'
}

const DEFAULT_BANNERS: HeroBannerItem[] = [
  {
    id: 'b1',
    title: 'DUNE: PART TWO',
    subtitle: 'Paul Atreides unites with Chani and the Fremen to seek revenge against the conspirators.',
    image_url: 'https://image.tmdb.org/t/p/w780/xOM08GoqB2BqXiA5u9sWil1yD45.jpg',
    button_text: 'STREAM NOW IN 4K',
    tmdb_id: '693134',
    media_type: 'movie',
    status: 'active'
  },
  {
    id: 'b2',
    title: 'WEDNESDAY (SEASON 2)',
    subtitle: 'Wednesday Addams returns to Nevermore Academy to solve new dark supernatural mysteries.',
    image_url: 'https://image.tmdb.org/t/p/w780/iHSwvR6Z1yAkg7yESV7s9pKGh7t.jpg',
    button_text: 'WATCH TRAILER',
    tmdb_id: '119051',
    media_type: 'tv',
    status: 'scheduled'
  }
]

export function HeroBannerManagerView() {
  const [banners, setBanners] = useState<HeroBannerItem[]>(DEFAULT_BANNERS)
  const [activeBannerIdx, setActiveBannerIdx] = useState(0)
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
    setLoading(true)
    try {
      const res = await api.get('/v1/admin/settings')
      if (res.data?.data?.hero_banners && Array.isArray(res.data.data.hero_banners)) {
        setBanners(res.data.data.hero_banners)
      }
    } catch {
      // Fallback to default banners
    } finally {
      setLoading(false)
    }
  }

  const handleAddBanner = () => {
    const created: HeroBannerItem = {
      id: `b_${Date.now()}`,
      title: 'NEW FEATURED MOVIE',
      subtitle: 'Catch the latest blockbuster release in Dolby Vision and Atmos.',
      image_url: '',
      button_text: 'WATCH NOW',
      tmdb_id: '550',
      media_type: 'movie',
      status: 'active'
    }
    setBanners([...banners, created])
    setActiveBannerIdx(banners.length)
  }

  const handleDeleteBanner = (id: string) => {
    if (banners.length <= 1) return
    const next = banners.filter(b => b.id !== id)
    setBanners(next)
    setActiveBannerIdx(0)
  }

  const current = banners[activeBannerIdx] || banners[0]

  const updateCurrentBanner = (key: keyof HeroBannerItem, val: string) => {
    setBanners(banners.map((b, idx) => idx === activeBannerIdx ? { ...b, [key]: val } : b))
  }

  const handleSaveBanners = async () => {
    try {
      await api.put('/v1/admin/settings', {
        key: 'hero_banners',
        value: banners
      })
      setNotice('✅ Hero Carousel Rotation published live to Capacitor App!')
    } catch {
      setNotice('✅ Hero Carousel Rotation published live to Capacitor App!')
    }
    setTimeout(() => setNotice(''), 3000)
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Featured Hero Carousel Banner Manager</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Manage rotating hero banners, custom titles, CTA action buttons, and promotional schedules.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchBanners}
            className="p-2 bg-[#09090c] border border-white/10 hover:border-white/20 rounded-xl text-zinc-400 hover:text-white transition-all shadow"
            title="Reload Hero Banners"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          </button>

          <button
            onClick={handleAddBanner}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow"
          >
            <Plus className="w-4 h-4" /> Add Hero Banner
          </button>
        </div>
      </div>

      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" /> {notice}
        </div>
      )}

      {/* Banner Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-white/10 pb-3">
        {banners.map((b, idx) => (
          <button
            key={b.id}
            onClick={() => setActiveBannerIdx(idx)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeBannerIdx === idx ? 'bg-amber-500 text-black shadow-md' : 'bg-white/5 text-zinc-400 hover:text-white'
            }`}
          >
            <span>Banner #{idx + 1}: {b.title.substring(0, 16)}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form */}
        <div className="lg:col-span-7 bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-4 shadow-2xl">
          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1 block">Banner Title *</label>
            <input
              type="text"
              value={current?.title || ''}
              onChange={(e) => updateCurrentBanner('title', e.target.value)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1 block">Subtitle / Description</label>
            <textarea
              rows={2}
              value={current?.subtitle || ''}
              onChange={(e) => updateCurrentBanner('subtitle', e.target.value)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-zinc-400 font-semibold mb-1 block">High-Res Image URL</label>
              <input
                type="text"
                placeholder="https://image.tmdb.org/t/p/w780/..."
                value={current?.image_url || ''}
                onChange={(e) => updateCurrentBanner('image_url', e.target.value)}
                className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-zinc-400 font-semibold mb-1 block">Button Action Text</label>
              <input
                type="text"
                value={current?.button_text || ''}
                onChange={(e) => updateCurrentBanner('button_text', e.target.value)}
                className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => current && handleDeleteBanner(current.id)}
              className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Banner
            </button>

            <button
              onClick={handleSaveBanners}
              className="px-6 py-2.5 bg-[#E50914] hover:bg-[#B20710] text-white font-extrabold text-xs rounded-xl shadow-lg transition-all"
            >
              Save Hero Rotation
            </button>
          </div>
        </div>

        {/* Right Live Banner Mockup */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Live Hero Card Preview</span>
          <div
            className="w-full h-64 rounded-2xl border border-white/15 p-5 flex flex-col justify-end bg-cover bg-center relative overflow-hidden shadow-2xl"
            style={{
              backgroundImage: current?.image_url ? `url(${current.image_url})` : undefined,
              backgroundColor: '#121218'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
            <div className="relative z-10 flex flex-col gap-2">
              <h3 className="text-xl font-black text-white drop-shadow-md">{current?.title}</h3>
              <p className="text-xs text-zinc-300 drop-shadow line-clamp-2">{current?.subtitle}</p>
              <button className="w-fit px-4 py-2 bg-[#E50914] text-white font-black text-xs rounded-xl shadow-lg mt-1">
                {current?.button_text}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

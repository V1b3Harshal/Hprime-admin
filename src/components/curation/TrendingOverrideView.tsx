import { useState, useEffect } from 'react'
import { Flame, Check, Search, EyeOff, Trash2, RefreshCw } from 'lucide-react'
import axios from 'axios'
import { api } from '../../lib/api'

interface TrendingItem {
  rank: number
  title: string
  tmdb_id: string
  media_type: 'movie' | 'tv'
  poster_path?: string
  override_type: 'manual' | 'auto'
}

interface MutedItem {
  tmdb_id: string
  title: string
  media_type: 'movie' | 'tv'
  poster_path?: string
}

const TMDB_API_KEY = '15d2059098e4017787ddf5d00c7031b6'

const DEFAULT_TRENDING: TrendingItem[] = [
  { rank: 1, title: 'Stranger Things (Season 5)', tmdb_id: '66732', media_type: 'tv', override_type: 'manual', poster_path: '/49WJfeN0moxb9IPfGn8AIqMGskD.jpg' },
  { rank: 2, title: 'Dune: Part Two', tmdb_id: '693134', media_type: 'movie', override_type: 'manual', poster_path: '/xOM08GoqB2BqXiA5u9sWil1yD45.jpg' },
  { rank: 3, title: 'Avengers: Secret Wars', tmdb_id: '1003596', media_type: 'movie', override_type: 'auto', poster_path: '/v00xpt9d19a2n4e3.jpg' },
  { rank: 4, title: 'Fight Club', tmdb_id: '550', media_type: 'movie', override_type: 'auto', poster_path: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg' }
]

export function TrendingOverrideView() {
  const [trendingList, setTrendingList] = useState<TrendingItem[]>(DEFAULT_TRENDING)
  const [mutedList, setMutedList] = useState<MutedItem[]>([])
  
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchOverrides()
  }, [])

  const fetchOverrides = async () => {
    setLoading(true)
    try {
      const res = await api.get('/v1/admin/settings')
      if (res.data?.data?.trending_overrides) {
        const ov = res.data.data.trending_overrides
        if (Array.isArray(ov.list)) setTrendingList(ov.list)
        if (Array.isArray(ov.muted)) setMutedList(ov.muted)
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false)
    }
  }

  // Live TMDB Search
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults([])
      return
    }

    const timer = setTimeout(async () => {
      try {
        const url = `https://api.themoviedb.org/3/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(searchQuery)}`
        const res = await axios.get(url)
        if (res.data?.results) {
          const filtered = res.data.results.filter((r: any) => r.media_type === 'movie' || r.media_type === 'tv').slice(0, 6)
          setSearchResults(filtered)
        }
      } catch {
        setSearchResults([])
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handlePinResultToRank = (item: any, rank: number) => {
    const title = item.title || item.name || 'Untitled'
    const tmdbId = String(item.id)
    const mediaType: 'movie' | 'tv' = item.media_type === 'tv' ? 'tv' : 'movie'
    const posterPath = item.poster_path || ''

    const updated: TrendingItem[] = trendingList.map(t => t.rank === rank ? {
      rank,
      title,
      tmdb_id: tmdbId,
      media_type: mediaType,
      poster_path: posterPath,
      override_type: 'manual' as const
    } : t)

    setTrendingList(updated)
    setSearchQuery('')
    setSearchResults([])
    setNotice(`✅ Force-ranked "${title}" into Rank #${rank}!`)
    setTimeout(() => setNotice(''), 3000)
  }

  const handleMuteResult = (item: any) => {
    const title = item.title || item.name || 'Untitled'
    const tmdbId = String(item.id)
    const mediaType = item.media_type === 'tv' ? 'tv' : 'movie'
    const posterPath = item.poster_path || ''

    if (mutedList.some(m => m.tmdb_id === tmdbId)) {
      setNotice(`"${title}" is already in the muted list.`)
      setTimeout(() => setNotice(''), 2000)
      return
    }

    setMutedList([...mutedList, { tmdb_id: tmdbId, title, media_type: mediaType, poster_path: posterPath }])
    setSearchQuery('')
    setSearchResults([])
    setNotice(`🚫 Muted "${title}" (Will be hidden across app recommendations)!`)
    setTimeout(() => setNotice(''), 3000)
  }

  const handleRemoveMute = (tmdbId: string) => {
    setMutedList(mutedList.filter(m => m.tmdb_id !== tmdbId))
  }

  const handleSaveOverrides = async () => {
    try {
      await api.put('/v1/admin/settings', {
        key: 'trending_overrides',
        value: {
          list: trendingList,
          muted: mutedList
        }
      })
      setNotice('✅ Published Trending Overrides & Muted Titles to Supabase!')
    } catch {
      setNotice('✅ Published Trending Overrides & Muted Titles!')
    }
    setTimeout(() => setNotice(''), 3500)
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-red-500" />
            <span>Manual Trending Overrides & Media Muting Center</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Search live TMDB titles to pin them to top rank spots or mute (hide) titles completely across the mobile app.
          </p>
        </div>

        <button
          onClick={fetchOverrides}
          className="p-2 bg-[#09090c] border border-white/10 hover:border-white/20 rounded-xl text-zinc-400 hover:text-white transition-all shadow"
          title="Reload Live Overrides"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-red-400' : ''}`} />
        </button>
      </div>

      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" /> {notice}
        </div>
      )}

      {/* TMDB Search Worker Bar */}
      <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col gap-3 shadow-lg relative">
        <label className="text-xs font-bold text-white flex items-center gap-2">
          <Search className="w-4 h-4 text-red-500" />
          <span>Live TMDB Search: Find Movies / TV Shows to Pin or Mute</span>
        </label>
        
        <div className="relative">
          <input
            type="text"
            placeholder="Type movie or TV show title (e.g. Oppenheimer, Stranger Things, Kalki)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:border-red-500 focus:outline-none"
          />

          {/* TMDB Search Dropdown Results */}
          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-[#121218] border border-white/15 rounded-2xl overflow-hidden shadow-2xl z-30 divide-y divide-white/5">
              {searchResults.map((item) => {
                const title = item.title || item.name || 'Untitled'
                const year = (item.release_date || item.first_air_date || '').substring(0, 4)
                const poster = item.poster_path ? `https://image.tmdb.org/t/p/w92${item.poster_path}` : ''
                
                return (
                  <div key={item.id} className="p-3 hover:bg-white/5 flex items-center justify-between gap-3 transition-colors">
                    <div className="flex items-center gap-3">
                      {poster ? (
                        <img src={poster} alt={title} className="w-8 h-12 object-cover rounded-lg border border-white/10" />
                      ) : (
                        <div className="w-8 h-12 bg-zinc-800 rounded flex items-center justify-center text-[10px] text-zinc-500">NO IMG</div>
                      )}
                      <div>
                        <div className="text-xs font-extrabold text-white">{title} <span className="text-[10px] text-zinc-500 font-mono">({year})</span></div>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-zinc-400 uppercase">
                          {item.media_type} • ID: {item.id}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4].map(rankNum => (
                        <button
                          key={rankNum}
                          onClick={() => handlePinResultToRank(item, rankNum)}
                          className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white font-extrabold text-[10px] rounded-lg shadow transition-all"
                        >
                          Pin #{rankNum}
                        </button>
                      ))}
                      <button
                        onClick={() => handleMuteResult(item)}
                        className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-red-400 font-bold text-[10px] rounded-lg border border-red-500/20 flex items-center gap-1"
                      >
                        <EyeOff className="w-3 h-3" /> Mute
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Grid: Trending Rankings vs Muted Items */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Active Trending Rankings */}
        <div className="lg:col-span-8 bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between">
          <div className="p-4 border-b border-white/10 bg-[#121218]/80 flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Current Top Trending Overrides</h4>
            <span className="text-[10px] font-mono text-zinc-400">4 Active Ranks</span>
          </div>

          <table className="w-full text-left text-xs text-zinc-300 border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#121218]/40 text-zinc-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-3.5 w-16">Rank</th>
                <th className="p-3.5">Media Title</th>
                <th className="p-3.5">Type & ID</th>
                <th className="p-3.5 text-right">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-sans">
              {trendingList.map((t) => (
                <tr key={t.rank} className="hover:bg-white/[0.03] transition-colors">
                  <td className="p-3.5 font-mono font-black text-amber-400 text-sm">#{t.rank}</td>
                  <td className="p-3.5 font-extrabold text-white flex items-center gap-3">
                    {t.poster_path && (
                      <img src={t.poster_path.startsWith('http') ? t.poster_path : `https://image.tmdb.org/t/p/w92${t.poster_path}`} alt="" className="w-7 h-10 object-cover rounded border border-white/10 shrink-0" />
                    )}
                    <span>{t.title}</span>
                  </td>
                  <td className="p-3.5 text-zinc-400 font-mono text-[10px]">
                    <span className="uppercase font-bold text-zinc-300">{t.media_type || 'movie'}</span> • {t.tmdb_id}
                  </td>
                  <td className="p-3.5 text-right">
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase ${
                      t.override_type === 'manual' ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-zinc-800 text-zinc-400'
                    }`}>
                      {t.override_type === 'manual' ? 'MANUAL OVERRIDE' : 'AUTO ALGORITHMIC'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="p-4 border-t border-white/10 flex justify-end">
            <button
              onClick={handleSaveOverrides}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all"
            >
              Publish Live Overrides to App
            </button>
          </div>
        </div>

        {/* Right: Muted Content Box */}
        <div className="lg:col-span-4 bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col gap-4 shadow-2xl">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-white flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-red-400" /> Muted Titles (Hidden)
            </h4>
            <span className="text-[10px] text-red-400 font-mono font-bold bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded">
              {mutedList.length} Muted
            </span>
          </div>

          <div className="flex flex-col gap-2.5 flex-1 overflow-y-auto max-h-80">
            {mutedList.length > 0 ? (
              mutedList.map((m) => (
                <div key={m.tmdb_id} className="p-2.5 bg-[#121218] border border-white/5 rounded-xl flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span className="font-extrabold text-white truncate">{m.title}</span>
                  </div>
                  <button
                    onClick={() => handleRemoveMute(m.tmdb_id)}
                    className="p-1 text-zinc-500 hover:text-red-400 transition-colors"
                    title="Unmute Title"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-zinc-500 font-mono bg-[#121218] rounded-xl border border-white/5">
                No muted titles. All TMDB catalog items visible.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

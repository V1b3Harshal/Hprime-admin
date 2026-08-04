import { useState } from 'react'
import { Flame, Check, Search } from 'lucide-react'

interface TrendingItem {
  rank: number
  title: string
  tmdb_id: string
  override_type: 'manual' | 'auto'
}

export function TrendingOverrideView() {
  const [trendingList, setTrendingList] = useState<TrendingItem[]>([
    { rank: 1, title: 'Stranger Things (Season 5)', tmdb_id: '66732', override_type: 'manual' },
    { rank: 2, title: 'Dune: Part Two', tmdb_id: '693134', override_type: 'manual' },
    { rank: 3, title: 'Avengers: Secret Wars', tmdb_id: '1003596', override_type: 'auto' },
    { rank: 4, title: 'Fight Club', tmdb_id: '550', override_type: 'auto' }
  ])

  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  const handleSetManualRank = (rank: number) => {
    if (!search.trim()) return
    const updated = trendingList.map(t => t.rank === rank ? { ...t, title: search.trim(), override_type: 'manual' as const } : t)
    setTrendingList(updated)
    setSearch('')
    setNotice(`✅ Force-ranked "${search.trim()}" into #${rank} Trending spot!`)
    setTimeout(() => setNotice(''), 3000)
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
          <Flame className="w-4 h-4 text-red-500" />
          <span>Manual Trending Rank Overrides</span>
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          Override automatic algorithmic trending and force specific marketing titles into top ranking positions.
        </p>
      </div>

      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" /> {notice}
        </div>
      )}

      <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col gap-4 shadow-lg">
        <label className="text-xs font-bold text-white">Search & Force Rank Title</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title to pin to #1 Trending spot..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:border-red-500 focus:outline-none"
            />
          </div>
          <button
            onClick={() => handleSetManualRank(1)}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-xl shadow transition-all shrink-0"
          >
            Pin to #1 Spot
          </button>
        </div>
      </div>

      <div className="bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full text-left text-xs text-zinc-300 border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#121218]/80 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
              <th className="p-4 w-16">Rank</th>
              <th className="p-4">Media Title</th>
              <th className="p-4">TMDB ID</th>
              <th className="p-4 text-right">Trending Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-sans">
            {trendingList.map((t) => (
              <tr key={t.rank} className="hover:bg-white/[0.03] transition-colors">
                <td className="p-4 font-mono font-black text-amber-400 text-sm">#{t.rank}</td>
                <td className="p-4 font-bold text-white">{t.title}</td>
                <td className="p-4 text-zinc-400 font-mono text-[11px]">{t.tmdb_id}</td>
                <td className="p-4 text-right">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                    t.override_type === 'manual' ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    {t.override_type === 'manual' ? 'MANUAL OVERRIDE' : 'AUTO ALGORITHMIC'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

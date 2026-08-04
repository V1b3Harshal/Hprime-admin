import { useState } from 'react'
import { Film, Plus, Check } from 'lucide-react'

interface CollectionItem {
  id: string
  name: string
  description: string
  item_count: number
  badge: string
}

export function CollectionsView() {
  const [collections, setCollections] = useState<CollectionItem[]>([
    { id: 'c1', name: 'Oscar Winners Collection', description: 'Handpicked Academy Award winning masterpieces.', item_count: 14, badge: 'CURATED' },
    { id: 'c2', name: 'Marvel Cinematic Universe', description: 'The complete Infinity Saga and Multiverse sagas.', item_count: 32, badge: 'POPULAR' },
    { id: 'c3', name: '90s Nostalgia Classics', description: 'Iconic movies that defined the 1990s cinema era.', item_count: 20, badge: 'CLASSICS' },
    { id: 'c4', name: 'Top Rated Anime Hits', description: 'Top rated anime series and theatrical films.', item_count: 18, badge: 'ANIME' }
  ])

  const [notice, setNotice] = useState('')

  const handleCreateCollection = () => {
    const created: CollectionItem = {
      id: `c_${Date.now()}`,
      name: 'New Custom Playlist',
      description: 'Handpicked curated collection.',
      item_count: 0,
      badge: 'CUSTOM'
    }
    setCollections([...collections, created])
    setNotice('Created new collection draft!')
    setTimeout(() => setNotice(''), 2000)
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Film className="w-4 h-4 text-blue-400" />
            <span>Curated Collections & Custom Playlists</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Build custom playlists and themed collections to feature on the Android home screen.
          </p>
        </div>

        <button
          onClick={handleCreateCollection}
          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow"
        >
          <Plus className="w-4 h-4" /> Create Collection
        </button>
      </div>

      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" /> {notice}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {collections.map((c) => (
          <div key={c.id} className="bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-lg hover:border-white/20 transition-all">
            <div className="flex flex-col gap-2 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-full uppercase">
                  {c.badge}
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">{c.item_count} Media Titles</span>
              </div>
              <h4 className="text-sm font-black text-white">{c.name}</h4>
              <p className="text-xs text-zinc-400">{c.description}</p>
            </div>

            <div className="flex justify-end border-t border-white/5 pt-3">
              <button
                onClick={() => alert(`Opening Collection Editor for ${c.name}`)}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white font-bold text-xs rounded-xl transition-all border border-white/10"
              >
                Manage Movies in Collection
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

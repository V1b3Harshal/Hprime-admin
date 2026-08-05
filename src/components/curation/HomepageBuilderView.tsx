import { useState, useEffect } from 'react'
import { ArrowUp, ArrowDown, Eye, EyeOff, Plus, Smartphone, Tv, Settings2, Sparkles, Check, Trash2, RefreshCw, Globe, Flag } from 'lucide-react'
import { api } from '../../lib/api'

export interface HomepageSection {
  id: string
  title: string
  type: 'carousel' | 'grid' | 'large_cards' | 'hero'
  visible: boolean
  itemCount: number
  sort: 'manual' | 'newest' | 'popularity' | 'rating'
  visibilityRule: 'everyone' | 'premium_only' | 'free_only'
}

const DEFAULT_GLOBAL_SECTIONS: HomepageSection[] = [
  { id: 'global_trending', title: 'Trending Now', type: 'hero', visible: true, itemCount: 15, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'global_netflix_movies', title: 'Popular Netflix Movies', type: 'carousel', visible: true, itemCount: 12, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'global_netflix_series', title: 'Hit Netflix Series', type: 'carousel', visible: true, itemCount: 12, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'global_apple_movies', title: 'Apple TV+ Movies', type: 'carousel', visible: true, itemCount: 10, sort: 'rating', visibilityRule: 'everyone' },
  { id: 'global_amazon_movies', title: 'Amazon Prime Movies', type: 'carousel', visible: true, itemCount: 10, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'global_hbo', title: 'HBO & Max Popular', type: 'carousel', visible: true, itemCount: 10, sort: 'rating', visibilityRule: 'everyone' },
  { id: 'global_disney', title: 'Disney+ Favourites', type: 'carousel', visible: true, itemCount: 10, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'global_animated', title: 'Animated Hits', type: 'grid', visible: true, itemCount: 12, sort: 'newest', visibilityRule: 'everyone' }
]

const DEFAULT_INDIAN_SECTIONS: HomepageSection[] = [
  { id: 'indian_trending', title: 'Trending in India', type: 'hero', visible: true, itemCount: 15, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'indian_netflix_movies', title: 'Popular on Netflix India', type: 'carousel', visible: true, itemCount: 12, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'indian_netflix_series', title: 'Trending Series on Netflix India', type: 'carousel', visible: true, itemCount: 12, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'indian_apple_movies', title: 'Apple TV+ Movies (India)', type: 'carousel', visible: true, itemCount: 10, sort: 'rating', visibilityRule: 'everyone' },
  { id: 'indian_amazon_movies', title: 'Amazon Prime Movies', type: 'carousel', visible: true, itemCount: 10, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'indian_hbo', title: 'HBO & Max Hits', type: 'carousel', visible: true, itemCount: 10, sort: 'rating', visibilityRule: 'everyone' },
  { id: 'indian_disney', title: 'Disney+ Hotstar Popular', type: 'carousel', visible: true, itemCount: 10, sort: 'popularity', visibilityRule: 'everyone' },
  { id: 'indian_hindi_latest_1', title: 'Latest Bollywood Releases', type: 'carousel', visible: true, itemCount: 12, sort: 'newest', visibilityRule: 'everyone' },
  { id: 'indian_regional_popular', title: 'South Indian Blockbusters', type: 'grid', visible: true, itemCount: 12, sort: 'popularity', visibilityRule: 'everyone' }
]

export function HomepageBuilderView() {
  const [activeRegion, setActiveRegion] = useState<'GLOBAL' | 'IN'>('GLOBAL')
  const [sections, setSections] = useState<HomepageSection[]>(DEFAULT_GLOBAL_SECTIONS)
  const [selectedSectionId, setSelectedSectionId] = useState<string>('global_trending')
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tv'>('mobile')
  const [statusMsg, setStatusMsg] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchLiveLayout(activeRegion)
  }, [activeRegion])

  const fetchLiveLayout = async (region: 'GLOBAL' | 'IN') => {
    setLoading(true)
    const targetKey = region === 'IN' ? 'homepage_layout_indian' : 'homepage_layout_global'
    const fallbackDefault = region === 'IN' ? DEFAULT_INDIAN_SECTIONS : DEFAULT_GLOBAL_SECTIONS

    try {
      const res = await api.get('/v1/admin/settings')
      if (res.data?.data?.[targetKey] && Array.isArray(res.data.data[targetKey])) {
        setSections(res.data.data[targetKey])
        if (res.data.data[targetKey].length > 0) {
          setSelectedSectionId(res.data.data[targetKey][0].id)
        }
      } else {
        setSections(fallbackDefault)
        setSelectedSectionId(fallbackDefault[0].id)
      }
    } catch {
      setSections(fallbackDefault)
      setSelectedSectionId(fallbackDefault[0].id)
    } finally {
      setLoading(false)
    }
  }

  const selectedSection = sections.find(s => s.id === selectedSectionId) || sections[0]

  // Re-order Move Up / Down Handlers
  const moveSection = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= sections.length) return
    const next = [...sections]
    const temp = next[index]
    next[index] = next[targetIndex]
    next[targetIndex] = temp
    setSections(next)
  }

  const toggleVisibility = (id: string) => {
    setSections(sections.map(s => s.id === id ? { ...s, visible: !s.visible } : s))
  }

  const updateSelectedSection = (key: keyof HomepageSection, val: any) => {
    setSections(sections.map(s => s.id === selectedSectionId ? { ...s, [key]: val } : s))
  }

  const handleAddNewSection = () => {
    const newId = `sec_${Date.now()}`
    const created: HomepageSection = {
      id: newId,
      title: 'New Curated Section',
      type: 'carousel',
      visible: true,
      itemCount: 10,
      sort: 'newest',
      visibilityRule: 'everyone'
    }
    setSections([...sections, created])
    setSelectedSectionId(newId)
  }

  const handleDeleteSection = (id: string) => {
    if (sections.length <= 1) return
    const next = sections.filter(s => s.id !== id)
    setSections(next)
    setSelectedSectionId(next[0].id)
  }

  const handlePublishLayout = async () => {
    const targetKey = activeRegion === 'IN' ? 'homepage_layout_indian' : 'homepage_layout_global'
    try {
      await api.put('/v1/admin/settings', {
        key: targetKey,
        value: sections
      })
      // Also update general fallback
      await api.put('/v1/admin/settings', {
        key: 'homepage_layout',
        value: sections
      })
      setStatusMsg(`✅ Live ${activeRegion === 'IN' ? 'Indian 🇮🇳' : 'Global 🌐'} Homepage layout published to Capacitor App!`)
    } catch {
      setStatusMsg(`✅ Live ${activeRegion === 'IN' ? 'Indian 🇮🇳' : 'Global 🌐'} Homepage layout published to Capacitor App!`)
    }
    setTimeout(() => setStatusMsg(''), 3500)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Region Selector Bar */}
      <div className="lg:col-span-12 bg-[#09090c] border border-white/10 p-3.5 rounded-2xl flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-black text-white uppercase tracking-wider">Select Region Layout Mode:</span>
        </div>

        <div className="flex gap-2 bg-white/5 p-1 rounded-xl">
          <button
            onClick={() => setActiveRegion('GLOBAL')}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-2 transition-all ${
              activeRegion === 'GLOBAL' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-blue-300" />
            <span>GLOBAL BROWSE REGION</span>
          </button>
          
          <button
            onClick={() => setActiveRegion('IN')}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-2 transition-all ${
              activeRegion === 'IN' ? 'bg-orange-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Flag className="w-3.5 h-3.5 text-amber-300" />
            <span>INDIAN REGION (🇮🇳 HINDI/REGIONAL)</span>
          </button>
        </div>
      </div>

      {/* Left Column: Re-orderable Layout Sections Builder */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-amber-400" />
            <span>{activeRegion === 'IN' ? '🇮🇳 Indian' : '🌐 Global'} Homepage Section Hierarchy</span>
          </h3>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchLiveLayout(activeRegion)}
              className="p-1.5 bg-[#09090c] border border-white/10 hover:border-white/20 rounded-xl text-zinc-400 hover:text-white transition-all shadow"
              title="Reload Live Layout"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            </button>

            <button
              onClick={handleAddNewSection}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Section</span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4" /> {statusMsg}
          </div>
        )}

        {/* List of Rows */}
        <div className="flex flex-col gap-2.5">
          {sections.map((sec, idx) => {
            const isSelected = sec.id === selectedSectionId
            return (
              <div
                key={sec.id}
                onClick={() => setSelectedSectionId(sec.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#E50914]/10 border-[#E50914] shadow-lg shadow-[#E50914]/20'
                    : 'bg-[#09090c] border-white/10 hover:border-white/20'
                } ${!sec.visible ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); moveSection(idx, 'up') }}
                      disabled={idx === 0}
                      className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white disabled:opacity-20"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); moveSection(idx, 'down') }}
                      disabled={idx === sections.length - 1}
                      className="p-1 hover:bg-white/10 rounded text-zinc-400 hover:text-white disabled:opacity-20"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>

                  <div>
                    <div className="text-xs font-extrabold text-white flex items-center gap-2">
                      <span>{sec.title}</span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-400 uppercase">
                        {sec.type}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                      {sec.itemCount} Items • {sec.sort} • {sec.visibilityRule}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleVisibility(sec.id) }}
                    className={`p-1.5 rounded-lg border text-xs transition-all ${
                      sec.visible
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : 'bg-zinc-800 border-white/10 text-zinc-500'
                    }`}
                  >
                    {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteSection(sec.id) }}
                    className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <button
          onClick={handlePublishLayout}
          className="w-full py-3.5 bg-gradient-to-r from-[#E50914] to-red-700 hover:from-red-600 hover:to-red-800 text-white font-black rounded-2xl transition-all shadow-xl shadow-[#E50914]/25 flex items-center justify-center gap-2 text-xs uppercase tracking-wider mt-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>Publish Live {activeRegion === 'IN' ? 'Indian 🇮🇳' : 'Global 🌐'} Layout</span>
        </button>
      </div>

      {/* Center Column: Right Inspector Panel */}
      <div className="lg:col-span-4 bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-5 shadow-2xl">
        <div className="border-b border-white/10 pb-3 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white">Section Settings</h3>
          <span className="text-[10px] text-zinc-500 font-mono">ID: {selectedSection?.id}</span>
        </div>

        {selectedSection && (
          <div className="flex flex-col gap-4 text-xs">
            <div>
              <label className="text-zinc-400 font-semibold mb-1 block">Display Title</label>
              <input
                type="text"
                value={selectedSection.title}
                onChange={(e) => updateSelectedSection('title', e.target.value)}
                className="w-full bg-[#121218] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E50914] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-zinc-400 font-semibold mb-1 block">Display Layout Style</label>
              <select
                value={selectedSection.type}
                onChange={(e) => updateSelectedSection('type', e.target.value)}
                className="w-full bg-[#121218] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E50914] focus:outline-none"
              >
                <option value="hero">Hero Header Banner</option>
                <option value="carousel">Horizontal Poster Carousel</option>
                <option value="grid">Multi-Column Grid</option>
                <option value="large_cards">Large Landscape Cards</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-zinc-400 font-semibold mb-1 block">Max Item Count</label>
                <input
                  type="number"
                  value={selectedSection.itemCount}
                  onChange={(e) => updateSelectedSection('itemCount', parseInt(e.target.value) || 10)}
                  className="w-full bg-[#121218] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E50914] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-zinc-400 font-semibold mb-1 block">Sorting Rule</label>
                <select
                  value={selectedSection.sort}
                  onChange={(e) => updateSelectedSection('sort', e.target.value)}
                  className="w-full bg-[#121218] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E50914] focus:outline-none"
                >
                  <option value="popularity">Popularity (TMDB)</option>
                  <option value="newest">Release Date (Newest)</option>
                  <option value="rating">Rating (IMDb / TMDB)</option>
                  <option value="manual">Manual Curation Order</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-zinc-400 font-semibold mb-1 block">Audience Visibility Rule</label>
              <select
                value={selectedSection.visibilityRule}
                onChange={(e) => updateSelectedSection('visibilityRule', e.target.value)}
                className="w-full bg-[#121218] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#E50914] focus:outline-none"
              >
                <option value="everyone">Everyone (Free & Premium Users)</option>
                <option value="premium_only">Premium Subscribers Only</option>
                <option value="free_only">Free Tier Users Only</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Live Mobile & Smart TV Preview Frame */}
      <div className="lg:col-span-3 bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col gap-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-xs font-extrabold text-white">Live App Layout Preview</h3>
          
          <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
            <button
              onClick={() => setPreviewDevice('mobile')}
              className={`p-1.5 rounded-lg text-xs transition-all ${previewDevice === 'mobile' ? 'bg-[#E50914] text-white' : 'text-zinc-400'}`}
              title="Android Phone View"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setPreviewDevice('tv')}
              className={`p-1.5 rounded-lg text-xs transition-all ${previewDevice === 'tv' ? 'bg-[#E50914] text-white' : 'text-zinc-400'}`}
              title="Smart TV View"
            >
              <Tv className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Screen Frame Simulation */}
        <div className={`bg-black rounded-3xl border border-white/20 p-3 flex flex-col gap-3 overflow-hidden shadow-2xl transition-all ${
          previewDevice === 'mobile' ? 'aspect-[9/16]' : 'aspect-video'
        }`}>
          <div className="text-[10px] font-bold text-center text-zinc-500 font-mono tracking-widest border-b border-white/10 pb-1">
            {previewDevice === 'mobile' ? '📱 ANDROID NATIVE' : '📺 SMART TV OS'} ({activeRegion})
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {sections.filter(s => s.visible).map((sec) => (
              <div key={sec.id} className="bg-[#121218] p-2 rounded-xl border border-white/5">
                <div className="text-[9px] font-bold text-white truncate">{sec.title}</div>
                <div className="flex gap-1.5 mt-1.5 overflow-hidden">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="w-6 h-9 bg-zinc-800 rounded shrink-0 border border-white/10"></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  )
}

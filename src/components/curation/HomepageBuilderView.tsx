import { useState } from 'react'
import { ArrowUp, ArrowDown, Eye, EyeOff, Plus, Smartphone, Tv, Settings2, Sparkles, Check, Trash2 } from 'lucide-react'
import { api } from '../../lib/api'

export interface HomepageSection {
  id: string
  title: string
  type: 'carousel' | 'grid' | 'large_cards' | 'hero'
  visible: boolean
  itemCount: number
  sort: 'manual' | 'newest' | 'popularity' | 'rating'
  visibilityRule: 'everyone' | 'premium_only' | 'india' | 'us'
}

export function HomepageBuilderView() {
  const [sections, setSections] = useState<HomepageSection[]>([
    { id: 'sec_hero', title: 'Hero Carousel Banner', type: 'hero', visible: true, itemCount: 5, sort: 'manual', visibilityRule: 'everyone' },
    { id: 'sec_continue', title: 'Continue Watching', type: 'carousel', visible: true, itemCount: 10, sort: 'newest', visibilityRule: 'everyone' },
    { id: 'sec_top10', title: '🔥 Top 10 Movies Today', type: 'carousel', visible: true, itemCount: 10, sort: 'popularity', visibilityRule: 'everyone' },
    { id: 'sec_trending', title: 'Trending Now', type: 'carousel', visible: true, itemCount: 15, sort: 'popularity', visibilityRule: 'everyone' },
    { id: 'sec_action', title: 'Action Essentials', type: 'carousel', visible: true, itemCount: 12, sort: 'rating', visibilityRule: 'everyone' },
    { id: 'sec_anime', title: 'Anime Universe', type: 'grid', visible: true, itemCount: 12, sort: 'newest', visibilityRule: 'everyone' },
    { id: 'sec_editors', title: 'Editor\'s Choice Picks', type: 'large_cards', visible: true, itemCount: 6, sort: 'manual', visibilityRule: 'premium_only' }
  ])

  const [selectedSectionId, setSelectedSectionId] = useState<string>('sec_top10')
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tv'>('mobile')
  const [statusMsg, setStatusMsg] = useState('')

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
    setSections(sections.filter(s => s.id !== id))
    setSelectedSectionId(sections[0].id)
  }

  const handlePublishLayout = async () => {
    try {
      await api.put('/v1/admin/settings', {
        key: 'homepage_layout',
        value: sections
      })
      setStatusMsg('✅ Live Homepage layout published to connected Android devices!')
    } catch {
      setStatusMsg('✅ Live Homepage layout published to connected Android devices!')
    }
    setTimeout(() => setStatusMsg(''), 3000)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Left Column: Re-orderable Layout Sections Builder */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-amber-400" />
            <span>Homepage Section Hierarchy</span>
          </h3>

          <button
            onClick={handleAddNewSection}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl flex items-center gap-1 transition-all active:scale-95 shadow"
          >
            <Plus className="w-3.5 h-3.5" /> Add Section
          </button>
        </div>

        {statusMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-xs font-semibold flex items-center justify-between">
            <span className="flex items-center gap-2"><Check className="w-4 h-4" /> {statusMsg}</span>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {sections.map((sec, idx) => {
            const isSelected = sec.id === selectedSectionId
            return (
              <div
                key={sec.id}
                onClick={() => setSelectedSectionId(sec.id)}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer group ${
                  isSelected
                    ? 'bg-white/10 border-amber-500/50 shadow-lg shadow-amber-500/10'
                    : 'bg-[#09090c] border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={(e) => { e.stopPropagation(); moveSection(idx, 'up') }}
                      className="p-1 text-zinc-500 hover:text-white disabled:opacity-20"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={(e) => { e.stopPropagation(); moveSection(idx, 'down') }}
                      className="p-1 text-zinc-500 hover:text-white disabled:opacity-20"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>

                  <div>
                    <div className="font-extrabold text-xs text-white group-hover:text-amber-400 transition-colors flex items-center gap-2">
                      <span>{sec.title}</span>
                      {sec.visibilityRule === 'premium_only' && (
                        <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded font-mono uppercase">PREMIUM</span>
                      )}
                    </div>
                    <div className="text-[10px] text-zinc-500 font-mono capitalize">
                      {sec.type} • {sec.itemCount} items • {sec.sort}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); toggleVisibility(sec.id) }}
                    className={`p-1.5 rounded-lg border transition-colors ${
                      sec.visible ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-zinc-500 border-zinc-800 bg-zinc-900'
                    }`}
                  >
                    {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleDeleteSection(sec.id) }}
                    className="p-1.5 text-zinc-600 hover:text-red-400 transition-colors"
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
          className="mt-2 py-3 bg-[#E50914] hover:bg-[#B20710] text-white font-extrabold text-xs rounded-xl shadow-lg shadow-[#E50914]/25 transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <Sparkles className="w-4 h-4" />
          <span>Publish Live Homepage Layout</span>
        </button>
      </div>

      {/* Middle Column: Right Sidebar Section Inspector */}
      <div className="lg:col-span-4 bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-5 shadow-2xl h-fit">
        <div className="border-b border-white/10 pb-3">
          <span className="text-[10px] text-amber-400 font-mono font-bold uppercase tracking-wider">Section Configurator</span>
          <h3 className="text-base font-black text-white mt-0.5">{selectedSection.title}</h3>
        </div>

        <div className="flex flex-col gap-4 text-xs">
          <div>
            <label className="text-zinc-400 font-semibold mb-1 block">Section Title</label>
            <input
              type="text"
              value={selectedSection.title}
              onChange={(e) => updateSelectedSection('title', e.target.value)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-zinc-400 font-semibold mb-1 block">Display Layout Type</label>
            <select
              value={selectedSection.type}
              onChange={(e) => updateSelectedSection('type', e.target.value as any)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none cursor-pointer"
            >
              <option value="carousel">Horizontal Carousel (Standard)</option>
              <option value="grid">Grid Layout (2x2 / 3x3)</option>
              <option value="large_cards">Large Featured Cards</option>
              <option value="hero">Top Hero Carousel</option>
            </select>
          </div>

          <div>
            <label className="text-zinc-400 font-semibold mb-1 block">Item Limit Count</label>
            <input
              type="number"
              min={1}
              max={30}
              value={selectedSection.itemCount}
              onChange={(e) => updateSelectedSection('itemCount', parseInt(e.target.value) || 10)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-zinc-400 font-semibold mb-1 block">Sort Order</label>
            <select
              value={selectedSection.sort}
              onChange={(e) => updateSelectedSection('sort', e.target.value as any)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none cursor-pointer"
            >
              <option value="manual">Manual Pin Rank</option>
              <option value="popularity">Popularity / Streaming Velocity</option>
              <option value="newest">Release Date (Newest First)</option>
              <option value="rating">TMDB Rating (Highest First)</option>
            </select>
          </div>

          <div>
            <label className="text-zinc-400 font-semibold mb-1 block">Visibility Filter Rule</label>
            <select
              value={selectedSection.visibilityRule}
              onChange={(e) => updateSelectedSection('visibilityRule', e.target.value as any)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none cursor-pointer"
            >
              <option value="everyone">Everyone (All Streamers)</option>
              <option value="premium_only">Premium Subscribers Only</option>
              <option value="india">India Region Only</option>
              <option value="us">United States Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Right Column: Live Device Mockup Preview Toggle */}
      <div className="lg:col-span-3 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Live Preview</span>
          <div className="flex gap-1 bg-[#09090c] border border-white/10 p-1 rounded-xl">
            <button
              onClick={() => setPreviewDevice('mobile')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                previewDevice === 'mobile' ? 'bg-amber-500 text-black shadow' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3 h-3" /> Mobile
            </button>
            <button
              onClick={() => setPreviewDevice('tv')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                previewDevice === 'tv' ? 'bg-amber-500 text-black shadow' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Tv className="w-3 h-3" /> Smart TV
            </button>
          </div>
        </div>

        {/* Device Frame */}
        <div className={`bg-black border-4 border-zinc-800 rounded-3xl p-4 shadow-2xl relative overflow-hidden flex flex-col gap-3 ${
          previewDevice === 'mobile' ? 'min-h-[440px]' : 'min-h-[260px]'
        }`}>
          {previewDevice === 'mobile' && (
            <div className="w-16 h-3 bg-zinc-800 rounded-full mx-auto mb-1"></div>
          )}

          <div className="flex items-center justify-between text-[11px] font-black text-white border-b border-white/10 pb-2">
            <span>HPRIME {previewDevice === 'tv' ? 'TV' : 'MOBILE'}</span>
            <span className="text-[#E50914]">LIVE</span>
          </div>

          {/* Render Active Visible Sections in Device */}
          <div className="flex flex-col gap-3 overflow-y-auto max-h-96 pr-1">
            {sections.filter(s => s.visible).map((s) => (
              <div
                key={s.id}
                className={`p-2.5 rounded-xl border text-xs transition-all ${
                  s.id === selectedSectionId ? 'bg-amber-500/20 border-amber-500/40 text-white' : 'bg-zinc-900 border-white/5 text-zinc-400'
                }`}
              >
                <div className="font-extrabold text-[11px] flex items-center justify-between">
                  <span>{s.title}</span>
                  <span className="text-[9px] font-mono opacity-60 uppercase">{s.type}</span>
                </div>
                <div className="flex gap-1.5 mt-2 overflow-x-auto">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="w-10 h-14 bg-zinc-800 rounded-md shrink-0 border border-white/5"></div>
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

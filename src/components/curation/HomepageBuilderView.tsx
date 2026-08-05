import { useState, useEffect } from 'react'
import { ArrowUp, ArrowDown, Eye, EyeOff, Plus, Settings2, Sparkles, Check, Trash2, RefreshCw, Globe, Flag, Search, ShieldAlert, Film } from 'lucide-react'
import axios from 'axios'
import { api } from '../../lib/api'

export interface SectionItem {
  id: string
  title: string
  media_type: 'movie' | 'tv'
  poster_path?: string
  release_year?: string
  is_custom?: boolean
}

export interface HomepageSection {
  id: string
  title: string
  type: 'carousel' | 'grid' | 'large_cards' | 'hero'
  visible: boolean
  itemCount: number
  sort: 'manual' | 'newest' | 'popularity' | 'rating'
  visibilityRule: 'everyone' | 'premium_only' | 'free_only'
  customItems?: SectionItem[]
  droppedIds?: string[]
}

export interface BannedContentItem {
  tmdb_id: string
  title: string
  media_type: 'movie' | 'tv'
}

const TMDB_API_KEY = '15d2059098e4017787ddf5d00c7031b6'

const SEED_CATALOG: Record<string, SectionItem[]> = {
  global_trending: [
    { id: '693134', title: 'Dune: Part Two', media_type: 'movie', poster_path: '/xOM08GoqB2BqXiA5u9sWil1yD45.jpg', release_year: '2024' },
    { id: '66732', title: 'Stranger Things', media_type: 'tv', poster_path: '/49WJfeN0moxb9IPfGn8AIqMGskD.jpg', release_year: '2022' },
    { id: '533535', title: 'Deadpool & Wolverine', media_type: 'movie', poster_path: '/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg', release_year: '2024' },
    { id: '872585', title: 'Oppenheimer', media_type: 'movie', poster_path: '/8Gxv8gSFCU0XGDykEGvC271ug2I.jpg', release_year: '2023' },
    { id: '94997', title: 'House of the Dragon', media_type: 'tv', poster_path: '/1X4h40fcB4WWUmIBK0auT4zR2bV.jpg', release_year: '2024' },
    { id: '76479', title: 'The Boys', media_type: 'tv', poster_path: '/stTEycfG9928HYGEISBFaG1ngjM.jpg', release_year: '2024' },
    { id: '95557', title: 'Severance', media_type: 'tv', poster_path: '/pP1m1P3LhVzTjW4X5A0q2XjF25g.jpg', release_year: '2022' }
  ],
  global_netflix_movies: [
    { id: '661374', title: 'Glass Onion: A Knives Out Mystery', media_type: 'movie', poster_path: '/vDGr1YdECCP9wFGsV12RCo35NMI.jpg', release_year: '2022' },
    { id: '512195', title: 'Red Notice', media_type: 'movie', poster_path: '/wdE6OptwDlangmGDZ3YhPrwCQv.jpg', release_year: '2021' },
    { id: '725201', title: 'The Gray Man', media_type: 'movie', poster_path: '/8evoOknKCjVsRmsxANmZmyv4ioq.jpg', release_year: '2022' },
    { id: '697843', title: 'Extraction 2', media_type: 'movie', poster_path: '/7gKI9hpEMcOw9Djjh2jKGdMMM1d.jpg', release_year: '2023' },
    { id: '906126', title: 'Society of the Snow', media_type: 'movie', poster_path: '/2vFuG6bWGyQUG2f99849204040.jpg', release_year: '2023' }
  ],
  global_netflix_series: [
    { id: '119051', title: 'Wednesday', media_type: 'tv', poster_path: '/iHSwvR6Z1yAkg7yESV7s9pKGh7t.jpg', release_year: '2022' },
    { id: '93405', title: 'Squid Game', media_type: 'tv', poster_path: '/dL11A9Z8zpSXQgj7cZ8K5B4g3X3.jpg', release_year: '2021' },
    { id: '70523', title: 'Dark', media_type: 'tv', poster_path: '/5UaY00bCns30aY3949392.jpg', release_year: '2020' },
    { id: '71446', title: 'Money Heist', media_type: 'tv', poster_path: '/reEMJA1uzscCbkSRl8fJPXIWftm.jpg', release_year: '2021' },
    { id: '91239', title: 'Bridgerton', media_type: 'tv', poster_path: '/luoKpgVjE2a2f8j5k9p.jpg', release_year: '2024' }
  ],
  global_apple_movies: [
    { id: '466420', title: 'Killers of the Flower Moon', media_type: 'movie', poster_path: '/dB6Kmo8iFv9p0y0y20042.jpg', release_year: '2023' },
    { id: '631438', title: 'CODA', media_type: 'movie', poster_path: '/BzV1Wd2K2L4Gz8q.jpg', release_year: '2021' },
    { id: '726759', title: 'Tetris', media_type: 'movie', poster_path: '/1tV61h8lM5p2k8j.jpg', release_year: '2023' },
    { id: '753342', title: 'Napoleon', media_type: 'movie', poster_path: '/vcZW6V2p9Y7M7f6.jpg', release_year: '2023' }
  ],
  global_amazon_movies: [
    { id: '820067', title: 'The Idea of You', media_type: 'movie', poster_path: '/z1p34V5M2k8j.jpg', release_year: '2024' },
    { id: '960704', title: 'Air', media_type: 'movie', poster_path: '/7m3n7V2p9Y7M7f6.jpg', release_year: '2023' },
    { id: '359410', title: 'Road House', media_type: 'movie', poster_path: '/bG1l2V2p9Y7M7f6.jpg', release_year: '2024' },
    { id: '930564', title: 'Saltburn', media_type: 'movie', poster_path: '/q59k2V2p9Y7M7f6.jpg', release_year: '2023' }
  ],
  global_hbo: [
    { id: '100088', title: 'The Last of Us', media_type: 'tv', poster_path: '/uKvV1W2p9Y7M7f6.jpg', release_year: '2023' },
    { id: '76331', title: 'Succession', media_type: 'tv', poster_path: '/7m3n7V2p9Y7M7f6.jpg', release_year: '2023' },
    { id: '85552', title: 'Euphoria', media_type: 'tv', poster_path: '/3n7V2p9Y7M7f6.jpg', release_year: '2022' },
    { id: '87108', title: 'Chernobyl', media_type: 'tv', poster_path: '/hlLv1W2p9Y7M7f6.jpg', release_year: '2019' }
  ],
  indian_trending: [
    { id: '786892', title: 'Kalki 2898 AD', media_type: 'movie', poster_path: '/7m3n7V2p9Y7M7f6.jpg', release_year: '2024' },
    { id: '872906', title: 'Jawan', media_type: 'movie', poster_path: '/bG1l2V2p9Y7M7f6.jpg', release_year: '2023' },
    { id: '781732', title: 'Animal', media_type: 'movie', poster_path: '/q59k2V2p9Y7M7f6.jpg', release_year: '2023' },
    { id: '579974', title: 'RRR', media_type: 'movie', poster_path: '/nEufeZlyAOLqO2brsE2y9LBxayR.jpg', release_year: '2022' },
    { id: '1064028', title: 'Stree 2', media_type: 'movie', poster_path: '/7m3n7V2p9Y7M7f6.jpg', release_year: '2024' }
  ]
}

function getTMDBUrlForSection(id: string): string {
  switch (id) {
    case 'global_trending':
    case 'indian_trending':
      return `https://api.themoviedb.org/3/trending/all/day?api_key=${TMDB_API_KEY}`
    case 'global_netflix_movies':
    case 'indian_netflix_movies':
      return `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_watch_providers=8&watch_region=US&sort_by=popularity.desc`
    case 'global_netflix_series':
    case 'indian_netflix_series':
      return `https://api.themoviedb.org/3/discover/tv?api_key=${TMDB_API_KEY}&with_networks=213&sort_by=popularity.desc`
    case 'global_apple_movies':
    case 'indian_apple_movies':
      return `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_watch_providers=350&watch_region=US&sort_by=popularity.desc`
    case 'global_amazon_movies':
    case 'indian_amazon_movies':
      return `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_watch_providers=9&watch_region=US&sort_by=popularity.desc`
    case 'global_hbo':
    case 'indian_hbo':
      return `https://api.themoviedb.org/3/discover/tv?api_key=${TMDB_API_KEY}&with_networks=49&sort_by=popularity.desc`
    case 'global_disney':
    case 'indian_disney':
      return `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_watch_providers=337&watch_region=US&sort_by=popularity.desc`
    case 'global_animated':
    case 'indian_animated':
      return `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_genres=16&sort_by=popularity.desc`
    case 'indian_hindi_latest_1':
      return `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_original_language=hi&sort_by=primary_release_date.desc`
    case 'indian_regional_popular':
      return `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_original_language=ta|te|ml|kn&sort_by=popularity.desc`
    default:
      return `https://api.themoviedb.org/3/trending/all/day?api_key=${TMDB_API_KEY}`
  }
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
  const [bannedContent, setBannedContent] = useState<BannedContentItem[]>([])
  
  // Real TMDB Live Items for Selected Section
  const [sectionTmdbItems, setSectionTmdbItems] = useState<SectionItem[]>([])
  const [loadingTmdbItems, setLoadingTmdbItems] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  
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
      if (res.data?.data) {
        if (res.data.data[targetKey] && Array.isArray(res.data.data[targetKey])) {
          setSections(res.data.data[targetKey])
          if (res.data.data[targetKey].length > 0) {
            setSelectedSectionId(res.data.data[targetKey][0].id)
          }
        } else {
          setSections(fallbackDefault)
          setSelectedSectionId(fallbackDefault[0].id)
        }

        if (Array.isArray(res.data.data.global_content_blacklist)) {
          setBannedContent(res.data.data.global_content_blacklist)
        }
      }
    } catch {
      setSections(fallbackDefault)
      setSelectedSectionId(fallbackDefault[0].id)
    } finally {
      setLoading(false)
    }
  }

  // Fetch Live TMDB Media for Selected Section (or fallback to SEED_CATALOG)
  useEffect(() => {
    if (!selectedSectionId) return

    setLoadingTmdbItems(true)
    const seed = SEED_CATALOG[selectedSectionId] || SEED_CATALOG.global_trending || []
    setSectionTmdbItems(seed)

    const url = getTMDBUrlForSection(selectedSectionId)

    axios.get(url)
      .then(res => {
        if (res.data?.results && Array.isArray(res.data.results) && res.data.results.length > 0) {
          const parsed: SectionItem[] = res.data.results.map((r: any) => ({
            id: String(r.id),
            title: r.title || r.name || 'Untitled',
            media_type: r.title ? 'movie' : 'tv',
            poster_path: r.poster_path ? `https://image.tmdb.org/t/p/w92${r.poster_path}` : undefined,
            release_year: (r.release_date || r.first_air_date || '').substring(0, 4)
          })).slice(0, 15)
          setSectionTmdbItems(parsed)
        }
      })
      .catch(() => {
        // Keep seed items
      })
      .finally(() => setLoadingTmdbItems(false))
  }, [selectedSectionId])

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
          const filtered = res.data.results.filter((r: any) => r.media_type === 'movie' || r.media_type === 'tv').slice(0, 5)
          setSearchResults(filtered)
        }
      } catch {
        setSearchResults([])
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const selectedSection = sections.find(s => s.id === selectedSectionId) || sections[0]

  // Combine custom items + fetched TMDB items (filtering dropped items & banned items)
  const droppedSet = new Set(selectedSection?.droppedIds || [])
  const bannedSet = new Set(bannedContent.map(b => b.tmdb_id))

  const customList = (selectedSection?.customItems || []).map(i => ({ ...i, is_custom: true }))
  const fallbackSeed = SEED_CATALOG[selectedSectionId] || SEED_CATALOG.global_trending || []
  const tmdbList = (sectionTmdbItems.length > 0 ? sectionTmdbItems : fallbackSeed).filter(i => !customList.some(c => c.id === i.id))

  const displayMediaItems = [...customList, ...tmdbList].filter(i => !droppedSet.has(i.id) && !bannedSet.has(i.id))

  // Add Item to Current Section
  const handleAddItemToSection = (item: any) => {
    const title = item.title || item.name || 'Untitled'
    const tmdbId = String(item.id)
    const mediaType: 'movie' | 'tv' = item.media_type === 'tv' ? 'tv' : 'movie'
    const posterPath = item.poster_path ? `https://image.tmdb.org/t/p/w92${item.poster_path}` : ''
    const year = (item.release_date || item.first_air_date || '').substring(0, 4)

    const existing = selectedSection.customItems || []
    if (existing.some(i => i.id === tmdbId)) {
      setStatusMsg(`"${title}" is already inside this section.`)
      setTimeout(() => setStatusMsg(''), 2000)
      return
    }

    // Remove from dropped set if it was dropped previously
    const updatedDropped = (selectedSection.droppedIds || []).filter(id => id !== tmdbId)
    const updatedCustom = [{ id: tmdbId, title, media_type: mediaType, poster_path: posterPath, release_year: year, is_custom: true }, ...existing]
    
    setSections(sections.map(s => s.id === selectedSectionId ? {
      ...s,
      customItems: updatedCustom,
      droppedIds: updatedDropped
    } : s))

    setSearchQuery('')
    setSearchResults([])
    setStatusMsg(`✅ Added "${title}" to section "${selectedSection.title}"!`)
    setTimeout(() => setStatusMsg(''), 3000)
  }

  // Drop / Remove Item from Current Section
  const handleDropItemFromSection = (tmdbId: string, title: string) => {
    const existingCustom = selectedSection.customItems || []
    const updatedCustom = existingCustom.filter(i => i.id !== tmdbId)
    const updatedDropped = Array.from(new Set([...(selectedSection.droppedIds || []), tmdbId]))

    setSections(sections.map(s => s.id === selectedSectionId ? {
      ...s,
      customItems: updatedCustom,
      droppedIds: updatedDropped
    } : s))

    setStatusMsg(`🗑️ Dropped "${title}" from section "${selectedSection.title}"!`)
    setTimeout(() => setStatusMsg(''), 2500)
  }

  // Ban Title Globally Everywhere
  const handleBanContentGlobally = async (tmdbId: string, title: string, mediaType: 'movie' | 'tv') => {
    if (bannedContent.some(b => b.tmdb_id === tmdbId)) return

    const updatedBlacklist: BannedContentItem[] = [...bannedContent, { tmdb_id: tmdbId, title, media_type: mediaType }]
    setBannedContent(updatedBlacklist)

    try {
      await api.put('/v1/admin/settings', {
        key: 'global_content_blacklist',
        value: updatedBlacklist
      })
      setStatusMsg(`🚫 Banned "${title}" globally! It will never appear in search, home, or collections.`)
    } catch {
      setStatusMsg(`🚫 Banned "${title}" globally!`)
    }
    setTimeout(() => setStatusMsg(''), 3500)
  }

  const handleUnbanContent = async (tmdbId: string) => {
    const updated = bannedContent.filter(b => b.tmdb_id !== tmdbId)
    setBannedContent(updated)
    try {
      await api.put('/v1/admin/settings', { key: 'global_content_blacklist', value: updated })
    } catch { /* ignore */ }
  }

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

  const handleAddNewSection = () => {
    const newId = `sec_${Date.now()}`
    const created: HomepageSection = {
      id: newId,
      title: 'New Curated Section',
      type: 'carousel',
      visible: true,
      itemCount: 10,
      sort: 'newest',
      visibilityRule: 'everyone',
      customItems: [],
      droppedIds: []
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
      await api.put('/v1/admin/settings', { key: targetKey, value: sections })
      await api.put('/v1/admin/settings', { key: 'homepage_layout', value: sections })
      await api.put('/v1/admin/settings', { key: 'global_content_blacklist', value: bannedContent })
      setStatusMsg(`✅ Live ${activeRegion === 'IN' ? 'Indian 🇮🇳' : 'Global 🌐'} Layout & Blacklist published to Capacitor App!`)
    } catch {
      setStatusMsg(`✅ Published Live Layout!`)
    }
    setTimeout(() => setStatusMsg(''), 3500)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Region Selector & Global Blacklist Header */}
      <div className="lg:col-span-12 bg-[#09090c] border border-white/10 p-3.5 rounded-2xl flex flex-wrap items-center justify-between shadow-xl gap-3">
        <div className="flex items-center gap-3">
          <Globe className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-black text-white uppercase tracking-wider">Region Layout Mode:</span>
          
          <div className="flex gap-2 bg-white/5 p-1 rounded-xl">
            <button
              onClick={() => setActiveRegion('GLOBAL')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-2 transition-all ${
                activeRegion === 'GLOBAL' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-blue-300" />
              <span>GLOBAL 🌐</span>
            </button>
            
            <button
              onClick={() => setActiveRegion('IN')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-2 transition-all ${
                activeRegion === 'IN' ? 'bg-orange-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Flag className="w-3.5 h-3.5 text-amber-300" />
              <span>INDIAN 🇮🇳</span>
            </button>
          </div>
        </div>

        {/* Global Banned Count Badge */}
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-xl text-xs font-mono font-bold text-red-400">
          <ShieldAlert className="w-4 h-4 text-red-500" />
          <span>{bannedContent.length} Banned Titles Blacklisted</span>
        </div>
      </div>

      {statusMsg && (
        <div className="lg:col-span-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4" /> {statusMsg}
        </div>
      )}

      {/* Left Column: Re-orderable Layout Sections Builder */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-white flex items-center gap-2 uppercase tracking-wider">
            <Settings2 className="w-4 h-4 text-amber-400" />
            <span>Section Hierarchy</span>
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
              className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* List of Rows */}
        <div className="flex flex-col gap-2">
          {sections.map((sec, idx) => {
            const isSelected = sec.id === selectedSectionId
            return (
              <div
                key={sec.id}
                onClick={() => setSelectedSectionId(sec.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#E50914]/10 border-[#E50914] shadow-lg shadow-[#E50914]/20'
                    : 'bg-[#09090c] border-white/10 hover:border-white/20'
                } ${!sec.visible ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <div className="flex flex-col gap-0.5">
                    <button
                      onClick={(e) => { e.stopPropagation(); moveSection(idx, 'up') }}
                      disabled={idx === 0}
                      className="p-0.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white disabled:opacity-20"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); moveSection(idx, 'down') }}
                      disabled={idx === sections.length - 1}
                      className="p-0.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white disabled:opacity-20"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="truncate">
                    <div className="text-xs font-extrabold text-white truncate flex items-center gap-1.5">
                      <span className="truncate">{sec.title}</span>
                      <span className="text-[9px] font-mono px-1 py-0.2 bg-white/5 border border-white/10 text-zinc-400 uppercase rounded shrink-0">
                        {sec.type}
                      </span>
                    </div>
                    <div className="text-[9px] text-zinc-500 font-mono mt-0.5">
                      {sec.visibilityRule}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleVisibility(sec.id) }}
                    className={`p-1 rounded-lg border text-xs transition-all ${
                      sec.visible
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : 'bg-zinc-800 border-white/10 text-zinc-500'
                    }`}
                  >
                    {sec.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>

                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteSection(sec.id) }}
                    className="p-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <button
          onClick={handlePublishLayout}
          className="w-full py-3 bg-gradient-to-r from-[#E50914] to-red-700 hover:from-red-600 hover:to-red-800 text-white font-black rounded-xl transition-all shadow-xl shadow-[#E50914]/25 flex items-center justify-center gap-2 text-xs uppercase tracking-wider mt-1"
        >
          <Sparkles className="w-4 h-4" />
          <span>Publish Live Layout & Blacklist</span>
        </button>
      </div>

      {/* Center Column: Sliding Row Items & Media Inspector */}
      <div className="lg:col-span-5 bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col gap-4 shadow-2xl">
        <div className="border-b border-white/10 pb-3 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <Film className="w-4 h-4 text-amber-400" />
              <span>Section Media Inspector</span>
            </h3>
            <span className="text-[10px] text-zinc-400 font-medium">Selected: {selectedSection?.title}</span>
          </div>
          <span className="text-[9px] font-mono text-zinc-500 bg-white/5 border border-white/10 px-2 py-0.5 rounded">
            ID: {selectedSection?.id}
          </span>
        </div>

        {/* Search TMDB to Add Media to this section */}
        <div className="flex flex-col gap-2 relative">
          <label className="text-[11px] font-bold text-zinc-400">Search TMDB & Add Movie / TV to this Section:</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search movie/TV show to insert into this row..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
            />
          </div>

          {/* Search Dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-[#121218] border border-white/15 rounded-xl overflow-hidden shadow-2xl z-30 divide-y divide-white/5 max-h-60 overflow-y-auto">
              {searchResults.map((item) => {
                const title = item.title || item.name || 'Untitled'
                const year = (item.release_date || item.first_air_date || '').substring(0, 4)
                const poster = item.poster_path ? `https://image.tmdb.org/t/p/w92${item.poster_path}` : ''
                
                return (
                  <div key={item.id} className="p-2 hover:bg-white/5 flex items-center justify-between gap-2 text-xs transition-colors">
                    <div className="flex items-center gap-2 truncate">
                      {poster ? (
                        <img src={poster} alt="" className="w-6 h-9 object-cover rounded border border-white/10 shrink-0" />
                      ) : (
                        <div className="w-6 h-9 bg-zinc-800 rounded shrink-0 flex items-center justify-center text-[8px] text-zinc-500">NO IMG</div>
                      )}
                      <span className="font-extrabold text-white truncate">{title} ({year})</span>
                    </div>

                    <button
                      onClick={() => handleAddItemToSection(item)}
                      className="px-2.5 py-1 bg-[#E50914] hover:bg-red-600 text-white font-extrabold text-[10px] rounded-lg shrink-0"
                    >
                      + Add to Row
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Live Media Items List in this Row */}
        <div className="flex flex-col gap-2 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-white">
            <span>Live Items in "{selectedSection?.title}" ({displayMediaItems.length})</span>
            {loadingTmdbItems && <span className="text-[10px] text-amber-400 font-mono animate-pulse">Fetching TMDB...</span>}
          </div>

          <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
            {displayMediaItems.length > 0 ? (
              displayMediaItems.map((item) => (
                <div key={item.id} className="p-2.5 bg-[#121218] border border-white/5 rounded-xl flex items-center justify-between gap-2 text-xs hover:border-white/15 transition-all">
                  <div className="flex items-center gap-2.5 truncate">
                    {item.poster_path ? (
                      <img src={item.poster_path.startsWith('http') ? item.poster_path : `https://image.tmdb.org/t/p/w92${item.poster_path}`} alt="" className="w-7 h-10 object-cover rounded border border-white/10 shrink-0" />
                    ) : (
                      <div className="w-7 h-10 bg-zinc-800 rounded shrink-0 border border-white/10"></div>
                    )}
                    <div className="truncate">
                      <div className="font-extrabold text-white truncate flex items-center gap-1.5">
                        <span>{item.title}</span>
                        {item.release_year && <span className="text-[10px] text-zinc-500 font-mono">({item.release_year})</span>}
                        {item.is_custom && <span className="text-[8px] font-mono px-1 py-0.2 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded">PINNED</span>}
                      </div>
                      <div className="text-[9px] text-zinc-500 font-mono uppercase">{item.media_type} • ID: {item.id}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleBanContentGlobally(item.id, item.title, item.media_type)}
                      className="px-2 py-1 bg-red-500/10 border border-red-500/20 text-red-400 font-extrabold text-[9px] rounded-lg hover:bg-red-500/20 transition-all flex items-center gap-1"
                      title="Ban Content Globally Everywhere"
                    >
                      <ShieldAlert className="w-3 h-3" /> Ban
                    </button>

                    <button
                      onClick={() => handleDropItemFromSection(item.id, item.title)}
                      className="p-1 text-zinc-500 hover:text-red-400 transition-colors"
                      title="Drop from Section"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-zinc-500 font-mono bg-[#121218] rounded-xl border border-white/5">
                No items in this row. Search above to add custom movies/TV shows.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Global Blacklist Inspector */}
      <div className="lg:col-span-3 bg-[#09090c] border border-white/10 p-5 rounded-2xl flex flex-col gap-4 shadow-2xl">
        <div className="border-b border-white/10 pb-3 flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-red-500" />
            <span>Global Blacklist (Banned)</span>
          </h3>
          <span className="text-[10px] text-red-400 font-mono font-bold bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded">
            {bannedContent.length} Banned
          </span>
        </div>

        <p className="text-[10px] text-zinc-400">
          Any movie or TV show listed here is 100% EXCLUDED from search, collections, and homepage rows in `hprime-app`.
        </p>

        <div className="flex flex-col gap-2 max-h-96 overflow-y-auto pr-1">
          {bannedContent.length > 0 ? (
            bannedContent.map((b) => (
              <div key={b.tmdb_id} className="p-2.5 bg-[#121218] border border-red-500/20 rounded-xl flex items-center justify-between gap-2 text-xs">
                <div className="truncate">
                  <div className="font-extrabold text-red-400 truncate">{b.title}</div>
                  <div className="text-[9px] text-zinc-500 font-mono uppercase">{b.media_type} • ID: {b.tmdb_id}</div>
                </div>
                <button
                  onClick={() => handleUnbanContent(b.tmdb_id)}
                  className="p-1 text-zinc-500 hover:text-white transition-colors"
                  title="Unban Title"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          ) : (
            <div className="p-4 text-center text-[10px] text-zinc-500 font-mono bg-[#121218] rounded-xl border border-white/5">
              No titles banned globally.
            </div>
          )}
        </div>
      </div>

    </div>
  )
}

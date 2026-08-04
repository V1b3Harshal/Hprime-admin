import { useState } from 'react'
import { Film, Settings2, Sparkles, Flame } from 'lucide-react'

import { HomepageBuilderView } from '../curation/HomepageBuilderView'
import { HeroBannerManagerView } from '../curation/HeroBannerManagerView'
import { CollectionsView } from '../curation/CollectionsView'
import { TrendingOverrideView } from '../curation/TrendingOverrideView'

export function ContentCurationTab() {
  const [subTab, setSubTab] = useState<'homepage_builder' | 'hero_banners' | 'collections' | 'trending_override'>('homepage_builder')

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Sub-Navigation Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Film className="w-5 h-5 text-[#E50914]" />
            <span>Content Curation Studio & Homepage Editor</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1 font-medium">
            Visual Netflix-style homepage builder, hero carousel manager, curated playlist collections, and trending overrides.
          </p>
        </div>

        {/* Sub-Tabs Pills */}
        <div className="flex gap-1.5 bg-[#09090c] border border-white/10 p-1.5 rounded-2xl">
          {[
            { id: 'homepage_builder', label: 'Homepage Builder', icon: Settings2 },
            { id: 'hero_banners', label: 'Hero Banners', icon: Sparkles },
            { id: 'collections', label: 'Collections', icon: Film },
            { id: 'trending_override', label: 'Trending Overrides', icon: Flame }
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = subTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                  isActive
                    ? 'bg-[#E50914] text-white shadow-md shadow-[#E50914]/30'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Sub-Tab View Container */}
      <div>
        {subTab === 'homepage_builder' && <HomepageBuilderView />}
        {subTab === 'hero_banners' && <HeroBannerManagerView />}
        {subTab === 'collections' && <CollectionsView />}
        {subTab === 'trending_override' && <TrendingOverrideView />}
      </div>
    </div>
  )
}

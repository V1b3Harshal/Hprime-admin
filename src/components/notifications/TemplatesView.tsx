import { Sparkles, Copy, Check } from 'lucide-react'
import { useState } from 'react'

export interface CampaignTemplate {
  id: string
  title: string
  body: string
  type: string
  category: string
  badge: string
}

export function TemplatesView({ onUseTemplate }: { onUseTemplate: (template: CampaignTemplate) => void }) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const templates: CampaignTemplate[] = [
    {
      id: 'tmpl_1',
      title: '🎬 New Movie Drop: [Movie Title]',
      body: 'Fresh blockbusters have landed! Stream [Movie Title] in 4K HDR now with zero buffering on HPRIME.',
      type: 'both',
      category: 'New Releases',
      badge: 'POPULAR'
    },
    {
      id: 'tmpl_2',
      title: '🍿 New Episode Alert: [Show Name] S[X] E[Y]',
      body: 'The newest episode is officially live! Tap to catch up before spoilers drop.',
      type: 'both',
      category: 'TV Series',
      badge: 'EPISODE'
    },
    {
      id: 'tmpl_3',
      title: '🔥 Trending #1 Movie This Week',
      body: 'Over 50,000 streamers watched this movie today. Don\'t miss out on the action!',
      type: 'both',
      category: 'Trending',
      badge: 'TRENDING'
    },
    {
      id: 'tmpl_4',
      title: '❤️ We Miss You! Continue Watching...',
      body: 'You left [Movie Title] halfway through. Jump back in right where you left off!',
      type: 'both',
      category: 'Retention',
      badge: 'RETENTION'
    },
    {
      id: 'tmpl_5',
      title: '💎 Upgrade to Premium for 4K Dolby Atmos',
      body: 'Unlock unlimited 4K streaming and zero ads. Upgrade your HPRIME experience today.',
      type: 'in_app',
      category: 'Monetization',
      badge: 'OFFER'
    },
    {
      id: 'tmpl_6',
      title: '🍿 Weekend Binge Collection Ready!',
      body: 'Handpicked movies and series curated for your weekend. Start streaming now.',
      type: 'both',
      category: 'Curation',
      badge: 'WEEKEND'
    }
  ]

  const handleUse = (t: CampaignTemplate) => {
    onUseTemplate(t)
    setCopiedId(t.id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Pre-Built Campaign Templates</span>
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          1-Click pre-fill presets for new release announcements, retention pushes, and weekend specials.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((t) => (
          <div key={t.id} className="bg-[#09090c] border border-white/10 rounded-2xl p-5 flex flex-col justify-between hover:border-white/20 transition-all group shadow-lg">
            <div className="flex flex-col gap-2 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full uppercase">
                  {t.badge}
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">{t.category}</span>
              </div>
              <h4 className="text-xs font-extrabold text-white group-hover:text-amber-400 transition-colors mt-1">
                {t.title}
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                {t.body}
              </p>
            </div>

            <button
              onClick={() => handleUse(t)}
              className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              {copiedId === t.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === t.id ? 'Template Applied!' : 'Use This Template'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

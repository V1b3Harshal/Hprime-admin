import { useState } from 'react'
import { Send, Sparkles, Calendar, History, TrendingUp } from 'lucide-react'

import { CreateNotificationView } from '../notifications/CreateNotificationView'
import { TemplatesView, type CampaignTemplate } from '../notifications/TemplatesView'
import { ScheduledView } from '../notifications/ScheduledView'
import { HistoryView } from '../notifications/HistoryView'
import { AnalyticsView } from '../notifications/AnalyticsView'

export function NotificationsTab() {
  const [subTab, setSubTab] = useState<'create' | 'templates' | 'scheduled' | 'history' | 'analytics'>('create')

  const handlePreFillTemplate = (_t: CampaignTemplate) => {
    setSubTab('create')
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Sub-Navigation Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Send className="w-5 h-5 text-amber-400" />
            <span>Notification & Campaign Command Center</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1 font-medium">
            Manage FCM pushes, live TMDB movie pickers, audience segment targeting, campaign presets, and delivery telemetry.
          </p>
        </div>

        {/* Sub-Tabs Pills */}
        <div className="flex gap-1.5 bg-[#09090c] border border-white/10 p-1.5 rounded-2xl">
          {[
            { id: 'create', label: 'Create Campaign', icon: Send },
            { id: 'templates', label: 'Templates', icon: Sparkles },
            { id: 'scheduled', label: 'Scheduled Queue', icon: Calendar },
            { id: 'history', label: 'History', icon: History },
            { id: 'analytics', label: 'Analytics', icon: TrendingUp }
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = subTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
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
        {subTab === 'create' && <CreateNotificationView onPreFill={handlePreFillTemplate} />}
        {subTab === 'templates' && <TemplatesView onUseTemplate={handlePreFillTemplate} />}
        {subTab === 'scheduled' && <ScheduledView />}
        {subTab === 'history' && <HistoryView />}
        {subTab === 'analytics' && <AnalyticsView />}
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import {
  Film,
  Users,
  Bell,
  Power,
  Activity,
  Lock,
  LogOut,
  RefreshCw
} from 'lucide-react'
import { api } from './lib/api'

import { ContentCurationTab } from './components/tabs/ContentCurationTab'
import { UserManagementTab } from './components/tabs/UserManagementTab'
import { NotificationsTab } from './components/tabs/NotificationsTab'
import { AppOperationsTab } from './components/tabs/AppOperationsTab'
import { AnalyticsHealthTab } from './components/tabs/AnalyticsHealthTab'

export function App() {
  const [token, setToken] = useState<string>(() => localStorage.getItem('hp_admin_token') || '')
  const [inputToken, setInputToken] = useState('')
  const [activeTab, setActiveTab] = useState<'content' | 'users' | 'notifications' | 'operations' | 'analytics'>('content')
  
  const [healthStatus, setHealthStatus] = useState<'online' | 'offline' | 'checking'>('checking')

  useEffect(() => {
    checkHealth()
  }, [])

  const checkHealth = async () => {
    setHealthStatus('checking')
    try {
      const res = await api.get('/health')
      if (res.data?.status === 'ok') {
        setHealthStatus('online')
      } else {
        setHealthStatus('offline')
      }
    } catch {
      setHealthStatus('offline')
    }
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    const key = inputToken.trim()
    if (!key) return
    localStorage.setItem('hp_admin_token', key)
    setToken(key)
    setInputToken('')
  }

  const handleLogout = () => {
    localStorage.removeItem('hp_admin_token')
    setToken('')
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-[#050507] text-white flex flex-col items-center justify-center p-4 selection:bg-[#E50914] selection:text-white">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#E50914]/10 rounded-full blur-[140px] pointer-events-none"></div>

        <div className="w-full max-w-sm bg-[#121217] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-2xl text-center relative z-10">
          <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#E50914]">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-white mb-1 tracking-tight">HPRIME Stream CMS</h1>
          <p className="text-xs text-zinc-400 mb-6 font-medium">Enter your Admin Secret Key to access the command dashboard.</p>
          <form onSubmit={handleLogin} className="flex flex-col gap-3">
            <input
              type="password"
              placeholder="Admin Bearer Token / Secret Key"
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              className="w-full bg-[#050507] border border-white/10 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-[#E50914] font-mono transition-colors"
            />
            <button
              type="submit"
              className="w-full h-11 bg-[#E50914] hover:bg-[#B20710] text-white font-extrabold text-xs rounded-2xl transition-all shadow-lg shadow-[#E50914]/20 active:scale-[0.98]"
            >
              Access Command Console
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col font-sans selection:bg-[#E50914] selection:text-white">
      {/* Top Navbar */}
      <header className="h-16 border-b border-white/10 bg-[#0b0b0e]/80 backdrop-blur-xl px-6 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#E50914] rounded-lg flex items-center justify-center font-black text-white text-xs shadow-lg shadow-[#E50914]/30">
            HP
          </div>
          <span className="font-extrabold text-sm tracking-tight text-white">
            HPRIME <span className="text-[#E50914]">CMS</span>
          </span>
        </div>

        {/* Backend Status Indicator */}
        <div className="flex items-center gap-4">
          <button
            onClick={checkHealth}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-full text-xs transition-colors"
          >
            <span className={`w-2 h-2 rounded-full ${healthStatus === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
            <span className="text-zinc-300 font-medium">Backend: {healthStatus}</span>
            <RefreshCw className="w-3 h-3 text-zinc-500" />
          </button>

          <button
            onClick={handleLogout}
            className="p-2 text-zinc-400 hover:text-white transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-6 flex flex-col gap-6">
        
        {/* Navigation Tabs Bar */}
        <div className="flex border-b border-white/10 gap-2 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'content', label: 'Content & Hero Curation', icon: Film },
            { id: 'users', label: 'Users & Device Sessions', icon: Users },
            { id: 'notifications', label: 'Push Notifications', icon: Bell },
            { id: 'operations', label: 'App Operations', icon: Power },
            { id: 'analytics', label: 'Analytics & Health', icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab View Container */}
        <div className="bg-[#121217] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          {activeTab === 'content' && <ContentCurationTab />}
          {activeTab === 'users' && <UserManagementTab />}
          {activeTab === 'notifications' && <NotificationsTab />}
          {activeTab === 'operations' && <AppOperationsTab />}
          {activeTab === 'analytics' && <AnalyticsHealthTab />}
        </div>
      </div>
    </div>
  )
}

export default App

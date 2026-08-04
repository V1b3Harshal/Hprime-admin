import { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  Film,
  Users,
  Bell,
  Activity,
  Power,
  CreditCard,
  Star,
  Settings,
  ShieldAlert,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ExternalLink
} from 'lucide-react'

import { api } from './lib/api'

import { DashboardView } from './components/views/DashboardView'
import { ContentCurationTab } from './components/tabs/ContentCurationTab'
import { UserManagementTab } from './components/tabs/UserManagementTab'
import { NotificationsTab } from './components/tabs/NotificationsTab'
import { PostHogAnalyticsView } from './components/views/PostHogAnalyticsView'
import { AppOperationsTab } from './components/tabs/AppOperationsTab'
import { BillingView } from './components/views/BillingView'
import { ReviewsView } from './components/views/ReviewsView'
import { SettingsView } from './components/views/SettingsView'
import { AnalyticsHealthTab } from './components/tabs/AnalyticsHealthTab'

export function App() {
  const [token, setToken] = useState<string>(() => localStorage.getItem('hp_admin_token') || '')
  const [inputToken, setInputToken] = useState('')
  const [activeModule, setActiveModule] = useState<
    'dashboard' | 'content' | 'users' | 'notifications' | 'analytics' | 'operations' | 'billing' | 'reviews' | 'settings' | 'audit'
  >('dashboard')
  
  const [healthStatus, setHealthStatus] = useState<'online' | 'offline' | 'checking'>('checking')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    checkHealth()

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        const el = document.getElementById('global-admin-search')
        if (el) el.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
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
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#E50914]/10 rounded-full blur-[140px] pointer-events-none"></div>

        <div className="w-full max-w-sm bg-[#121217] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-2xl text-center relative z-10">
          <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-[#E50914]">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-white mb-1 tracking-tight">HPRIME SaaS Platform</h1>
          <p className="text-xs text-zinc-400 mb-6 font-medium">Enter your Admin Secret Key to access the command console.</p>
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

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'content', label: 'Content & Curation', icon: Film },
    { id: 'users', label: 'Users & Fleet', icon: Users },
    { id: 'notifications', label: 'Notifications Hub', icon: Bell },
    { id: 'analytics', label: 'PostHog Analytics', icon: Activity, badge: 'PostHog' },
    { id: 'operations', label: 'App Operations', icon: Power },
    { id: 'billing', label: 'Billing & MRR', icon: CreditCard },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star },
    { id: 'settings', label: 'Settings & Keys', icon: Settings },
    { id: 'audit', label: 'Audit Logs', icon: ShieldAlert }
  ]

  return (
    <div className="min-h-screen bg-[#050507] text-white flex font-sans selection:bg-[#E50914] selection:text-white">
      
      {/* 280px Fixed Left Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-[#09090c] flex flex-col justify-between shrink-0 fixed top-0 bottom-0 left-0 z-40">
        <div>
          {/* Logo Header */}
          <div className="h-16 px-6 border-b border-white/10 flex items-center gap-3">
            <div className="w-8 h-8 bg-[#E50914] rounded-xl flex items-center justify-center font-black text-white text-xs shadow-lg shadow-[#E50914]/30">
              HP
            </div>
            <div>
              <span className="font-black text-sm tracking-tight text-white block">HPRIME <span className="text-[#E50914]">CONSOLE</span></span>
              <span className="text-[10px] text-zinc-500 font-mono block">v2.4.0 SaaS Engine</span>
            </div>
          </div>

          {/* Nav List */}
          <nav className="p-4 flex flex-col gap-1 overflow-y-auto max-h-[calc(100vh-140px)]">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = activeModule === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id as typeof activeModule)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.5 rounded font-extrabold">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-white/10 bg-[#0d0d12] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-300 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="truncate">Admin Master</span>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 text-zinc-400 hover:text-white transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Container Area offset by 260px */}
      <div className="flex-1 ml-64 flex flex-col min-w-0">
        
        {/* Top Navbar */}
        <header className="h-16 border-b border-white/10 bg-[#09090c]/80 backdrop-blur-xl px-6 flex items-center justify-between sticky top-0 z-30">
          {/* Global Search Bar */}
          <div className="relative w-80">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="global-admin-search"
              type="text"
              placeholder="Global Search (Ctrl + K)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#121218] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none transition-all shadow-inner"
            />
          </div>

          <div className="flex items-center gap-4">
            {/* PostHog Connected Badge */}
            <button
              onClick={() => window.open('https://us.posthog.com', '_blank')}
              className="flex items-center gap-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 px-3 py-1.5 rounded-full text-xs font-bold transition-all"
            >
              <Activity className="w-3.5 h-3.5 text-purple-400" />
              <span>PostHog Connected</span>
              <ExternalLink className="w-3 h-3 text-purple-400" />
            </button>

            {/* Health Status */}
            <button
              onClick={checkHealth}
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full text-xs transition-colors"
            >
              <span className={`w-2 h-2 rounded-full ${healthStatus === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
              <span className="text-zinc-300 font-medium">API: {healthStatus}</span>
              <RefreshCw className="w-3 h-3 text-zinc-500" />
            </button>
          </div>
        </header>

        {/* Dynamic Module Content View */}
        <main className="p-6 sm:p-8 max-w-7xl w-full mx-auto flex-1">
          {activeModule === 'dashboard' && <DashboardView />}
          {activeModule === 'content' && <ContentCurationTab />}
          {activeModule === 'users' && <UserManagementTab />}
          {activeModule === 'notifications' && <NotificationsTab />}
          {activeModule === 'analytics' && <PostHogAnalyticsView />}
          {activeModule === 'operations' && <AppOperationsTab />}
          {activeModule === 'billing' && <BillingView />}
          {activeModule === 'reviews' && <ReviewsView />}
          {activeModule === 'settings' && <SettingsView />}
          {activeModule === 'audit' && <AnalyticsHealthTab />}
        </main>
      </div>
    </div>
  )
}

export default App

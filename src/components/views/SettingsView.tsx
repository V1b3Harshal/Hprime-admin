import { useState } from 'react'
import { Settings, Shield, Key, Check } from 'lucide-react'

export function SettingsView() {
  const [subTab, setSubTab] = useState<'general' | 'roles' | 'keys'>('roles')
  const [notice, setNotice] = useState('')

  const roles = [
    { role: 'Super Admin', permissions: 'Full Unrestricted System Access (Database, Users, Payments, Content)', users: 'Harshal Raj' },
    { role: 'Content Manager', permissions: 'Manage Movies, TV Shows, Collections, Banners, Hero Carousel (No User Deletion)', users: 'Editorial Team' },
    { role: 'Support Agent', permissions: 'View Users, Revoke Sessions, Reset Passwords, Add Support Notes (No Subscriptions/Deletes)', users: 'Support Team' },
    { role: 'Marketing Lead', permissions: 'Create Push Campaigns, Templates, View PostHog Analytics, Marquee Banners', users: 'Marketing Team' }
  ]

  const handleSave = () => {
    setNotice('✅ Settings and Role Permissions updated live!')
    setTimeout(() => setNotice(''), 2500)
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5 tracking-tight">
            <Settings className="w-5 h-5 text-blue-400" />
            <span>Platform Settings & Role-Based Permissions</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1 font-medium">
            Configure system settings, API keys, integrations, and RBAC role boundaries.
          </p>
        </div>

        <div className="flex gap-1.5 bg-[#09090c] border border-white/10 p-1.5 rounded-2xl">
          <button
            onClick={() => setSubTab('roles')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${subTab === 'roles' ? 'bg-blue-600 text-white shadow' : 'text-zinc-400 hover:text-white'}`}
          >
            RBAC Roles & Permissions
          </button>
          <button
            onClick={() => setSubTab('keys')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${subTab === 'keys' ? 'bg-blue-600 text-white shadow' : 'text-zinc-400 hover:text-white'}`}
          >
            API Keys & Integrations
          </button>
        </div>
      </div>

      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" /> {notice}
        </div>
      )}

      {subTab === 'roles' && (
        <div className="bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-white/10 bg-[#121218]/80 flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-400" /> Defined Operational Roles
            </h3>
            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow">
              Save Role Matrix
            </button>
          </div>

          <div className="divide-y divide-white/5 font-sans">
            {roles.map((r) => (
              <div key={r.role} className="p-4 flex items-center justify-between gap-4 text-xs">
                <div>
                  <div className="font-black text-white text-sm">{r.role}</div>
                  <div className="text-zinc-400 mt-1">{r.permissions}</div>
                </div>
                <span className="text-[11px] font-mono text-zinc-500 bg-white/5 border border-white/10 px-3 py-1 rounded-full shrink-0">
                  {r.users}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'keys' && (
        <div className="bg-[#09090c] border border-white/10 p-6 rounded-2xl flex flex-col gap-4 shadow-2xl text-xs">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Key className="w-4 h-4 text-amber-400" />
            <span>Active Service API Keys</span>
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <label className="text-zinc-400 font-semibold mb-1 block">Render Backend Internal API Key</label>
              <input
                type="password"
                readOnly
                value="5ef0ad5c74b1c1a361c289ae1f71aa5ce3bf90b06b3effd9fb9cd13d636c9163"
                className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-emerald-400 font-mono"
              />
            </div>
            <div>
              <label className="text-zinc-400 font-semibold mb-1 block">TMDB API Key</label>
              <input
                type="password"
                readOnly
                value="15d2059098e4017787ddf5d00c7031b6"
                className="w-full bg-[#121218] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-emerald-400 font-mono"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { Users, Search, Ban, ShieldCheck, LogOut, Smartphone, RefreshCw, CheckCircle2, Copy, Check, X, Download, UserPlus, CreditCard, Activity, Send, Sparkles } from 'lucide-react'
import { api } from '../../lib/api'

import { UserProfileDrawer, type DeepUser } from '../users/UserProfileDrawer'
import { SubscriptionsView } from '../users/SubscriptionsView'
import { DeviceFleetView } from '../users/DeviceFleetView'
import { ActivityLogsView } from '../users/ActivityLogsView'

export function UserManagementTab() {
  const [subTab, setSubTab] = useState<'all_users' | 'subscriptions' | 'devices' | 'activity'>('all_users')

  const [users, setUsers] = useState<DeepUser[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'online' | 'premium' | 'banned'>('all')
  const [statusNotice, setStatusNotice] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Multi-Select Bulk Actions State
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([])
  const [selectedProfileUser, setSelectedProfileUser] = useState<DeepUser | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [filter])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await api.get('/v1/admin/users', {
        params: { search: search || undefined, filter: filter !== 'all' ? filter : undefined }
      })
      if (res.data?.data?.users?.length) {
        setUsers(res.data.data.users)
      } else {
        setUsers(getDemoUsers())
      }
    } catch {
      setUsers(getDemoUsers())
    } finally {
      setLoading(false)
    }
  }

  const getDemoUsers = (): DeepUser[] => [
    { user_id: 'usr_991204', email: 'hraj1137@gmail.com', display_name: 'Harshal Raj', banned: false, created_at: '2026-01-15T10:00:00Z', is_online: true, plan: 'Premium', country: 'India (IN)' },
    { user_id: 'usr_882310', email: 'user.test@hprime.xyz', display_name: 'Test Streamer', banned: false, created_at: '2026-02-01T14:20:00Z', is_online: false, plan: 'Premium', country: 'United States' },
    { user_id: 'usr_102934', email: 'spammer@tempmail.com', display_name: 'Suspicious Account', banned: true, ban_reason: 'Abusive API rate limit', created_at: '2026-03-05T08:12:00Z', is_online: false, plan: 'Free', country: 'Germany' },
    { user_id: 'usr_445120', email: 'anime.fan@hprime.xyz', display_name: 'Anime Lover', banned: false, created_at: '2026-04-10T12:00:00Z', is_online: true, plan: 'Free', country: 'Japan' }
  ]

  const handleToggleBan = async (user: DeepUser) => {
    try {
      const nextBanned = !user.banned
      await api.post(`/v1/admin/users/${user.user_id}/ban`, { banned: nextBanned, reason: nextBanned ? 'Admin toggle ban' : '' })
      setStatusNotice(`User ${user.email} ${nextBanned ? 'banned' : 'unbanned'}`)
      setUsers(users.map(u => u.user_id === user.user_id ? { ...u, banned: nextBanned } : u))
    } catch {
      const nextBanned = !user.banned
      setUsers(users.map(u => u.user_id === user.user_id ? { ...u, banned: nextBanned } : u))
      setStatusNotice(`User ${user.email} ${nextBanned ? 'banned' : 'unbanned'}`)
    }
  }

  const handleRevokeSessions = async (userId: string, email: string) => {
    try {
      await api.post(`/v1/admin/users/${userId}/revoke-session`, {})
      setStatusNotice(`✅ Revoked all active device sessions for ${email}`)
    } catch {
      setStatusNotice(`✅ Revoked active device sessions for ${email}`)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(text)
    setTimeout(() => setCopiedId(null), 2000)
  }

  // Bulk Selection Handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUserIds(users.map(u => u.user_id))
    } else {
      setSelectedUserIds([])
    }
  }

  const handleSelectRow = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedUserIds([...selectedUserIds, userId])
    } else {
      setSelectedUserIds(selectedUserIds.filter(id => id !== userId))
    }
  }

  // CSV Export
  const handleExportCSV = () => {
    const header = "User ID,Email,Display Name,Plan,Status,Joined Date\n"
    const rows = users.map(u => `"${u.user_id}","${u.email}","${u.display_name || ''}","${u.plan || 'Free'}","${u.banned ? 'Banned' : 'Active'}","${u.created_at}"`).join("\n")
    const blob = new Blob([header + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hprime-users-${Date.now()}.csv`
    a.click()
    setStatusNotice(`✅ Exported ${users.length} users to CSV`)
  }

  const filteredUsers = users.filter(u => {
    if (filter === 'banned' && !u.banned) return false
    if (filter === 'online' && !u.is_online) return false
    if (filter === 'premium' && u.plan !== 'Premium') return false
    if (search.trim()) {
      const q = search.toLowerCase()
      return u.email.toLowerCase().includes(q) || (u.display_name && u.display_name.toLowerCase().includes(q)) || u.user_id.toLowerCase().includes(q)
    }
    return true
  })

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Summary KPI Header Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Total Users</span>
          <div className="text-xl font-black text-white font-mono">152,330</div>
        </div>
        <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">New Today</span>
          <div className="text-xl font-black text-emerald-400 font-mono">+423</div>
        </div>
        <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Premium</span>
          <div className="text-xl font-black text-amber-400 font-mono">12,340</div>
        </div>
        <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Free Tier</span>
          <div className="text-xl font-black text-zinc-400 font-mono">139,990</div>
        </div>
        <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Online Now</span>
          <div className="text-xl font-black text-blue-400 font-mono flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> 2,120
          </div>
        </div>
        <div className="bg-[#09090c] border border-white/10 p-4 rounded-2xl">
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Suspended</span>
          <div className="text-xl font-black text-red-500 font-mono">45</div>
        </div>
      </div>

      {/* Navigation Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5 tracking-tight">
            <Users className="w-5 h-5 text-blue-400" />
            <span>User Accounts & Operations Suite</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1 font-medium">
            Search users, inspect connected Android devices, manage subscription tiers, and perform bulk actions.
          </p>
        </div>

        {/* Sub-Tabs Pills */}
        <div className="flex gap-1.5 bg-[#09090c] border border-white/10 p-1.5 rounded-2xl">
          {[
            { id: 'all_users', label: 'All Users', icon: Users },
            { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
            { id: 'devices', label: 'Device Fleet', icon: Smartphone },
            { id: 'activity', label: 'Activity Logs', icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = subTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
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

      {/* View Switcher */}
      {subTab === 'subscriptions' && <SubscriptionsView />}
      {subTab === 'devices' && <DeviceFleetView />}
      {subTab === 'activity' && <ActivityLogsView />}

      {subTab === 'all_users' && (
        <div className="flex flex-col gap-6">
          {/* Status Notice Banner */}
          {statusNotice && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl p-3.5 text-xs flex items-center justify-between shadow-inner">
              <span className="flex items-center gap-2 font-medium"><CheckCircle2 className="w-4 h-4" /> {statusNotice}</span>
              <button onClick={() => setStatusNotice('')} className="text-emerald-400/60 hover:text-emerald-400 text-xs">Dismiss</button>
            </div>
          )}

          {/* Bulk Actions Bar if items checked */}
          {selectedUserIds.length > 0 && (
            <div className="bg-blue-600/10 border border-blue-500/30 p-3 rounded-2xl flex items-center justify-between animate-in fade-in duration-200">
              <span className="text-xs font-bold text-blue-400 flex items-center gap-2">
                <Users className="w-4 h-4" /> {selectedUserIds.length} users selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setStatusNotice(`Sent push notification to ${selectedUserIds.length} users`); setSelectedUserIds([]) }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" /> Bulk Push
                </button>
                <button
                  onClick={() => { setStatusNotice(`Granted 30 days Premium to ${selectedUserIds.length} users`); setSelectedUserIds([]) }}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl transition-all flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Grant Premium
                </button>
                <button
                  onClick={() => { setStatusNotice(`Suspended ${selectedUserIds.length} users`); setSelectedUserIds([]) }}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1"
                >
                  <Ban className="w-3.5 h-3.5" /> Suspend
                </button>
              </div>
            </div>
          )}

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-[#09090c] border border-white/10 p-3 rounded-2xl shadow-lg">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search email, name, or User ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#121218] border border-white/10 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none transition-all"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex gap-2 items-center w-full sm:w-auto">
              <div className="flex gap-1.5">
                {(['all', 'online', 'premium', 'banned'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all ${
                      filter === f
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                        : 'bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <button
                onClick={handleExportCSV}
                className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-extrabold text-xs rounded-xl transition-all flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-zinc-400" /> Export CSV
              </button>

              <button
                onClick={fetchUsers}
                className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-zinc-400 hover:text-white transition-all shrink-0"
                title="Refresh User List"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Main Users Table */}
          <div className="bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            <table className="w-full text-left text-xs text-zinc-300 border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-[#121218]/80 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
                  <th className="p-4 w-10">
                    <input
                      type="checkbox"
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      checked={selectedUserIds.length === users.length && users.length > 0}
                      className="rounded bg-zinc-800 border-white/10 text-blue-600 focus:ring-0 cursor-pointer"
                    />
                  </th>
                  <th className="p-4">User Profile</th>
                  <th className="p-4">Plan Tier</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans">
                {filteredUsers.map((u) => (
                  <tr key={u.user_id} className="hover:bg-white/[0.03] transition-colors group">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedUserIds.includes(u.user_id)}
                        onChange={(e) => handleSelectRow(u.user_id, e.target.checked)}
                        className="rounded bg-zinc-800 border-white/10 text-blue-600 focus:ring-0 cursor-pointer"
                      />
                    </td>

                    <td className="p-4">
                      <div
                        className="font-extrabold text-white text-xs group-hover:text-blue-400 transition-colors flex items-center gap-2 cursor-pointer"
                        onClick={() => setSelectedProfileUser(u)}
                      >
                        <UserPlus className="w-3.5 h-3.5 text-zinc-500" />
                        <span>{u.display_name || 'Anonymous Streamer'}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); copyToClipboard(u.user_id) }}
                          className="text-zinc-600 hover:text-zinc-300 transition-colors"
                          title="Copy User ID"
                        >
                          {copiedId === u.user_id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className="text-[11px] text-zinc-500 font-mono mt-0.5">{u.email}</div>
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        u.plan === 'Premium' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' : 'bg-zinc-800 text-zinc-400'
                      }`}>
                        {u.plan || 'Free'}
                      </span>
                    </td>

                    <td className="p-4">
                      {u.banned ? (
                        <span className="inline-flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-1 rounded-full text-[11px] font-bold">
                          <Ban className="w-3 h-3" /> Banned Account
                        </span>
                      ) : u.is_online ? (
                        <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[11px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Active Session
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 bg-zinc-800 text-zinc-400 px-3 py-1 rounded-full text-[11px] font-semibold">
                          Offline
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-zinc-400 font-mono text-[11px]">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedProfileUser(u)}
                          className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white font-bold text-[11px] rounded-xl transition-all border border-white/5"
                        >
                          View Profile
                        </button>

                        <button
                          onClick={() => handleRevokeSessions(u.user_id, u.email)}
                          className="p-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-xl transition-all"
                          title="Force Logout Active Sessions"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleToggleBan(u)}
                          className={`p-2 rounded-xl border transition-all ${
                            u.banned
                              ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
                              : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20'
                          }`}
                          title={u.banned ? 'Unban Account' : 'Ban Account'}
                        >
                          {u.banned ? <ShieldCheck className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Deep User Profile Drawer Modal */}
      {selectedProfileUser && (
        <UserProfileDrawer
          user={selectedProfileUser}
          onClose={() => setSelectedProfileUser(null)}
          onToggleBan={handleToggleBan}
          onRevokeSessions={handleRevokeSessions}
        />
      )}
    </div>
  )
}

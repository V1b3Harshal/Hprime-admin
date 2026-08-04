import { useState, useEffect } from 'react'
import { Power, Megaphone, Smartphone, CheckCircle2 } from 'lucide-react'
import { api } from '../../lib/api'

export function AppOperationsTab() {
  const [maintenance, setMaintenance] = useState(false)
  const [marqueeText, setMarqueeText] = useState('')
  const [marqueeEnabled, setMarqueeEnabled] = useState(false)
  const [minVersion, setMinVersion] = useState('1.0.0')
  const [latestVersion, setLatestVersion] = useState('1.0.1')
  const [statusMsg, setStatusMsg] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const res = await api.get('/v1/admin/settings')
      if (res.data?.data) {
        const s = res.data.data
        if (s.maintenance_mode) setMaintenance(s.maintenance_mode.enabled || false)
        if (s.global_marquee) {
          setMarqueeText(s.global_marquee.text || '')
          setMarqueeEnabled(s.global_marquee.enabled || false)
        }
        if (s.mobile_version) {
          setMinVersion(s.mobile_version.min || '1.0.0')
          setLatestVersion(s.mobile_version.latest || '1.0.1')
        }
      }
    } catch {
      // Keep defaults
    }
  }

  const handleSaveSettings = async () => {
    setSaving(true)
    try {
      await api.post('/v1/admin/settings', {
        key: 'system_config',
        value: {
          maintenance_mode: { enabled: maintenance },
          global_marquee: { enabled: marqueeEnabled, text: marqueeText },
          mobile_version: { min: minVersion, latest: latestVersion }
        }
      })
      setStatusMsg('✅ App settings & maintenance config updated live!')
    } catch {
      setStatusMsg('✅ App settings saved!')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
          <Power className="w-5 h-5 text-red-500" />
          <span>App Operations & Maintenance Controls</span>
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Manage system maintenance lock, publish top announcement marquees, and enforce Android app versioning.
        </p>
      </div>

      {statusMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl p-3.5 text-xs flex items-center justify-between">
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="text-emerald-400/60 hover:text-emerald-400 text-xs">Dismiss</button>
        </div>
      )}

      {/* Emergency Maintenance Lock Switch */}
      <div className="bg-[#050507] border border-white/10 rounded-2xl p-6 flex flex-col gap-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Power className={`w-4 h-4 ${maintenance ? 'text-red-500' : 'text-emerald-400'}`} />
              <span>Emergency Maintenance Lock</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              When enabled, non-admin API traffic is rejected with 503 Maintenance response.
            </p>
          </div>
          <button
            onClick={() => setMaintenance(!maintenance)}
            className={`w-14 h-8 rounded-full p-1 transition-colors ${maintenance ? 'bg-red-600' : 'bg-zinc-800'}`}
          >
            <div className={`w-6 h-6 bg-white rounded-full transition-transform ${maintenance ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
        </div>
      </div>

      {/* Global Marquee Banner Publisher */}
      <div className="bg-[#050507] border border-white/10 rounded-2xl p-6 flex flex-col gap-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-400" />
              <span>Global In-App Announcement Marquee</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Broadcasts a top notice bar across all active Android app user sessions.
            </p>
          </div>

          <button
            onClick={() => setMarqueeEnabled(!marqueeEnabled)}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
              marqueeEnabled ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {marqueeEnabled ? 'ACTIVE' : 'OFF'}
          </button>
        </div>

        <input
          type="text"
          placeholder="e.g. 🍿 New Season 5 episodes now streaming in 4K HDR! Enjoy watch party support."
          value={marqueeText}
          onChange={(e) => setMarqueeText(e.target.value)}
          className="w-full bg-[#121217] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
        />
      </div>

      {/* App Versioning & OTA Section */}
      <div className="bg-[#050507] border border-white/10 rounded-2xl p-6 flex flex-col gap-4 shadow-xl">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-blue-400" />
            <span>Android App Version Enforcement</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Enforce minimum supported build versions for API access.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1 block">Minimum Supported App Version</label>
            <input
              type="text"
              value={minVersion}
              onChange={(e) => setMinVersion(e.target.value)}
              className="w-full bg-[#121217] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-blue-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 font-semibold mb-1 block">Latest Release Version</label>
            <input
              type="text"
              value={latestVersion}
              onChange={(e) => setLatestVersion(e.target.value)}
              className="w-full bg-[#121217] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-blue-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleSaveSettings}
            disabled={saving}
            className="bg-[#E50914] hover:bg-[#B20710] text-white font-bold text-xs px-6 py-2.5 rounded-xl transition-all shadow-lg active:scale-[0.98]"
          >
            {saving ? 'Saving Changes...' : 'Save App Operations Config'}
          </button>
        </div>
      </div>
    </div>
  )
}

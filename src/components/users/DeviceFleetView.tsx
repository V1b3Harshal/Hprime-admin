import { useState } from 'react'
import { Smartphone, Search, RefreshCw, LogOut } from 'lucide-react'

interface FleetDevice {
  id: string
  user_email: string
  device_name: string
  platform: string
  ip: string
  last_seen: string
}

export function DeviceFleetView() {
  const [search, setSearch] = useState('')
  const [devices, setDevices] = useState<FleetDevice[]>([
    { id: 'dev_1', user_email: 'hraj1137@gmail.com', device_name: 'Samsung Galaxy S24 Ultra', platform: 'Android 16 (Capacitor)', ip: '152.58.12.99', last_seen: 'Just now' },
    { id: 'dev_2', user_email: 'hraj1137@gmail.com', device_name: 'Samsung 4K Android TV', platform: 'Android TV 14', ip: '152.58.12.99', last_seen: '2 hours ago' },
    { id: 'dev_3', user_email: 'test.user@hprime.xyz', device_name: 'Google Pixel 8 Pro', platform: 'Android 16', ip: '182.72.10.15', last_seen: 'Yesterday' }
  ])

  const handleLogoutDevice = (devId: string, name: string) => {
    setDevices(devices.filter(d => d.id !== devId))
    alert(`Device "${name}" has been logged out remotely!`)
  }

  const filtered = devices.filter(d => 
    !search.trim() || d.user_email.toLowerCase().includes(search.toLowerCase()) || d.device_name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-blue-400" />
            <span>Active Android & Mobile Device Fleet</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Monitor registered streaming hardware UUIDs and remotely revoke suspicious sessions.
          </p>
        </div>

        <button className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-zinc-400 hover:text-white transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="bg-[#09090c] border border-white/10 p-3 rounded-2xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search email or device name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#121218] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full text-left text-xs text-zinc-300 border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#121218]/80 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
              <th className="p-4">Device Hardware</th>
              <th className="p-4">User Account</th>
              <th className="p-4">Platform OS</th>
              <th className="p-4">Last Active</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-sans">
            {filtered.map((d) => (
              <tr key={d.id} className="hover:bg-white/[0.03] transition-colors">
                <td className="p-4 font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-blue-400" /> {d.device_name}
                </td>
                <td className="p-4 text-zinc-400 font-mono text-[11px]">{d.user_email}</td>
                <td className="p-4 text-zinc-300 font-mono text-[11px]">{d.platform}</td>
                <td className="p-4 text-emerald-400 font-mono text-[11px]">{d.last_seen}</td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleLogoutDevice(d.id, d.device_name)}
                    className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition-all ml-auto"
                    title="Logout Device"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

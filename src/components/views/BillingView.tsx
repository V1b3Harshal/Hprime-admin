import { useState } from 'react'
import { CreditCard, DollarSign, Download, RefreshCw } from 'lucide-react'

export function BillingView() {
  const [transactions] = useState([
    { id: 'tx_991201', user: 'hraj1137@gmail.com', amount: '₹999', plan: 'Premium Annual', date: 'Aug 1, 2026', status: 'succeeded' },
    { id: 'tx_991202', user: 'test.user@hprime.xyz', amount: '₹149', plan: 'Premium Monthly', date: 'Jul 28, 2026', status: 'succeeded' },
    { id: 'tx_991203', user: 'user.three@mail.com', amount: '₹149', plan: 'Premium Monthly', date: 'Jul 15, 2026', status: 'refunded' }
  ])

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5 tracking-tight">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            <span>Billing, Transactions & MRR Telemetry</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1 font-medium">
            Monitor recurring subscription revenues, Stripe payment webhooks, and issue customer refunds.
          </p>
        </div>

        <button className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-zinc-400 hover:text-white transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl">
          <span className="text-xs text-zinc-400 font-semibold mb-1 block">Monthly Recurring Revenue (MRR)</span>
          <div className="text-2xl font-black text-emerald-400 font-mono">₹4,52,000</div>
          <span className="text-[10px] text-emerald-400 font-mono mt-1 block">+18.2% vs last month</span>
        </div>

        <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl">
          <span className="text-xs text-zinc-400 font-semibold mb-1 block">Active Paid Subscriptions</span>
          <div className="text-2xl font-black text-amber-400 font-mono">2,140</div>
          <span className="text-[10px] text-zinc-500 font-mono mt-1 block">Stripe / Razorpay Integrated</span>
        </div>

        <div className="bg-[#09090c] border border-white/10 p-5 rounded-2xl">
          <span className="text-xs text-zinc-400 font-semibold mb-1 block">Refund Rate</span>
          <div className="text-2xl font-black text-blue-400 font-mono">0.4%</div>
          <span className="text-[10px] text-zinc-500 font-mono mt-1 block">Below 1% target threshold</span>
        </div>
      </div>

      <div className="bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-white/10 bg-[#121218]/80 flex items-center justify-between">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recent Transactions</h3>
          <button className="text-xs font-bold text-emerald-400 flex items-center gap-1 hover:underline">
            <Download className="w-3.5 h-3.5" /> Download Invoices
          </button>
        </div>

        <table className="w-full text-left text-xs text-zinc-300 border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#121218]/50 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
              <th className="p-4">Transaction ID</th>
              <th className="p-4">Customer Email</th>
              <th className="p-4">Plan</th>
              <th className="p-4">Amount</th>
              <th className="p-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-sans">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-white/[0.03] transition-colors">
                <td className="p-4 font-mono font-bold text-white flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> {tx.id}
                </td>
                <td className="p-4 font-mono text-zinc-300">{tx.user}</td>
                <td className="p-4 font-bold text-amber-400">{tx.plan}</td>
                <td className="p-4 font-mono font-bold text-white">{tx.amount}</td>
                <td className="p-4 text-right">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                    tx.status === 'succeeded' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'
                  }`}>
                    {tx.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

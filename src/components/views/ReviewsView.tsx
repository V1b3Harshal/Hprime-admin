import { useState } from 'react'
import { Star, Check, EyeOff, Trash2 } from 'lucide-react'

interface ReviewItem {
  id: string
  user: string
  movie: string
  rating: number
  comment: string
  date: string
  status: 'approved' | 'hidden'
}

export function ReviewsView() {
  const [reviews, setReviews] = useState<ReviewItem[]>([
    { id: 'r1', user: 'hraj1137@gmail.com', movie: 'Dune: Part Two', rating: 5, comment: 'Mind-blowing visuals and 4K HDR playback on the Capacitor app was flawless!', date: 'Aug 2, 2026', status: 'approved' },
    { id: 'r2', user: 'spammer@tempmail.com', movie: 'Stranger Things', rating: 1, comment: 'Spam text link http://badsite.com', date: 'Aug 4, 2026', status: 'hidden' }
  ])

  const toggleStatus = (id: string) => {
    setReviews(reviews.map(r => r.id === id ? { ...r, status: r.status === 'approved' ? 'hidden' : 'approved' } : r))
  }

  const deleteReview = (id: string) => {
    setReviews(reviews.filter(r => r.id !== id))
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5 tracking-tight">
          <Star className="w-5 h-5 text-amber-400" />
          <span>User Reviews & Ratings Moderation</span>
        </h2>
        <p className="text-xs text-zinc-400 mt-1 font-medium">
          Approve, hide, or moderate user reviews and star ratings across streaming titles.
        </p>
      </div>

      <div className="bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full text-left text-xs text-zinc-300 border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#121218]/80 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
              <th className="p-4">Media Title</th>
              <th className="p-4">User</th>
              <th className="p-4">Rating</th>
              <th className="p-4">Review Comment</th>
              <th className="p-4 text-right">Moderation Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-sans">
            {reviews.map((r) => (
              <tr key={r.id} className="hover:bg-white/[0.03] transition-colors">
                <td className="p-4 font-bold text-white">{r.movie}</td>
                <td className="p-4 font-mono text-zinc-400 text-[11px]">{r.user}</td>
                <td className="p-4">
                  <span className="flex items-center gap-0.5 text-amber-400 font-extrabold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" /> {r.rating}.0
                  </span>
                </td>
                <td className="p-4 text-zinc-300 max-w-xs">{r.comment}</td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => toggleStatus(r.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1 ${
                        r.status === 'approved'
                          ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {r.status === 'approved' ? <Check className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{r.status === 'approved' ? 'Approved' : 'Hidden'}</span>
                    </button>

                    <button
                      onClick={() => deleteReview(r.id)}
                      className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition-all"
                      title="Delete Review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

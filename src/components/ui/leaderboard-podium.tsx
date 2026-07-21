import * as React from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Crown, User } from "lucide-react"

export interface LeaderboardRanking {
  userId: string
  userName: string
  avatar?: string
  rank: number
  value: number
}

interface LeaderboardPodiumProps extends React.HTMLAttributes<HTMLDivElement> {
  rankings: LeaderboardRanking[]
  formatValue?: (value: number) => string
}

export function LeaderboardPodium({ rankings, formatValue, className, ...props }: LeaderboardPodiumProps) {
  // Sort rankings by rank to be safe
  const sorted = [...rankings].sort((a, b) => a.rank - b.rank)
  const first = sorted.find((r) => r.rank === 1)
  const second = sorted.find((r) => r.rank === 2)
  const third = sorted.find((r) => r.rank === 3)

  const defaultFormat = (v: number) => typeof v === 'number' && v <= 100 ? `${v}%` : v.toLocaleString()
  const displayVal = formatValue ?? defaultFormat

  const PodiumColumn = ({ rankItem, heightClass, bgClass, labelColor }: { rankItem?: LeaderboardRanking; heightClass: string; bgClass: string; labelColor: string }) => {
    if (!rankItem) return <div className="flex-1 opacity-0" />

    return (
      <div className="flex flex-col items-center flex-1 justify-end animate-in fade-in-50 duration-500">
        <div className="relative mb-3 flex flex-col items-center">
          {rankItem.rank === 1 && (
            <Crown className="size-6 text-yellow-500 fill-yellow-500 absolute -top-5 rotate-[15deg] animate-bounce" />
          )}
          <Avatar className="size-12 md:size-16 border-2 border-primary shadow-md">
            <AvatarImage src={rankItem.avatar} alt={rankItem.userName} />
            <AvatarFallback className="bg-zinc-800 text-xs">
              <User className="size-5 text-muted-foreground" />
            </AvatarFallback>
          </Avatar>
          <div className={`absolute -bottom-1 -right-1 text-white font-extrabold text-xs size-5 rounded-full flex items-center justify-center border shadow-sm ${bgClass}`}>
            {rankItem.rank}
          </div>
        </div>
        <div className="text-center mb-2 px-1 max-w-[100px] md:max-w-[140px] truncate">
          <p className="text-xs md:text-sm font-bold truncate text-foreground">{rankItem.userName}</p>
          <p className="text-[10px] md:text-xs font-semibold text-primary">{displayVal(rankItem.value)}</p>
        </div>
        <div className={`w-full ${heightClass} ${bgClass} rounded-t-xl opacity-90 shadow-inner flex items-center justify-center`}>
          <span className={`text-2xl md:text-4xl font-extrabold ${labelColor} select-none`}>
            {rankItem.rank === 1 ? '1st' : rankItem.rank === 2 ? '2nd' : '3rd'}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex items-end justify-center gap-2 md:gap-4 h-[220px] md:h-[260px] border-b pb-6 px-2 ${className}`} {...props}>
      {/* 2nd Place (Left) */}
      <PodiumColumn rankItem={second} heightClass="h-[80px]" bgClass="bg-zinc-300 dark:bg-zinc-700" labelColor="text-zinc-500 dark:text-zinc-400" />
      {/* 1st Place (Center) */}
      <PodiumColumn rankItem={first} heightClass="h-[120px]" bgClass="bg-yellow-400/90 dark:bg-yellow-500/80" labelColor="text-yellow-700 dark:text-yellow-300" />
      {/* 3rd Place (Right) */}
      <PodiumColumn rankItem={third} heightClass="h-[60px]" bgClass="bg-amber-600/80 dark:bg-amber-700/60" labelColor="text-amber-900 dark:text-amber-300" />
    </div>
  )
}

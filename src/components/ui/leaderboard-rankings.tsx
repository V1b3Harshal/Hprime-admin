import * as React from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface LeaderboardRankingItem {
  userId: string
  userName: string
  avatar?: string
  byline?: string
  rank: number
  value: number
  displayed?: boolean
}

interface LeaderboardRankingsProps extends React.HTMLAttributes<HTMLDivElement> {
  rankings: LeaderboardRankingItem[]
  currentUserId?: string
  showPagination?: boolean
  defaultPageSize?: number
  formatValue?: (value: number) => string
}

export function LeaderboardRankings({
  rankings,
  currentUserId,
  showPagination = true,
  defaultPageSize = 10,
  formatValue,
  className,
  ...props
}: LeaderboardRankingsProps) {
  const [currentPage, setCurrentPage] = React.useState(1)
  
  const defaultFormat = (v: number) => typeof v === 'number' && v <= 100 ? `${v}%` : v.toLocaleString()
  const displayVal = formatValue ?? defaultFormat

  const displayedRankings = rankings.filter(r => r.displayed !== false)
  const totalPages = Math.ceil(displayedRankings.length / defaultPageSize)
  
  const startIndex = (currentPage - 1) * defaultPageSize
  const paginatedData = displayedRankings.slice(startIndex, startIndex + defaultPageSize)

  // Reset page if data changes
  React.useEffect(() => {
    setCurrentPage(1)
  }, [rankings])

  return (
    <div className={`space-y-4 ${className}`} {...props}>
      <div className="divide-y divide-border">
        {paginatedData.map((item) => {
          const isCurrentUser = item.userId === currentUserId
          
          const rankColorClass = 
            item.rank === 1 ? "text-yellow-500 font-bold" :
            item.rank === 2 ? "text-zinc-400 font-bold" :
            item.rank === 3 ? "text-amber-600 font-bold" :
            "text-muted-foreground"

          return (
            <div
              key={item.userId}
              className={`flex items-center justify-between py-1.5 px-1.5 rounded-lg transition-colors ${
                isCurrentUser ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/30"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-5 text-center text-xs font-semibold shrink-0 ${rankColorClass}`}>
                  #{item.rank}
                </span>
                
                <Avatar className="size-6 shrink-0">
                  <AvatarImage src={item.avatar} alt={item.userName} />
                  <AvatarFallback className="bg-zinc-800 text-[10px]">
                    <User size={10} className="text-muted-foreground" />
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex flex-col text-left min-w-0">
                  <span className={`text-xs truncate ${isCurrentUser ? "font-bold text-primary" : "font-semibold text-foreground"}`}>
                    {item.userName} {isCurrentUser && <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded ml-1">You</span>}
                  </span>
                  {item.byline && (
                    <span className="text-xs text-muted-foreground truncate">{item.byline}</span>
                  )}
                </div>
              </div>
              
              <span className={`text-xs font-bold tabular-nums shrink-0 ${isCurrentUser ? "text-primary text-sm" : "text-foreground"}`}>
                {displayVal(item.value)}
              </span>
            </div>
          )
        })}
      </div>

      {showPagination && totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={14} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

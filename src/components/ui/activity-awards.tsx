"use client"

import * as React from "react"
import {
  PlayCircle,
  CheckCircle2,
  AlertTriangle,
  Search,
  UserCheck,
  Sparkles,
  User,
  Smartphone,
  Server,
  Eye,
  BarChart2,
  Cpu,
  Activity,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Tv,
  Film,
  type LucideIcon,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { Button } from "./button"
import { cn } from "@/lib/utils"

export interface ActivityItem {
  id: string
  event: string
  userId: string
  userName?: string
  userUsername?: string
  userAvatar?: string
  timestamp: string | Date
  details?: string
  systemEvent?: boolean
  tmdbId?: number
  mediaType?: string
}

interface ActivityAwardsProps extends React.HTMLAttributes<HTMLDivElement> {
  activities: ActivityItem[]
  onViewUser?: (userId: string) => void
  onViewContent?: (tmdbId: number, mediaType: string) => void
}

const eventIconMap: Record<string, LucideIcon> = {
  "Started Playback": PlayCircle,
  "Playback Confirmed": CheckCircle2,
  "Playback Failed": AlertCircle,
  "Performed Search": Search,
  "Logged In": UserCheck,
  "Signed Up": Sparkles,
  "device_registered": Smartphone,
  "server_started": Server,
  "server_listening": Activity,
  "Changed Season": Tv,
  "Changed Episode": Film,
}

const ACCENT_COLORS = [
  "border-l-2 border-l-primary/35 bg-transparent hover:bg-muted/[0.01]",
  "border-l-2 border-l-emerald-500/35 bg-transparent hover:bg-muted/[0.01]",
  "border-l-2 border-l-indigo-500/35 bg-transparent hover:bg-muted/[0.01]",
  "border-l-2 border-l-violet-500/35 bg-transparent hover:bg-muted/[0.01]",
  "border-l-2 border-l-sky-500/35 bg-transparent hover:bg-muted/[0.01]",
  "border-l-2 border-l-amber-500/35 bg-transparent hover:bg-muted/[0.01]"
]

function getEventIcon(event: string): LucideIcon {
  return eventIconMap[event] ?? Sparkles
}

function getIconColorClass(event: string): string {
  if (event === "Playback Confirmed" || event === "Started Playback" || event === "Logged In") {
    return "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
  }
  if (event === "Playback Failed") {
    return "bg-destructive/10 text-destructive border border-destructive/20"
  }
  if (event === "Performed Search") {
    return "bg-sky-500/10 text-sky-500 border border-sky-500/20"
  }
  if (event === "device_registered") {
    return "bg-amber-500/10 text-amber-500 border border-amber-500/20"
  }
  if (event === "server_started" || event === "server_listening") {
    return "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20"
  }
  if (event === "Signed Up" || event === "Changed Season" || event === "Changed Episode") {
    return "bg-violet-500/10 text-violet-500 border border-violet-500/20"
  }
  return "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20"
}

function formatActivityDate(date: string | Date) {
  const parsed = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(parsed.getTime())) {
    return String(date)
  }
  
  const now = new Date()
  const isToday = parsed.getDate() === now.getDate() && 
                  parsed.getMonth() === now.getMonth() && 
                  parsed.getFullYear() === now.getFullYear()
                  
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const isYesterday = parsed.getDate() === yesterday.getDate() && 
                      parsed.getMonth() === yesterday.getMonth() && 
                      parsed.getFullYear() === yesterday.getFullYear()
  
  const timeStr = parsed.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
  
  if (isToday) {
    return `Today, ${timeStr}`
  } else if (isYesterday) {
    return `Yesterday, ${timeStr}`
  } else {
    const dateStr = parsed.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    })
    return `${dateStr}, ${timeStr}`
  }
}

const ActivityAwards = React.forwardRef<HTMLDivElement, ActivityAwardsProps>(
  ({ className, activities, onViewUser, onViewContent, ...props }, ref) => {
    const [expandedGroups, setExpandedGroups] = React.useState<Record<string, boolean>>({})

    const toggleGroup = (groupId: string) => {
      setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }))
    }

    const groupedActivities = React.useMemo(() => {
      const groupsMap: Record<string, {
        id: string
        userId: string
        userName?: string
        userUsername?: string
        userAvatar?: string
        systemEvent?: boolean
        items: ActivityItem[]
      }> = {}

      activities.forEach((act) => {
        const uid = act.userId
        if (!groupsMap[uid]) {
          groupsMap[uid] = {
            id: act.id,
            userId: act.userId,
            userName: act.userName,
            userUsername: act.userUsername,
            userAvatar: act.userAvatar,
            systemEvent: act.systemEvent,
            items: []
          }
        }
        groupsMap[uid].items.push(act)
      })

      const groups = Object.values(groupsMap)

      // Sort items within each group: reverse chronological (newest first)
      groups.forEach((g) => {
        g.items.sort((a, b) => {
          const tA = new Date(a.timestamp).getTime()
          const tB = new Date(b.timestamp).getTime()
          return tB - tA
        })
      })

      // Sort groups by the latest event's timestamp (newest group first)
      groups.sort((a, b) => {
        const latestA = new Date(a.items[0].timestamp).getTime()
        const latestB = new Date(b.items[0].timestamp).getTime()
        return latestB - latestA
      })

      // Apply cycled accent colors to sorted groups
      return groups.map((g, index) => ({
        ...g,
        accentColor: ACCENT_COLORS[index % ACCENT_COLORS.length]
      }))
    }, [activities])

    return (
      <div
        ref={ref}
        className={cn("bg-card w-full rounded-2xl border shadow-sm overflow-hidden", className)}
        {...props}
      >
        <TooltipProvider>
          <div
            role="list"
            aria-label="Live Activity Feed"
            className="divide-border divide-y"
          >
            {groupedActivities.map((group) => {
              const isExpanded = expandedGroups[group.id] || false
              const visibleItems = isExpanded ? group.items : [group.items[0]]
              const isSystem = group.systemEvent
              // Server events: isSystem and has server events
              const isServer = group.items.some(
                (item) => item.event === "server_started" || item.event === "server_listening"
              )
              const name = group.userName || "Unknown User"
              const username = group.userUsername || group.userId.substring(0, 8)

              return (
                <div
                  key={group.id}
                  role="listitem"
                  className={cn(
                    "p-4 border-l-2 text-left transition-colors",
                    group.accentColor
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* Left side: Avatar + User Info + Activities Sub-list */}
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <Avatar 
                        className={cn(
                          "size-10 border shrink-0", 
                          !isSystem && group.userId !== 'anonymous' && "cursor-pointer hover:ring-2 hover:ring-primary/50 transition"
                        )}
                        onClick={() => !isSystem && group.userId !== 'anonymous' && onViewUser?.(group.userId)}
                      >
                        <AvatarImage src={group.userAvatar} alt={name} />
                        <AvatarFallback className={cn(
                          isServer ? "bg-indigo-500/10 border border-indigo-500/20 text-indigo-400" :
                          isSystem ? "bg-purple-500/10 border border-purple-500/20 text-purple-400" :
                          "bg-zinc-800 text-zinc-400"
                        )}>
                          {isServer ? (
                            <Server size={16} />
                          ) : isSystem ? (
                            <Cpu size={16} />
                          ) : (
                            <User size={16} />
                          )}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0 flex flex-col">
                        {/* User Header Info */}
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span 
                            className={cn(
                              "text-sm font-bold text-foreground truncate",
                              !isSystem && group.userId !== 'anonymous' && "cursor-pointer hover:underline hover:text-primary"
                            )}
                            onClick={() => !isSystem && group.userId !== 'anonymous' && onViewUser?.(group.userId)}
                          >
                            {name}
                          </span>
                          {!isSystem && group.userId !== 'anonymous' && (
                            <span 
                              className="text-xs text-muted-foreground truncate cursor-pointer hover:underline"
                              onClick={() => onViewUser?.(group.userId)}
                            >
                              @{username}
                            </span>
                          )}
                          {isServer && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold uppercase tracking-wider shrink-0">
                              Server
                            </span>
                          )}
                          {!isServer && isSystem && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 font-bold uppercase tracking-wider shrink-0">
                              System
                            </span>
                          )}
                        </div>

                        {/* Activities Sub-list */}
                        <div className="mt-3 space-y-2.5">
                          {visibleItems.map((activity) => {
                            const Icon = getEventIcon(activity.event)
                            const iconColor = getIconColorClass(activity.event)
                            const timeLabel = formatActivityDate(activity.timestamp)
                            const tooltip = `${activity.event} — @${username}`

                            return (
                              <div
                                key={activity.id}
                                className="flex items-center justify-between gap-4 py-1 text-xs text-muted-foreground border-b border-zinc-800/10 last:border-b-0 hover:text-foreground transition-colors"
                              >
                                {/* Left Side: Icon + Event Title & Details */}
                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span
                                        className={cn(
                                          "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border shadow-sm",
                                          iconColor
                                        )}
                                      >
                                        <Icon className="h-3.5 w-3.5" />
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent
                                      side="top"
                                      sideOffset={4}
                                      className="bg-popover text-popover-foreground z-50 max-w-xs overflow-hidden rounded border px-2 py-1 text-[10px] shadow"
                                    >
                                      {tooltip}
                                    </TooltipContent>
                                  </Tooltip>

                                  <div className="flex items-baseline gap-1.5 min-w-0">
                                    <span className="font-semibold text-sm text-foreground truncate shrink-0">
                                      {activity.event}
                                    </span>
                                    {activity.details && (
                                      <>
                                        <span className="text-muted-foreground/30 shrink-0">•</span>
                                        {activity.tmdbId ? (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              onViewContent?.(activity.tmdbId!, activity.mediaType || "movie");
                                            }}
                                            className="text-primary hover:underline hover:text-primary/80 font-medium cursor-pointer truncate text-xs text-left"
                                            title="View Content Details"
                                          >
                                            {activity.details}
                                          </button>
                                        ) : (
                                          <span className="truncate text-xs text-muted-foreground/80">{activity.details}</span>
                                        )}
                                      </>
                                    )}
                                  </div>
                                </div>

                                {/* Right Side: Time Label */}
                                <span className="font-mono text-[10px] text-muted-foreground/60 shrink-0 text-right">
                                  {timeLabel}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Right side: Accordion Toggle & Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      {group.items.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-[10px] font-semibold text-muted-foreground hover:bg-black/5 hover:text-foreground cursor-pointer shrink-0 border border-border/30"
                          onClick={() => toggleGroup(group.id)}
                        >
                          {isExpanded ? (
                            <span className="flex items-center gap-1">Hide <ChevronUp size={11} /></span>
                          ) : (
                            <span className="flex items-center gap-1">+{group.items.length - 1} more <ChevronDown size={11} /></span>
                          )}
                        </Button>
                      )}

                      {!isSystem && group.userId !== "anonymous" && (
                        <div className="flex items-center gap-1">
                          {onViewUser && (
                            <Button
                              variant="outline"
                              size="icon"
                              className="size-7 bg-background"
                              onClick={() => onViewUser(group.userId)}
                              title="Preview User Card"
                            >
                              <Eye size={12} />
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-7 bg-background"
                            asChild
                            title="View PostHog Profile"
                          >
                            <a
                              href={`https://us.posthog.com/person/${group.userId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <BarChart2 size={12} />
                            </a>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </TooltipProvider>
      </div>
    )
  }
)

ActivityAwards.displayName = "ActivityAwards"

export { ActivityAwards }
export type { ActivityAwardsProps }

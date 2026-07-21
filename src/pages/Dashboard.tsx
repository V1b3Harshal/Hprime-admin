import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Activity, AlertCircle, PlayCircle, Clock, ServerOff, UserX, AlertTriangle, CheckCircle2, Trophy, User, Eye, BarChart2, Ban, LogOut, ChevronsUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, RotateCw, Film, Tv, X, Shield, Star, Calendar } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import { api } from '../lib/api';
import { LeaderboardCard } from '../components/ui/leaderboard-card';
import { ActivityAwards } from '../components/ui/activity-awards';
import { cn } from '../lib/utils';

interface AnalyticsData {
  liveWatchers: number;
  topContent: { tmdb_id: string; views: number }[];
  liveFeed: { event: string; distinct_id: string; timestamp: string; tmdb_id?: string; media_type?: string; person_name?: string; person_username?: string; person_avatar?: string; media_title?: string; details?: string }[];
  deadContent: { movie: string; started: number; confirmed: number; success_rate: number }[];
  newTopContent: { movie: string; started: number; confirmed: number; success_rate: number }[];
  worstProviders: { provider: string; attempts: number; confirmed: number; success_rate: number }[];
  topProviders: { provider: string; attempts: number; confirmed: number; success_rate: number }[];
  deadUsers: { user: string; name?: string; username?: string; avatar?: string; started: number; confirmed: number; success_rate: number }[];
  topUsers: { user: string; name?: string; username?: string; confirmed: number }[];
  explorers: { user: string; avatar?: string; name?: string; username?: string; pageviews: number }[];
}

export const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingState>([{ id: 'pageviews', desc: true }]);

  // Content Preview States
  const [previewMedia, setPreviewMedia] = useState<{ tmdbId: number; mediaType: string } | null>(null);
  const [previewDetails, setPreviewDetails] = useState<any | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isBanned, setIsBanned] = useState(false);
  const [isTogglingBan, setIsTogglingBan] = useState(false);

  // User Preview States
  const [previewUser, setPreviewUser] = useState<string | null>(null);
  const [previewUserDetails, setPreviewUserDetails] = useState<any | null>(null);
  const [isPreviewUserLoading, setIsPreviewUserLoading] = useState(false);
  const [isPreviewUserBanned, setIsPreviewUserBanned] = useState(false);
  const [isTogglingUserBan, setIsTogglingUserBan] = useState(false);
  const [isRevokingUserSessions, setIsRevokingUserSessions] = useState(false);

  const loadPreviewDetails = useCallback(async (tmdbId: number, mediaType: string) => {
    setIsPreviewLoading(true);
    setPreviewDetails(null);
    try {
      const proxyUrl = `https://content-proxy.v1b3-content.workers.dev/${mediaType}/${tmdbId}?admin_key=V1B3_ADMIN_BYPASS_TOKEN_2026`;
      const res = await fetch(proxyUrl);
      if (res.ok) {
        const data = await res.json();
        setPreviewDetails(data.data || data);
      }
      
      const { data: blacklist } = await api.fetch('/v1/admin/moderation/blacklist');
      const banned = (blacklist || []).some((b: any) => String(b.tmdb_id) === String(tmdbId));
      setIsBanned(banned);
    } catch (err) {
      console.error("Failed to load content details:", err);
    } finally {
      setIsPreviewLoading(false);
    }
  }, []);

  const loadPreviewUserDetails = useCallback(async (userId: string) => {
    setIsPreviewUserLoading(true);
    setPreviewUserDetails(null);
    try {
      const res = await api.fetch(`/v1/admin/users/${userId}`);
      if (res && res.data && res.data.profile) {
        setPreviewUserDetails(res.data.profile);
        setIsPreviewUserBanned(res.data.profile.banned || false);
      } else if (res && res.data) {
        setPreviewUserDetails(res.data);
        setIsPreviewUserBanned(res.data.banned || false);
      }
    } catch (err) {
      console.error("Failed to load user details:", err);
    } finally {
      setIsPreviewUserLoading(false);
    }
  }, []);

  useEffect(() => {
    if (previewMedia) {
      loadPreviewDetails(previewMedia.tmdbId, previewMedia.mediaType);
    }
  }, [previewMedia, loadPreviewDetails]);

  useEffect(() => {
    if (previewUser) {
      loadPreviewUserDetails(previewUser);
    }
  }, [previewUser, loadPreviewUserDetails]);

  const handleModalBanToggle = async () => {
    if (!previewDetails) return;
    setIsTogglingBan(true);
    try {
      if (isBanned) {
        await api.fetch(`/v1/admin/moderation/blacklist/${previewDetails.id}`, { method: 'DELETE' });
        setIsBanned(false);
        alert('Content unbanned successfully');
      } else {
        await api.fetch('/v1/admin/moderation/blacklist', {
          method: 'POST',
          body: JSON.stringify({
            tmdb_id: previewDetails.id,
            media_type: previewMedia?.mediaType || 'movie',
            reason: 'Banned from Live Activity Modal',
            title: previewDetails.title || previewDetails.name,
            release_date: previewDetails.releaseDate || previewDetails.firstAirDate
          })
        });
        setIsBanned(true);
        alert('Content banned successfully');
      }
    } catch (err) {
      console.error("Failed to toggle ban:", err);
      alert('Operation failed');
    } finally {
      setIsTogglingBan(false);
    }
  };

  const handleUserBanToggle = async () => {
    if (!previewUser || !previewUserDetails) return;
    setIsTogglingUserBan(true);
    try {
      const newBannedStatus = !isPreviewUserBanned;
      await api.fetch(`/v1/admin/users/${previewUser}/ban`, {
        method: 'POST',
        body: JSON.stringify({ banned: newBannedStatus, reason: 'Toggled from User Card Modal' })
      });
      setIsPreviewUserBanned(newBannedStatus);
      setPreviewUserDetails((prev: any) => prev ? { ...prev, banned: newBannedStatus } : null);
      alert(`User ${newBannedStatus ? 'banned' : 'unbanned'} successfully`);
      fetchAnalytics(false);
    } catch (err) {
      console.error("Failed to toggle user ban:", err);
      alert('Operation failed');
    } finally {
      setIsTogglingUserBan(false);
    }
  };

  const handleUserForceLogout = async () => {
    if (!previewUser) return;
    if (!confirm('Force logout this user from all devices?')) return;
    setIsRevokingUserSessions(true);
    try {
      await api.fetch(`/v1/admin/users/${previewUser}/revoke-sessions`, {
        method: 'POST'
      });
      alert('Sessions revoked successfully');
    } catch (err) {
      console.error("Failed to revoke sessions:", err);
      alert('Operation failed');
    } finally {
      setIsRevokingUserSessions(false);
    }
  };

  const fetchAnalytics = useCallback(async (showFullLoading = false) => {
    if (showFullLoading) {
      setLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setError(null);
    try {
      const WORKER_URL = import.meta.env.VITE_WORKER_URL || 'https://behavioral-engine.v1b3-content.workers.dev';
      const WEBHOOK_SECRET = import.meta.env.VITE_WEBHOOK_SECRET;

      const res = await fetch(`${WORKER_URL}/admin/analytics/dashboard?_cb=${Date.now()}`, {
        headers: {
          'Authorization': `Bearer ${WEBHOOK_SECRET}`,
          'Content-Type': 'application/json'
        }
      });

      if (!res.ok) {
        throw new Error('Failed to fetch analytics from PostHog');
      }

      const json = await res.json();
      if (json.error) throw new Error(json.error);
      
      setData(json);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const providerPodiumRankings = useMemo(() => {
    if (!data || !data.topProviders) return [];
    return data.topProviders.slice(0, 3).map((p, i) => ({
      userId: p.provider,
      userName: p.provider,
      rank: i + 1,
      value: p.success_rate
    }));
  }, [data]);

  const providerRankings = useMemo(() => {
    if (!data || !data.topProviders) return [];
    return data.topProviders.map((p, i) => ({
      userId: p.provider,
      userName: p.provider,
      byline: `${p.confirmed}/${p.attempts} successful plays`,
      rank: i + 1,
      value: p.success_rate,
      displayed: true
    }));
  }, [data]);

  const liveActivities = useMemo(() => {
    if (!data || !data.liveFeed) return [];
    return data.liveFeed.map((f, i) => {
      const isSystem = f.distinct_id === 'anonymous' || f.distinct_id === 'system' || f.event === 'server_started' || f.event === 'server_listening';
      return {
        id: `${f.distinct_id}-${f.timestamp}-${i}`,
        event: f.event,
        userId: f.distinct_id,
        userName: isSystem ? 'System' : (f.person_name || 'User'),
        userUsername: isSystem ? 'system' : (f.person_username || f.distinct_id.substring(0, 8)),
        userAvatar: isSystem ? undefined : f.person_avatar,
        timestamp: f.timestamp,
        details: f.details || (f.media_title ? f.media_title : (f.tmdb_id ? `TMDB: ${f.tmdb_id}` : undefined)),
        systemEvent: isSystem,
        tmdbId: f.tmdb_id ? Number(f.tmdb_id) : undefined,
        mediaType: f.media_type || (f.event === 'Changed Season' ? 'tv' : 'movie')
      };
    });
  }, [data]);

  const toggleBan = async (id: string) => {
    if (!confirm(`Are you sure you want to ban this user?`)) return;
    try {
      await api.fetch(`/v1/admin/users/${id}/ban`, {
        method: 'POST',
        body: JSON.stringify({ banned: true, reason: 'Banned from Dashboard' })
      });
      alert('User banned successfully');
    } catch {
      alert('Failed to ban user');
    }
  };

  const forceLogout = async (id: string) => {
    if (!confirm('Force logout this user from all devices?')) return;
    try {
      await api.fetch(`/v1/admin/users/${id}/revoke-sessions`, { method: 'POST' });
      alert('Sessions revoked');
    } catch {
      alert('Failed to revoke sessions');
    }
  };

  const columns = useMemo<ColumnDef<AnalyticsData['explorers'][number]>[]>(() => [
    {
      accessorKey: "user",
      header: "User",
      cell: ({ row }) => {
        const u = row.original;
        return (
          <div className="flex items-center gap-3">
            <Avatar className="size-8 border">
              <AvatarImage src={u.avatar} alt="Avatar" />
              <AvatarFallback><User size={14} className="text-muted-foreground" /></AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-semibold text-sm">{u.name || 'Unknown'}</span>
              <span className="text-xs text-muted-foreground">@{u.username || u.user.substring(0,8)}</span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "pageviews",
      header: ({ column }) => (
        <Button variant="ghost" className="h-auto p-0 font-medium text-xs hover:bg-transparent" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Views <ChevronsUpDown className="ml-1 size-3" />
        </Button>
      ),
      cell: ({ row }) => <span className="font-bold">{row.original.pageviews}</span>,
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const u = row.original;
        return (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="icon" className="size-8" onClick={() => navigate('/users/' + u.user)} title="View User Details">
              <Eye size={14} />
            </Button>
            <Button variant="outline" size="icon" className="size-8" asChild title="View PostHog Analytics">
              <a href={`https://us.posthog.com/person/${u.user}`} target="_blank" rel="noopener noreferrer">
                <BarChart2 size={14} />
              </a>
            </Button>
            <Button variant="outline" size="icon" className="size-8 hover:bg-destructive hover:text-destructive-foreground" onClick={() => toggleBan(u.user)} title="Ban User">
              <Ban size={14} />
            </Button>
            <Button variant="outline" size="icon" className="size-8" onClick={() => forceLogout(u.user)} title="Force Logout">
              <LogOut size={14} />
            </Button>
          </div>
        );
      },
    },
  ], [navigate]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: data?.explorers || [],
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  });

  useEffect(() => {
    fetchAnalytics(true);
    
    // Auto refresh every 15 seconds, but only when the tab is visible/active
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchAnalytics(false);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchAnalytics]);

  if (loading) return <div className="p-6 text-muted-foreground flex items-center justify-center h-[50vh]"><Activity className="animate-spin mr-2" /> Loading PostHog Live Analytics...</div>;
  if (error) return <div className="p-6 text-red-500">Error loading dashboard: {error}</div>;
  if (!data) return null;

  return (
    <div className="flex flex-col gap-4 p-4 lg:p-6 pb-20 w-full max-w-none">
      {/* Top row (Telemetry & KPIs side-by-side) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* PostHog Redirect Card */}
        <Card className="p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-primary" />
              <p className="text-sm font-semibold text-foreground">Telemetry Console</p>
            </div>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              Open the PostHog Console securely to view active sessions, recordings, funnels, and retention charts.
            </p>
          </div>
          <Button asChild size="sm" className="w-full mt-3 cursor-pointer">
            <a href="https://us.posthog.com" target="_blank" rel="noopener noreferrer" className="gap-1.5">
              Open PostHog Console
              <Eye className="size-4" />
            </a>
          </Button>
        </Card>

        {/* Live Watchers */}
        <Card className="p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-muted-foreground">Live Watchers</p>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-bold mt-4">{data.liveWatchers}</div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Active in last 15 minutes</p>
        </Card>

        {/* System Health */}
        <Card className="p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-muted-foreground">System Health</p>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-3xl font-bold text-green-500 mt-4">100%</div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">No errors tracked</p>
        </Card>
      </div>

      {/* Metrics Tables Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Top Content (Reliable) */}
        <Card className="p-4 gap-3 flex flex-col justify-between">
          <div>
            <CardHeader className="p-0 gap-1">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground"><CheckCircle2 className="w-4 h-4 text-green-500" /> Top Content</CardTitle>
              <CardDescription className="text-xs">Most watched titles with high success rates</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-3">
              <div className="overflow-y-auto h-[195px] border rounded-md scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent bg-muted/50 sticky top-0 bg-card z-10">
                      <TableHead className="h-8 px-2.5 w-[55%]">
                        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                          <Film className="w-3.5 h-3.5" /> Title
                        </span>
                      </TableHead>
                      <TableHead className="h-8 px-2.5 text-right w-[20%]">
                        <span className="flex items-center justify-end gap-1 text-xs font-semibold text-muted-foreground" title="Plays">
                          <PlayCircle className="w-3.5 h-3.5" />
                        </span>
                      </TableHead>
                      <TableHead className="h-8 px-2.5 text-right w-[25%]">
                        <span className="text-xs font-bold text-muted-foreground">%</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data.newTopContent || []).map((c, i) => (
                      <TableRow key={i} className="border-b last:border-0 hover:bg-muted/30">
                        <TableCell className="py-2 px-2.5 text-xs font-medium truncate max-w-[110px]" title={c.movie}>
                          {c.movie || 'Unknown'}
                        </TableCell>
                        <TableCell className="py-2 px-2.5 text-right text-xs font-semibold">{c.started}</TableCell>
                        <TableCell className="py-2 px-2.5 text-right text-xs font-bold text-green-500">{c.success_rate}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </div>
        </Card>

        {/* Dead Content (Failing) */}
        <Card className="p-4 gap-3 flex flex-col justify-between">
          <div>
            <CardHeader className="p-0 gap-1">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground"><AlertTriangle className="w-4 h-4 text-red-500" /> Dead Content</CardTitle>
              <CardDescription className="text-xs">Titles failing to play for users</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-3">
              <div className="overflow-y-auto h-[195px] border rounded-md scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent bg-muted/50 sticky top-0 bg-card z-10">
                      <TableHead className="h-8 px-2.5 w-[55%]">
                        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                          <Film className="w-3.5 h-3.5" /> Title
                        </span>
                      </TableHead>
                      <TableHead className="h-8 px-2.5 text-right w-[20%]">
                        <span className="flex items-center justify-end gap-1 text-xs font-semibold text-muted-foreground" title="Plays">
                          <PlayCircle className="w-3.5 h-3.5" />
                        </span>
                      </TableHead>
                      <TableHead className="h-8 px-2.5 text-right w-[25%]">
                        <span className="text-xs font-bold text-muted-foreground">%</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data.deadContent || []).map((c, i) => (
                      <TableRow key={i} className="border-b last:border-0 hover:bg-muted/30">
                        <TableCell className="py-2 px-2.5 text-xs font-medium truncate max-w-[110px]" title={c.movie}>
                          {c.movie || 'Unknown'}
                        </TableCell>
                        <TableCell className="py-2 px-2.5 text-right text-xs font-semibold">{c.started}</TableCell>
                        <TableCell className="py-2 px-2.5 text-right text-xs font-bold text-red-500">{c.success_rate}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </div>
        </Card>

        {/* Provider Reliability Leaderboard */}
        <LeaderboardCard
          title="Provider Leaderboard"
          podiumRankings={[]}
          rankings={providerRankings}
          formatValue={(v) => `${v}%`}
          className="p-4 gap-3 flex flex-col justify-between"
        />

        {/* Struggling Users */}
        <Card className="p-4 gap-3 flex flex-col justify-between">
          <div>
            <CardHeader className="p-0 gap-1">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground"><UserX className="w-4 h-4 text-red-500" /> Struggling Users</CardTitle>
              <CardDescription className="text-xs">Users experiencing playback failures</CardDescription>
            </CardHeader>
            <CardContent className="p-0 mt-3">
              <div className="overflow-y-auto h-[195px] border rounded-md scrollbar-thin">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent bg-muted/50 sticky top-0 bg-card z-10">
                      <TableHead className="h-8 px-2.5 w-[55%]">
                        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                          <User className="w-3.5 h-3.5" /> User
                        </span>
                      </TableHead>
                      <TableHead className="h-8 px-2.5 text-right w-[20%]">
                        <span className="flex items-center justify-end gap-1 text-xs font-semibold text-muted-foreground" title="Plays">
                          <PlayCircle className="w-3.5 h-3.5" />
                        </span>
                      </TableHead>
                      <TableHead className="h-8 px-2.5 text-right w-[25%]">
                        <span className="text-xs font-bold text-muted-foreground">%</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data.deadUsers || []).map((u, i) => {
                      const displayName = u.name || (u.username ? `@${u.username}` : `${u.user.substring(0, 8)}...`);
                      return (
                        <TableRow key={i} className="border-b last:border-0 hover:bg-muted/30">
                          <TableCell className="py-2 px-2.5">
                            <div className="flex items-center gap-2">
                              <Avatar className="size-6 border shrink-0">
                                <AvatarImage src={u.avatar} alt="Avatar" />
                                <AvatarFallback><User size={12} className="text-muted-foreground" /></AvatarFallback>
                              </Avatar>
                              <span className="font-semibold text-xs truncate max-w-[95px]" title={displayName}>
                                {displayName}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-2 px-2.5 text-right text-xs font-semibold">{u.started}</TableCell>
                          <TableCell className="py-2 px-2.5 text-right text-xs font-bold text-red-500">{u.success_rate}%</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>

      {/* Live Activity & User Engagement Row */}
      <div className="grid gap-4 md:grid-cols-2 mt-4">
        <Card className="flex flex-col relative overflow-hidden">
          <CardHeader className="border-b bg-muted/10 pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  Live Activity Feed
                </CardTitle>
                <CardDescription>Real-time events from watchers and systems</CardDescription>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md bg-background border shadow-sm cursor-pointer hover:bg-muted"
                onClick={() => fetchAnalytics(false)}
                disabled={isRefreshing}
                title="Refresh Feed"
              >
                <RotateCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-hidden relative">
            <div className="flex-1 overflow-y-auto max-h-[500px]">
              <ActivityAwards 
                activities={liveActivities} 
                onViewUser={(id) => setPreviewUser(id)}
                onViewContent={(tmdbId, mediaType) => setPreviewMedia({ tmdbId, mediaType })}
                className="border-0 shadow-none rounded-none" 
              />
            </div>

            {previewMedia && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/15 p-3 animate-in fade-in duration-100">
                <div className="bg-background border border-border rounded-xl shadow-xl w-full max-w-[240px] aspect-[2/3] overflow-hidden relative flex flex-col animate-in zoom-in-95 duration-100 text-left">
                  
                  {/* Poster Background */}
                  <div className="absolute inset-0 bg-muted">
                    {previewDetails?.posterPath ? (
                      <img 
                        src={`https://image.tmdb.org/t/p/w300${previewDetails.posterPath}`} 
                        alt={previewDetails.title || previewDetails.name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-1 bg-zinc-900">
                        {previewMedia.mediaType === 'tv' ? <Tv className="h-8 w-8 text-zinc-700" /> : <Film className="h-8 w-8 text-zinc-700" />}
                        <span className="text-[8px] uppercase font-bold text-zinc-600">No Cover</span>
                      </div>
                    )}
                  </div>

                  {/* Top Floating items: Left (Status Badge), Right (Action Buttons Row) */}
                  <div className="absolute top-2 inset-x-2 flex items-center justify-between z-20">
                    {previewDetails && (
                      <div className={cn(
                        "px-2 py-0.5 rounded-full text-[9px] font-bold text-white border flex items-center gap-1 shadow-md bg-black/60 backdrop-blur-[2px]",
                        isBanned ? "border-destructive/30" : "border-emerald-500/30"
                      )}>
                        <span className={cn("h-1.5 w-1.5 rounded-full", isBanned ? 'bg-destructive animate-pulse' : 'bg-emerald-500')} />
                        {isBanned ? 'Banned' : 'Active'}
                      </div>
                    )}

                    <div className="flex items-center gap-1">
                      {previewDetails && (
                        <>
                          <Button 
                            onClick={handleModalBanToggle} 
                            variant="ghost" 
                            size="icon"
                            disabled={isTogglingBan}
                            className={cn(
                              "h-6 w-6 rounded-full bg-black/60 hover:bg-black/80 border-0 cursor-pointer shadow-sm",
                              isBanned ? "text-destructive" : "text-white hover:text-white"
                            )}
                            title={isBanned ? 'Unban Content' : 'Ban Content'}
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 rounded-full bg-black/60 hover:bg-black/80 text-white hover:text-white border-0 cursor-pointer shadow-sm"
                            onClick={() => {
                              setPreviewMedia(null);
                              navigate(`/moderation?q=${encodeURIComponent(previewDetails.title || previewDetails.name || '')}`);
                            }}
                            title="Moderate Content"
                          >
                            <Shield className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}

                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => setPreviewMedia(null)} 
                        className="h-6 w-6 rounded-full bg-black/60 hover:bg-black/80 text-white hover:text-white border-0 cursor-pointer shadow-sm"
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Details Overlay on Poster (Gradient bottom) */}
                  {isPreviewLoading ? (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-zinc-300 gap-1.5 z-10">
                      <Activity className="animate-spin h-4 w-4 text-primary" />
                      <span className="text-[10px] font-medium">Loading details...</span>
                    </div>
                  ) : previewDetails ? (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/85 to-transparent pt-24 p-3.5 flex flex-col justify-end text-white z-10">
                      <div className="space-y-1">
                        {/* Title */}
                        <h4 className="text-sm font-bold text-white leading-tight drop-shadow">
                          {previewDetails.title || previewDetails.name}
                        </h4>

                        {/* Year, Rating, and Type Badge */}
                        <div className="flex items-center gap-2 text-[11px] text-zinc-300 font-semibold drop-shadow">
                          <span className="flex items-center gap-0.5">
                            <Calendar className="h-3 w-3 text-zinc-400" />
                            {(previewDetails.releaseDate || previewDetails.firstAirDate || 'N/A').split('-')[0]}
                          </span>
                          {previewDetails.voteAverage > 0 && (
                            <span className="flex items-center gap-0.5 text-yellow-500">
                              <Star className="h-3 w-3 fill-current" />
                              {previewDetails.voteAverage.toFixed(1)}
                            </span>
                          )}
                          <span>•</span>
                          <span className="capitalize text-zinc-300 text-[10px]">
                            {previewMedia.mediaType === 'tv' ? 'TV' : 'Movie'}
                          </span>
                        </div>

                        {/* Description (Overview) */}
                        <p className="text-[11px] text-zinc-200/90 leading-relaxed line-clamp-4 mt-1.5 drop-shadow">
                          {previewDetails.overview || 'No overview available.'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-zinc-400 z-10 text-xs">
                      Failed to load details.
                    </div>
                  )}
                </div>
              </div>
            )}

            {previewUser && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-in fade-in duration-100">
                <div className="bg-background/95 backdrop-blur-md border border-border/80 rounded-2xl shadow-2xl w-full max-w-[260px] overflow-hidden relative flex flex-col p-5 animate-in zoom-in-95 duration-100 text-center items-center">
                  
                  {/* Close button */}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => {
                      setPreviewUser(null);
                      setPreviewUserDetails(null);
                    }} 
                    className="absolute top-2 right-2 h-7 w-7 rounded-full bg-muted/40 hover:bg-muted/80 text-foreground cursor-pointer shadow-sm border border-border/20"
                  >
                    <X className="h-4 w-4" />
                  </Button>

                  {isPreviewUserLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
                      <Activity className="animate-spin h-5 w-5 text-primary" />
                      <span className="text-xs font-semibold animate-pulse">Loading user...</span>
                    </div>
                  ) : previewUserDetails ? (
                    <div className="w-full flex flex-col items-center mt-2 space-y-4">
                      {/* Avatar */}
                      <div className="relative">
                        <Avatar className="size-20 border-2 border-primary/20 shadow-md">
                          <AvatarImage src={previewUserDetails.avatar} alt={previewUserDetails.display_name} />
                          <AvatarFallback className="bg-zinc-800 text-zinc-400 text-2xl font-semibold">
                            {(previewUserDetails.display_name || 'U')[0].toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {/* Banned status indicator on avatar */}
                        <div className={cn(
                          "absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[8px] font-bold text-white border flex items-center gap-0.5 shadow-md",
                          isPreviewUserBanned ? "bg-destructive border-destructive/30" : "bg-emerald-500 border-emerald-500/30"
                        )}>
                          {isPreviewUserBanned ? 'Banned' : 'Active'}
                        </div>
                      </div>

                      {/* User Info */}
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-foreground leading-tight">
                          {previewUserDetails.display_name || 'No Name'}
                        </h4>
                        <p className="text-xs text-muted-foreground font-mono">
                          @{previewUserDetails.username || previewUserDetails.user_id?.substring(0, 8) || 'unknown'}
                        </p>
                        {previewUserDetails.email && (
                          <p className="text-xs text-muted-foreground/85 mt-1 truncate max-w-[210px]" title={previewUserDetails.email}>
                            {previewUserDetails.email}
                          </p>
                        )}
                      </div>

                      <div className="w-full border-t border-border/50 my-1" />

                      {/* Action Buttons Row */}
                      <div className="flex items-center justify-center gap-2.5 w-full">
                        {/* Ban / Unban */}
                        <Button
                          variant={isPreviewUserBanned ? "outline" : "destructive"}
                          size="sm"
                          disabled={isTogglingUserBan}
                          onClick={handleUserBanToggle}
                          className="flex-1 h-9 gap-1.5 text-xs font-semibold border"
                          title={isPreviewUserBanned ? "Unban User" : "Ban User"}
                        >
                          {isPreviewUserBanned ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Unban
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" />
                              Ban
                            </>
                          )}
                        </Button>

                        {/* Force Logout */}
                        <Button
                          variant="outline"
                          size="icon"
                          disabled={isRevokingUserSessions}
                          onClick={handleUserForceLogout}
                          className="h-9 w-9 border hover:bg-muted shrink-0"
                          title="Force Logout / Revoke Sessions"
                        >
                          <LogOut className="h-4 w-4" />
                        </Button>

                        {/* View Full Profile */}
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            setPreviewUser(null);
                            setPreviewUserDetails(null);
                            navigate(`/users/${previewUserDetails.user_id}`);
                          }}
                          className="h-9 w-9 border hover:bg-muted shrink-0 text-primary"
                          title="View Full Profile Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 text-xs text-muted-foreground">
                      Failed to load user details.
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2"><Trophy className="w-5 h-5 text-yellow-500" /> User Engagement</CardTitle>
                <CardDescription>All-time explorers and pageview activity</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto border rounded-md">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id} className="hover:bg-transparent bg-muted/50">
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id} className="text-xs font-medium text-muted-foreground h-10 whitespace-nowrap">
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id} className="border-b last:border-0 hover:bg-muted/30">
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id} className="py-2 whitespace-nowrap">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                        No explorer data found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                Showing {table.getRowModel().rows.length} users
              </div>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="size-8" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
                  <ChevronsLeft className="size-4" />
                </Button>
                <Button variant="outline" size="icon" className="size-8" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                  <ChevronLeft className="size-4" />
                </Button>
                <span className="px-2 text-sm tabular-nums">
                  {table.getState().pagination.pageIndex + 1} / {table.getPageCount() || 1}
                </span>
                <Button variant="outline" size="icon" className="size-8" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                  <ChevronRight className="size-4" />
                </Button>
                <Button variant="outline" size="icon" className="size-8" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
                  <ChevronsRight className="size-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  );
};

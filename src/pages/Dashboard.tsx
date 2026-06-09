import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Activity, AlertCircle, PlayCircle, Clock, ServerOff, UserX, AlertTriangle, CheckCircle2, Trophy, Ghost, User, Eye, BarChart2, Ban, LogOut, ChevronsUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import { api } from '../lib/api';

interface AnalyticsData {
  liveWatchers: number;
  topContent: { tmdb_id: string; views: number }[];
  liveFeed: { event: string; distinct_id: string; timestamp: string; tmdb_id?: string; person_name?: string; person_username?: string; person_avatar?: string }[];
  deadContent: { movie: string; started: number; confirmed: number; success_rate: number }[];
  newTopContent: { movie: string; started: number; confirmed: number; success_rate: number }[];
  worstProviders: { provider: string; attempts: number; confirmed: number; success_rate: number }[];
  topProviders: { provider: string; attempts: number; confirmed: number; success_rate: number }[];
  deadUsers: { user: string; name?: string; username?: string; started: number; confirmed: number; success_rate: number }[];
  topUsers: { user: string; name?: string; username?: string; confirmed: number }[];
  explorers: { user: string; avatar?: string; name?: string; username?: string; pageviews: number }[];
}

export const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingState>([{ id: 'pageviews', desc: true }]);

  const toggleBan = async (id: string) => {
    if (!confirm(`Are you sure you want to ban this user?`)) return;
    try {
      await api.fetch(`/v1/admin/users/${id}/ban`, {
        method: 'POST',
        body: JSON.stringify({ banned: true, reason: 'Banned from Dashboard' })
      });
      alert('User banned successfully');
    } catch (err) {
      alert('Failed to ban user');
    }
  };

  const forceLogout = async (id: string) => {
    if (!confirm('Force logout this user from all devices?')) return;
    try {
      await api.fetch(`/v1/admin/users/${id}/revoke-sessions`, { method: 'POST' });
      alert('Sessions revoked');
    } catch (err) {
      alert('Failed to revoke sessions');
    }
  };

  const columns = useMemo<ColumnDef<any>[]>(() => [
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
    const fetchAnalytics = async () => {
      try {
        const WORKER_URL = import.meta.env.VITE_WORKER_URL || 'https://behavioral-engine.v1b3-content.workers.dev';
        const WEBHOOK_SECRET = import.meta.env.VITE_WEBHOOK_SECRET;

        const res = await fetch(`${WORKER_URL}/admin/analytics/dashboard`, {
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
      } catch (err: any) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
    
    // Refresh every 60 seconds
    const interval = setInterval(fetchAnalytics, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="p-6 text-muted-foreground flex items-center justify-center h-[50vh]"><Activity className="animate-spin mr-2" /> Loading PostHog Live Analytics...</div>;
  if (error) return <div className="p-6 text-red-500">Error loading dashboard: {error}</div>;
  if (!data) return null;

  const dashboardUrl = import.meta.env.VITE_POSTHOG_SHARED_DASHBOARD_URL;

  return (
    <div className="flex flex-col gap-6 p-6 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">System Analytics</h1>
        <p className="text-muted-foreground flex items-center gap-2">
          <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">LIVE</Badge>
          Real-time telemetry powered by PostHog
        </p>
      </div>

      {/* PostHog Iframe */}
      {dashboardUrl && (
        <div className="w-full h-[600px] mb-2">
          <iframe
            src={dashboardUrl}
            className="w-full h-full border-none rounded-xl shadow-sm bg-background"
            title="PostHog Analytics Dashboard"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-popups"
          />
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">Live Watchers</p>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">{data.liveWatchers}</div>
            <p className="text-xs text-muted-foreground">Active in last 15 minutes</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">System Health</p>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold text-green-500">100%</div>
            <p className="text-xs text-muted-foreground">No errors tracked</p>
          </CardContent>
        </Card>
      </div>

      {/* Content Health Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-500" /> Top Content (Reliable)</CardTitle>
            <CardDescription>Most watched titles with the highest success rates</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Movie</TableHead>
                  <TableHead>Attempts</TableHead>
                  <TableHead>Success Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(data.newTopContent || []).map((c, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{c.movie || 'Unknown'}</TableCell>
                    <TableCell>{c.started}</TableCell>
                    <TableCell className="text-green-500">{c.success_rate}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-500" /> Dead Content (Failing)</CardTitle>
            <CardDescription>Titles failing to play for users</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Movie</TableHead>
                  <TableHead>Attempts</TableHead>
                  <TableHead>Success Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(data.deadContent || []).map((c, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{c.movie || 'Unknown'}</TableCell>
                    <TableCell>{c.started}</TableCell>
                    <TableCell className="text-red-500">{c.success_rate}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Provider & User Health Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ServerOff className="w-5 h-5 text-orange-500" /> Provider Reliability</CardTitle>
            <CardDescription>Worst performing providers right now</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Attempts</TableHead>
                  <TableHead>Success Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(data.worstProviders || []).map((p, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{p.provider}</TableCell>
                    <TableCell>{p.attempts}</TableCell>
                    <TableCell className={p.success_rate < 50 ? 'text-red-500 font-bold' : 'text-orange-500'}>
                      {p.success_rate}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserX className="w-5 h-5 text-red-500" /> Struggling Users</CardTitle>
            <CardDescription>Users who are experiencing playback failures</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User ID</TableHead>
                  <TableHead>Attempts</TableHead>
                  <TableHead>Success Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(data.deadUsers || []).map((u, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium text-xs">
                      {u.name ? `${u.name} (@${u.username || u.user.substring(0,8)})` : `${u.user.substring(0,12)}...`}
                    </TableCell>
                    <TableCell>{u.started}</TableCell>
                    <TableCell className="text-red-500">{u.success_rate}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Live Activity & User Engagement Row */}
      <div className="grid gap-4 md:grid-cols-2 mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-muted-foreground" />
              Live Activity Feed
            </CardTitle>
            <CardDescription>Latest telemetry events arriving in PostHog</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.liveFeed.map((feedItem, index) => (
                <div key={index} className="flex items-center justify-between border-b border-border/50 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${feedItem.event === 'Playback Confirmed' || feedItem.event === 'Started Playback' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'}`}>
                      {feedItem.event === 'Playback Confirmed' || feedItem.event === 'Started Playback' ? <PlayCircle className="h-4 w-4" /> : <Activity className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{feedItem.event}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {feedItem.person_avatar ? (
                          <img src={feedItem.person_avatar} alt="Avatar" className="w-4 h-4 rounded-full object-cover" />
                        ) : (
                          <div className="w-4 h-4 rounded-full bg-zinc-800 flex items-center justify-center">
                            <UserX className="w-3 h-3 text-zinc-500" />
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground">
                           {feedItem.person_name ? `${feedItem.person_name} (@${feedItem.person_username || feedItem.distinct_id.substring(0,8)})` : `User: ${feedItem.distinct_id.substring(0,8)}...`}
                           {feedItem.tmdb_id ? ` • TMDB: ${feedItem.tmdb_id}` : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(feedItem.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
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

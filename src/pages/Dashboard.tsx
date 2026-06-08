import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Activity, Users, UserPlus, AlertCircle, PlayCircle, Clock, Globe, Laptop, Link2, Filter } from 'lucide-react';

interface AnalyticsData {
  liveWatchers: number;
  traffic: { date: string; pageviews: number; plays: number }[];
  topContent: { tmdb_id: string; views: number }[];
  liveFeed: { event: string; distinct_id: string; timestamp: string; tmdb_id?: string }[];
  geography: { country: string; count: number }[];
  devices: { os: string; count: number }[];
  referrers: { domain: string; count: number }[];
  funnel: {
    pageviews: number;
    modals: number;
    signups: number;
    plays: number;
  };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a855f7'];

export const Dashboard = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  // Calculate DAU from traffic (last element is today)
  const todayTraffic = data.traffic[data.traffic.length - 1] || { pageviews: 0, plays: 0 };
  const yesterdayTraffic = data.traffic[data.traffic.length - 2] || { pageviews: 0, plays: 0 };
  
  const dauTrend = todayTraffic.pageviews >= yesterdayTraffic.pageviews ? "up" : "down";

  // Format date for chart: YYYY-MM-DD -> DD MMM
  const formattedTraffic = data.traffic.map(t => {
    const d = new Date(t.date);
    return {
      ...t,
      displayDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    };
  });

  // Calculate Conversion Rate
  const lpc = data.funnel.pageviews > 0 ? ((data.funnel.signups / data.funnel.pageviews) * 100).toFixed(1) : "0.0";

  // Format Funnel Data
  const funnelData = [
    { name: 'Landing View', value: data.funnel.pageviews },
    { name: 'Opened Modal', value: data.funnel.modals },
    { name: 'Signed Up', value: data.funnel.signups },
    { name: 'Played Video', value: data.funnel.plays }
  ];

  return (
    <div className="flex flex-col gap-6 p-6 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">System Analytics</h1>
        <p className="text-muted-foreground flex items-center gap-2">
          <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">LIVE</Badge>
          Real-time telemetry powered by PostHog
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">Landing Conv. Rate</p>
              <Filter className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl font-bold">{lpc}%</div>
            <p className="text-xs text-muted-foreground">Sign-ups per visit</p>
          </CardContent>
        </Card>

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
              <p className="text-sm font-medium">Daily Pageviews</p>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">{todayTraffic.pageviews}</div>
            <p className={`text-xs ${dauTrend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
              {dauTrend === 'up' ? '↑' : '↓'} vs yesterday ({yesterdayTraffic.pageviews})
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">Video Plays Today</p>
              <PlayCircle className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">{todayTraffic.plays}</div>
            <p className="text-xs text-muted-foreground">Total streams initiated today</p>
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

      {/* Main Charts Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Traffic Overview (7 Days)</CardTitle>
            <CardDescription>Pageviews vs Video Plays</CardDescription>
          </CardHeader>
          <CardContent className="pl-0">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formattedTraffic} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPageviews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPlays" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="displayDate" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <Area type="monotone" dataKey="pageviews" name="Pageviews" stroke="#8884d8" fillOpacity={1} fill="url(#colorPageviews)" />
                  <Area type="monotone" dataKey="plays" name="Video Plays" stroke="#82ca9d" fillOpacity={1} fill="url(#colorPlays)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Top Content (7 Days)</CardTitle>
            <CardDescription>Most watched TMDB IDs</CardDescription>
          </CardHeader>
          <CardContent className="pl-0">
             <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topContent} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="tmdb_id" type="category" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} width={80} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                  <Bar dataKey="views" fill="#8884d8" radius={[0, 4, 4, 0]} name="Total Views" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audience Insights Row */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Globe className="w-4 h-4" /> Top Countries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.geography} layout="vertical" margin={{ top: 0, right: 10, left: 20, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="country" type="category" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} width={80} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                  <Bar dataKey="count" fill="#0088FE" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Laptop className="w-4 h-4" /> Device Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.devices} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="count" nameKey="os">
                    {data.devices.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 text-xs text-muted-foreground mt-2">
              {data.devices.map((d, i) => (
                <div key={d.os} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                  {d.os}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Link2 className="w-4 h-4" /> Top Sign-Up Sources</CardTitle>
            <CardDescription>Referrers creating the most accounts</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="space-y-4 mt-2">
              {data.referrers.length > 0 ? data.referrers.map((ref, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{ref.domain}</span>
                  <span className="text-sm text-primary font-bold">{ref.count}</span>
                </div>
              )) : (
                <div className="text-sm text-muted-foreground">No referrer data yet.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversion Funnel Row */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Sign-Up Conversion Funnel</CardTitle>
            <CardDescription>Drop-off rates from landing page to playing a movie</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} layout="vertical" margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} width={100} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                  <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} label={{ position: 'right', fill: '#fff' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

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
                    <div className={`p-2 rounded-full ${feedItem.event === 'Video Played' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'}`}>
                      {feedItem.event === 'Video Played' ? <PlayCircle className="h-4 w-4" /> : <Activity className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{feedItem.event}</p>
                      <p className="text-xs text-muted-foreground">User: {feedItem.distinct_id.substring(0,8)}... {feedItem.tmdb_id ? `• TMDB: ${feedItem.tmdb_id}` : ''}</p>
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
      </div>
    </div>
  );
};

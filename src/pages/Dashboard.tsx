import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { StatsCards } from '../components/dashboard/stats-cards';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.fetch('/v1/admin/system/stats');
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-6 text-muted-foreground">Loading dashboard...</div>;

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground">
          Monitor your platform's health and streaming metrics.
        </p>
      </div>

      <StatsCards stats={stats} />
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <Badge variant={stats?.maintenance?.enabled ? 'destructive' : 'default'} className="px-3 py-1 text-sm">
                {stats?.maintenance?.enabled ? 'MAINTENANCE MODE' : 'OPERATIONAL'}
              </Badge>
              <span className="text-sm text-muted-foreground">
                All systems are running normally.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

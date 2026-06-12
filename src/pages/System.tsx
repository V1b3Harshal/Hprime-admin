import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Alert, AlertTitle, AlertDescription } from '../components/ui/alert';

export const System = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchConfig = async () => {
    try {
      const data = await api.fetch('/api/config');
      setConfig(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchConfig();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleMaintenance = async () => {
    if (!config) return;
    const isCurrentlyEnabled = config.maintenance?.enabled;
    const confirmMsg = isCurrentlyEnabled 
      ? 'Turn OFF Maintenance Mode?' 
      : 'Turn ON Maintenance Mode? This will FORCE LOGOUT all users except Admins!';
    
    if (!confirm(confirmMsg)) return;

    try {
      await api.fetch('/v1/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          key: 'maintenance_mode',
          value: { enabled: !isCurrentlyEnabled }
        })
      });
      fetchConfig();
    } catch {
      alert('Failed to update maintenance mode');
    }
  };

  if (loading) return <div className="p-6 text-muted-foreground">Loading system settings...</div>;

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
        <p className="text-muted-foreground">
          Manage core application configurations.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className={config?.maintenance?.enabled ? "border-destructive" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" /> Danger Zone
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-medium">Maintenance Mode</h3>
              <p className="text-sm text-muted-foreground">
                Enabling this will shut down the app for all users and revoke all active sessions instantly. Only admins will be able to log in.
              </p>
            </div>
            {config?.maintenance?.enabled && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Warning</AlertTitle>
                <AlertDescription>
                  Maintenance mode is currently ACTIVE. Regular users cannot access the application.
                </AlertDescription>
              </Alert>
            )}
            <Button 
              variant={config?.maintenance?.enabled ? 'secondary' : 'destructive'}
              onClick={toggleMaintenance}
            >
              {config?.maintenance?.enabled ? 'Disable Maintenance Mode' : 'Enable Maintenance Mode'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" /> App Control
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Minimum Mobile App Version (Kill Switch)
              </label>
              <Input 
                type="text" 
                defaultValue={config?.version?.min || '1.0.0'} 
                disabled
              />
              <p className="text-sm text-muted-foreground">
                Edit via Supabase Dashboard directly for now.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Server, Power, PowerOff } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

interface ProviderStatus {
  provider_id: string;
  is_enabled: boolean;
  status_message: string;
  updated_at: string;
}

const KNOWN_PROVIDERS = [
  { id: 'peachify', name: 'Peachify' },
  { id: 'vidcore', name: 'VidCore' },
  { id: 'vidking', name: 'VidKing' },
  { id: 'vidlink', name: 'VidLink' },
  { id: 'videasy', name: 'Videasy' },
  { id: 'vidzee', name: 'VidZee' },
  { id: 'vidnest', name: 'VidNest' },
  { id: 'vidpro', name: 'VidPro' },
  { id: 'embedmaster', name: 'EmbedMaster' },
];

export const Providers = () => {
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMessages, setEditMessages] = useState<Record<string, string>>({});

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const { data } = await api.fetch('/v1/admin/providers');
      setProviders(data || []);
      const msgs: Record<string, string> = {};
      (data || []).forEach((p: ProviderStatus) => {
        msgs[p.provider_id] = p.status_message || '';
      });
      setEditMessages(msgs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProviders();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleToggle = async (providerId: string, currentEnabled: boolean) => {
    try {
      await api.fetch('/v1/admin/providers', {
        method: 'POST',
        body: JSON.stringify({ 
          provider_id: providerId, 
          is_enabled: !currentEnabled, 
          status_message: editMessages[providerId] || (currentEnabled ? 'Disabled by Admin' : '') 
        })
      });
      fetchProviders();
    } catch {
      alert('Failed to update provider');
    }
  };

  const handleMessageUpdate = async (providerId: string, isEnabled: boolean) => {
    try {
      await api.fetch('/v1/admin/providers', {
        method: 'POST',
        body: JSON.stringify({ 
          provider_id: providerId, 
          is_enabled: isEnabled, 
          status_message: editMessages[providerId] || '' 
        })
      });
      alert('Message updated');
      fetchProviders();
    } catch {
      alert('Failed to update message');
    }
  };

  if (loading) return <div className="p-6 text-muted-foreground">Loading providers...</div>;

  const mergedProviders = KNOWN_PROVIDERS.map(kp => {
    const dbData = providers.find(p => p.provider_id === kp.id);
    return {
      ...kp,
      is_enabled: dbData ? dbData.is_enabled : true,
      status_message: dbData ? dbData.status_message : '',
      updated_at: dbData ? dbData.updated_at : null
    };
  });

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Server className="h-6 w-6" /> Video Providers
        </h1>
        <p className="text-muted-foreground">
          Manage integrations, enable or disable sources, and set status messages.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mergedProviders.map(provider => (
          <Card key={provider.id} className={!provider.is_enabled ? "border-destructive/50 bg-destructive/5" : ""}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-medium flex items-center gap-2">
                <div className={`h-3 w-3 rounded-full ${provider.is_enabled ? 'bg-emerald-500' : 'bg-destructive'}`} />
                {provider.name}
                <span className="text-sm font-normal text-muted-foreground">({provider.id})</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex flex-col gap-3">
                <Button 
                  variant={provider.is_enabled ? 'destructive' : 'default'}
                  onClick={() => handleToggle(provider.id, provider.is_enabled)}
                  className="w-full flex items-center justify-center gap-2"
                >
                  {provider.is_enabled ? <><PowerOff className="h-4 w-4" /> Disable</> : <><Power className="h-4 w-4" /> Enable</>}
                </Button>

                <div className="space-y-2 mt-2">
                  <label className="text-xs font-medium leading-none text-muted-foreground">Status Message (Shown when disabled)</label>
                  <div className="flex gap-2">
                    <Input 
                      type="text" 
                      value={editMessages[provider.id] ?? ''} 
                      onChange={e => setEditMessages({ ...editMessages, [provider.id]: e.target.value })}
                      placeholder="e.g. Server under maintenance..." 
                    />
                    <Button variant="secondary" onClick={() => handleMessageUpdate(provider.id, provider.is_enabled)}>Save</Button>
                  </div>
                </div>
                {provider.updated_at && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Last updated: {new Date(provider.updated_at).toLocaleString()}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

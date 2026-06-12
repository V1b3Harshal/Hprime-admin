import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { User, Activity, Brain, Bell, ArrowLeft, Trash2, Shield, LogOut, Ban, Unlock, Tag, Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Switch } from '../components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../components/ui/sheet';

export const UserDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [analyzing, setAnalyzing] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  
  // Label editing state
  const [editingLabels, setEditingLabels] = useState(false);
  const [currentLabels, setCurrentLabels] = useState<string[]>([]);
  const [savingLabels, setSavingLabels] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [globalLabels, setGlobalLabels] = useState<any[]>([]);
  
  const fetchUser = async () => {
    try {
      setLoading(true);
      const [res, labelsRes] = await Promise.all([
        api.fetch(`/v1/admin/users/${id}`),
        api.fetch(`/v1/admin/labels`)
      ]);
      setData(res.data);
      setGlobalLabels(labelsRes.data || []);
    } catch {
      alert('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      const timer = setTimeout(() => {
        fetchUser();
      }, 0);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleTogglePreference = async (key: string, value: boolean) => {
    try {
      await api.fetch(`/v1/admin/users/${id}/preferences`, {
        method: 'PUT',
        body: JSON.stringify({ preferences: { [key]: value } })
      });
      // Optimistic UI update
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setData((prev: any) => ({
        ...prev,
        profile: {
          ...prev.profile,
          preferences: { ...(prev.profile.preferences || {}), [key]: value }
        }
      }));
    } catch {
      alert('Failed to update preference');
    }
  };

  const handleEditLabels = () => {
    setCurrentLabels(data?.profile?.preferences?.labels || []);
    setEditingLabels(true);
  };

  const saveLabels = async () => {
    setSavingLabels(true);
    try {
      await api.fetch(`/v1/admin/users/${id}/labels`, {
        method: 'POST',
        body: JSON.stringify({ labels: currentLabels })
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setData((prev: any) => ({
        ...prev,
        profile: {
          ...prev.profile,
          preferences: { ...(prev.profile.preferences || {}), labels: currentLabels }
        }
      }));
      setEditingLabels(false);
    } catch {
      alert('Failed to save labels');
    } finally {
      setSavingLabels(false);
    }
  };

  const handleAction = async (endpoint: string, method: string = 'DELETE', confirmMsg: string) => {
    if (!confirm(confirmMsg)) return;
    try {
      await api.fetch(`/v1/admin/users/${id}/${endpoint}`, { method });
      alert('Action successful');
      if (endpoint === '' && method === 'DELETE') {
        navigate('/users');
      } else {
        fetchUser(); // reload data
      }
    } catch {
      alert('Action failed');
    }
  };

  const analyzeUser = async () => {
    if (!confirm(`Trigger an on-demand AI behavioral analysis for ${data?.profile?.display_name}?`)) return;
    try {
      setAnalyzing(true);
      await api.fetch(`/v1/admin/ai/analyze-user/${id}`, { method: 'POST' });
      await fetchUser(); // Reload data to get the new insight
      setActiveTab('insights'); // Switch to insights tab
    } catch {
      alert('Failed to trigger AI analysis');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading user details...</div>;
  if (!data || !data.profile) return <div className="p-8 text-center text-muted-foreground">User not found.</div>;

  const { profile, watchHistory, insights, notifications, loginSessions, activityLogs } = data;
  const preferences = profile.preferences || {};

  const tabs = [
    { id: 'overview', label: 'Overview & Settings', icon: User },
    { id: 'insights', label: `AI Insights (${insights?.length || 0})`, icon: Brain },
    { id: 'activity', label: 'Activity Logs', icon: Zap },
    { id: 'history', label: 'Watch History', icon: Activity },
    { id: 'notifications', label: 'Notifications', icon: Bell }
  ];

  return (
    <div className="flex flex-col gap-6 p-6 max-w-6xl mx-auto">
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
            <div className="flex items-center gap-6">
              <Button variant="outline" size="icon" onClick={() => navigate('/users')} className="shrink-0">
                <ArrowLeft size={18} />
              </Button>
              <Avatar className="size-20 border-4 border-muted">
                <AvatarImage src={profile.avatar} alt="Avatar" />
                <AvatarFallback><User size={32} className="text-muted-foreground" /></AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">{profile.display_name || 'User Profile'}</h1>
                <p className="text-muted-foreground mt-1 flex items-center gap-2">
                  {profile.email} <span className="text-muted-foreground/50">•</span> <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">ID: {profile.user_id}</span>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button 
                variant={profile.banned ? "outline" : "destructive"} 
                onClick={() => handleAction('ban', 'POST', `Are you sure you want to ${profile.banned ? 'unban' : 'ban'} this user?`)}
              >
                {profile.banned ? <><Unlock size={16} className="mr-2" /> Unban</> : <><Ban size={16} className="mr-2" /> Ban</>}
              </Button>
              <Button variant="outline" onClick={() => handleAction('revoke-sessions', 'POST', 'Force logout this user from all devices?')}>
                <LogOut size={16} className="mr-2" /> Force Logout
              </Button>
              <Button variant="destructive" onClick={() => handleAction('', 'DELETE', 'DANGER: Permanently delete this user and all their data?')}>
                <Trash2 size={16} className="mr-2" /> Delete User
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex border-b overflow-x-auto">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="min-h-[400px]">
        {activeTab === 'overview' && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Profile Tags</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {(profile.behavioral_tags || []).length > 0 ? (profile.behavioral_tags || []).map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="px-3 py-1 text-sm font-medium">
                        {tag}
                      </Badge>
                    )) : <span className="text-muted-foreground text-sm">No behavioral tags yet</span>}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg">Administrative Labels</CardTitle>
                  {!editingLabels && (
                    <Button variant="outline" size="sm" onClick={handleEditLabels}>
                      <Tag size={14} className="mr-2" /> Edit
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {editingLabels ? (
                    <div className="bg-muted/50 p-4 rounded-lg mt-2 border">
                      <div className="flex flex-col gap-3 mb-6">
                        {globalLabels.length === 0 ? (
                          <div className="text-muted-foreground text-sm">No global labels created yet. Go to User Management to create some.</div>
                        ) : globalLabels.map(gl => (
                          <label key={gl.id} className="flex items-center gap-3 cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="size-4 rounded border-gray-300"
                              checked={currentLabels.includes(gl.name)}
                              onChange={(e) => {
                                if (e.target.checked) setCurrentLabels([...currentLabels, gl.name]);
                                else setCurrentLabels(currentLabels.filter(l => l !== gl.name));
                              }}
                            />
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-1 rounded text-xs font-semibold text-white" style={{ backgroundColor: gl.color || '#4f46e5' }}>
                                {gl.name}
                              </span>
                              {gl.description && <span className="text-muted-foreground text-xs">- {gl.description}</span>}
                            </div>
                          </label>
                        ))}
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditingLabels(false)} disabled={savingLabels}>Cancel</Button>
                        <Button size="sm" onClick={saveLabels} disabled={savingLabels}>
                          {savingLabels ? 'Saving...' : 'Save Labels'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {(preferences.labels || []).length > 0 ? (preferences.labels || []).map((label: string) => {
                        const gl = globalLabels.find(g => g.name === label);
                        const color = gl ? gl.color : 'transparent';
                        const textColor = gl ? 'white' : 'var(--foreground)';
                        return (
                          <span key={label} className="px-3 py-1 rounded-full text-sm font-medium border" style={{ backgroundColor: color, color: textColor, borderColor: gl ? 'transparent' : 'var(--border)' }}>
                            {label}
                          </span>
                        );
                      }) : <span className="text-muted-foreground text-sm">No administrative labels</span>}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Logins</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-4">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(loginSessions || []).slice(0, 5).map((s: any) => (
                      <li key={s.id} className="flex flex-col pb-4 border-b last:border-0 last:pb-0">
                        <span className="font-medium">{s.platform || 'Unknown OS'} <span className="text-muted-foreground font-normal mx-1">•</span> {s.ip_address}</span>
                        <span className="text-sm text-muted-foreground mt-1">{new Date(s.created_at).toLocaleString()}</span>
                      </li>
                    ))}
                    {(loginSessions || []).length === 0 && (
                      <li className="text-muted-foreground text-sm">No recent logins.</li>
                    )}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                  <Shield size={20} className="text-primary" />
                  <CardTitle className="text-lg">Feature Limitations</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-sm">Disable Comments</span>
                      <span className="text-sm text-muted-foreground">Prevent user from posting comments</span>
                    </div>
                    <Switch checked={!!preferences.disable_comments} onCheckedChange={(checked: boolean) => handleTogglePreference('disable_comments', checked)} />
                  </div>
                  <div className="h-px bg-border w-full" />
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-sm">Disable Downloads</span>
                      <span className="text-sm text-muted-foreground">Revoke offline viewing privileges</span>
                    </div>
                    <Switch checked={!!preferences.disable_downloads} onCheckedChange={(checked: boolean) => handleTogglePreference('disable_downloads', checked)} />
                  </div>
                  <div className="h-px bg-border w-full" />
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-sm">Force Basic Quality</span>
                      <span className="text-sm text-muted-foreground">Restrict streaming to 480p</span>
                    </div>
                    <Switch checked={!!preferences.restrict_quality} onCheckedChange={(checked: boolean) => handleTogglePreference('restrict_quality', checked)} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <Button onClick={analyzeUser} disabled={analyzing} className="gap-2">
                <Brain size={16} /> {analyzing ? 'Analyzing User Behavior...' : 'Generate Fresh AI Insight'}
              </Button>
              <Button variant="outline" className="text-destructive hover:bg-destructive/10" onClick={() => handleAction('insights', 'DELETE', 'Clear all AI insights for this user?')}>
                Clear Past Insights
              </Button>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2">
              {(insights || []).length === 0 ? (
                <div className="text-muted-foreground">No insights generated yet.</div>
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              ) : (insights || []).map((item: any) => (
                <Card key={item.id}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base font-semibold">{item.title}</CardTitle>
                      <span className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{item.body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-end">
              <Button variant="outline" className="text-destructive hover:bg-destructive/10" onClick={() => handleAction('history', 'DELETE', 'Clear all watch history for this user?')}>
                Clear History
              </Button>
            </div>
            
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Completion</TableHead>
                    <TableHead>Last Watched</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(watchHistory || []).map((w: any) => (
                    <TableRow key={w.id}>
                      <TableCell className="font-medium">{w.title}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="uppercase text-[10px]">{w.content_type}</Badge>
                      </TableCell>
                      <TableCell>{Math.round(w.completion_percentage || 0)}%</TableCell>
                      <TableCell className="text-muted-foreground">{new Date(w.last_watched).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  {(watchHistory || []).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground h-24">
                        No watch history found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-end">
              <Button variant="outline" className="text-destructive hover:bg-destructive/10" onClick={() => handleAction('notifications', 'DELETE', 'Clear all notifications for this user?')}>
                Clear Notifications
              </Button>
            </div>
            
            <div className="flex flex-col gap-4">
              {(notifications || []).length === 0 ? (
                <div className="text-muted-foreground">No notifications found.</div>
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              ) : (notifications || []).map((n: any) => (
                <Card key={n.id}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base font-semibold">{n.title}</CardTitle>
                      <span className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">AI Activity Logs</h2>
              <Button variant="outline" className="text-destructive hover:bg-destructive/10" onClick={() => handleAction('activity-logs', 'DELETE', 'Clear all AI activity logs for this user?')}>
                Clear Logs
              </Button>
            </div>
            <Card className="shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col gap-5">
                  {(activityLogs || []).length === 0 ? (
                    <div className="text-muted-foreground p-8 text-center border rounded-md">No activity logs found.</div>
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  ) : (activityLogs || []).map((item: any) => (
                    <div 
                      key={item.id} 
                      className="flex flex-col gap-1.5 relative pl-4 before:absolute before:left-0 before:top-2.5 before:w-2 before:h-2 before:rounded-full before:bg-primary/50 cursor-pointer hover:bg-muted/40 p-2 -mx-2 rounded transition-colors border-b border-border/10 pb-4 last:border-0"
                      onClick={() => setSelectedActivity(item)}
                    >
                      <div className="flex justify-between text-xs text-muted-foreground font-medium">
                        <span className="uppercase tracking-wider">{item.action_type || item.action}</span>
                        <span>{new Date(item.created_at || item.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-sm font-medium leading-snug">
                        {item.summary || "Action recorded."}
                      </p>
                      {item.details?.trigger_name && (
                        <div className="bg-muted/30 p-2 rounded text-xs text-muted-foreground mt-1 border border-border/50">
                          <span className="font-semibold text-foreground/80">Trigger:</span> {item.details.trigger_name}
                          {item.details.event && ` (${item.details.event})`}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <Sheet open={!!selectedActivity} onOpenChange={(open) => !open && setSelectedActivity(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Activity Details</SheetTitle>
            <SheetDescription>
              {selectedActivity && new Date(selectedActivity.created_at || selectedActivity.timestamp).toLocaleString()}
            </SheetDescription>
          </SheetHeader>
          {selectedActivity && (
            <div className="mt-6 flex flex-col gap-6">
              <div>
                <h4 className="text-sm font-semibold mb-2">Action Type</h4>
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                  {selectedActivity.action_type || selectedActivity.action}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold mb-2">Summary</h4>
                <p className="text-sm">
                  {selectedActivity.summary}
                </p>
              </div>

              {selectedActivity.details && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">AI Execution Details</h4>
                  {selectedActivity.details.raw_output && (
                    <div className="mb-4">
                      <h5 className="text-xs font-semibold text-muted-foreground mb-1">Generated Output</h5>
                      <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto text-foreground border border-border/50 whitespace-pre-wrap">
                        {typeof selectedActivity.details.raw_output === 'string' 
                          ? selectedActivity.details.raw_output 
                          : JSON.stringify(selectedActivity.details.raw_output, null, 2)}
                      </pre>
                    </div>
                  )}
                  <h5 className="text-xs font-semibold text-muted-foreground mb-1">Full Payload</h5>
                  <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto text-muted-foreground">
                    {JSON.stringify(selectedActivity.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

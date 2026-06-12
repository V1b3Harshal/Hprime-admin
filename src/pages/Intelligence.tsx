import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Brain, Activity, Zap, Trash2, BarChart3, Users, Plus, Sparkles } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '../components/ui/sheet';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

export const Intelligence = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('insights');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [showTriggerForm, setShowTriggerForm] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatingAI, setGeneratingAI] = useState(false);
  const [newTrigger, setNewTrigger] = useState({
    name: '',
    action_type: 'survey',
    condition_event: 'Finished Playback',
    cooldown_hours: 24,
    ai_prompt_template: '',
  });

  const handleGenerateWithAI = async () => {
    if (!aiPrompt) return;
    try {
      setGeneratingAI(true);
      const res = await fetch('https://behavioral-engine.v1b3-content.workers.dev/admin/generate-trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt })
      });
      if (!res.ok) throw new Error('Generation failed');
      const data = await res.json();
      setNewTrigger(prev => ({
        ...prev,
        name: data.name || prev.name,
        action_type: data.action_type || prev.action_type,
        condition_event: data.condition_event || prev.condition_event,
        cooldown_hours: data.cooldown_hours || prev.cooldown_hours,
        ai_prompt_template: data.ai_prompt_template || prev.ai_prompt_template
      }));
      setAiPrompt('');
    } catch (err) {
      console.error(err);
      alert('Failed to generate with AI');
    } finally {
      setGeneratingAI(false);
    }
  };

  const fetchData = async (tab: string) => {
    setLoading(true);
    try {
      const endpointTab = tab === 'activity' ? 'activity-log' : tab;
      const response = await api.fetch(`/v1/admin/ai/${endpointTab}`);
      setData(response.data);
    } catch (error) {
      console.error(`Error fetching data for ${tab}`, error);
      // Fallback for dev so UI renders if API doesn't exist yet
      setData({
        insights: [], activity_log: [], triggers: []
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTrigger = async () => {
    try {
      setLoading(true);
      await api.fetch('/v1/admin/ai/triggers', {
        method: 'POST',
        body: JSON.stringify({
          name: newTrigger.name,
          action_type: newTrigger.action_type,
          condition: { event: newTrigger.condition_event },
          cooldown_hours: newTrigger.cooldown_hours,
          ai_prompt_template: newTrigger.ai_prompt_template,
          is_active: true
        })
      });
      setShowTriggerForm(false);
      fetchData(activeTab);
      setNewTrigger({ name: '', action_type: 'survey', condition_event: 'Finished Playback', cooldown_hours: 24, ai_prompt_template: '' });
    } catch (error) {
      console.error('Error creating trigger:', error);
      alert('Failed to create trigger');
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData(activeTab);
    }, 0);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const handleClearAllInsights = async () => {
    if (!confirm('Are you sure you want to clear ALL global AI insights? This cannot be undone.')) return;
    try {
      await api.fetch(`/v1/admin/ai/insights/all`, { method: 'DELETE' });
      fetchData(activeTab);
    } catch (error) {
      console.error('Error clearing all insights:', error);
      alert('Failed to clear insights');
    }
  };

  const handleDeleteInsight = async (id: string) => {
    try {
      await api.fetch(`/v1/admin/ai/insights/${id}`, { method: 'DELETE' });
      // Refresh the data
      fetchData(activeTab);
    } catch (error) {
      console.error('Error deleting insight:', error);
      alert('Failed to delete insight');
    }
  };

  const handleClearAllActivity = async () => {
    if (!confirm('Are you sure you want to clear ALL global AI activity logs? This cannot be undone.')) return;
    try {
      await api.fetch(`/v1/admin/ai/activity-logs/all`, { method: 'DELETE' });
      fetchData(activeTab);
    } catch (error) {
      console.error('Error clearing activity logs:', error);
      alert('Failed to clear activity logs');
    }
  };

  const handleClearUserInsights = async (e: React.MouseEvent, userId: string) => {
    e.stopPropagation();
    if (!window.confirm('Clear all insights for this user?')) return;
    try {
      await api.fetch(`/v1/admin/users/${userId}/insights`, { method: 'DELETE' });
      fetchData(activeTab);
    } catch (error) {
      console.error('Error clearing user insights:', error);
    }
  };

  const handleGenerateGlobalInsight = async () => {
    try {
      setGenerating(true);
      const res = await fetch('https://behavioral-engine.v1b3-content.workers.dev/admin/trigger-global', {
        method: 'POST'
      });
      if (!res.ok) throw new Error('Failed to trigger');
      fetchData(activeTab);
    } catch (error) {
      console.error('Error generating global insight:', error);
      alert('Failed to generate insight');
    } finally {
      setGenerating(false);
    }
  };

  const renderData = data ? data[activeTab] || (activeTab === 'activity' ? data.logs : []) || [] : [];

  // Group activity logs by user
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const groupedActivityLogs = renderData.reduce((acc: any, log: any) => {
    if (activeTab !== 'activity') return acc;
    const isSystem = log.user_id === 'system';
    const userId = log.user_id || log.metadata?.userId || 'Unknown';
    const key = isSystem ? 'System Actions' : userId;
    
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(log);
    return acc;
  }, {});

  // Split insights into global and user specific
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globalInsights = renderData.filter((i: any) => activeTab === 'insights' && i.metadata?.global === true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userInsightsData = renderData.filter((i: any) => activeTab === 'insights' && i.metadata?.global !== true);

  // Group user insights by user
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const groupedInsights = userInsightsData.reduce((acc: any, insight: any) => {
    const userId = insight.metadata?.userId || 'Unknown User';
    if (!acc[userId]) acc[userId] = [];
    acc[userId].push(insight);
    return acc;
  }, {});

  const tabs = [
    { id: 'insights', label: 'Insights', icon: Brain },
    { id: 'activity', label: 'Activity Log', icon: Activity },
    { id: 'triggers', label: 'Behavioral Triggers', icon: Zap },
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">AI Intelligence</h1>
        <div className="flex items-center gap-2">
          {activeTab === 'insights' && (
            <Button variant="outline" className="text-destructive hover:bg-destructive/10" onClick={handleClearAllInsights}>
              Clear All Insights
            </Button>
          )}
          {activeTab === 'activity' && (
            <Button variant="outline" className="text-destructive hover:bg-destructive/10" onClick={handleClearAllActivity}>
              Clear All Activity Logs
            </Button>
          )}
          {activeTab === 'triggers' && (
            <Button onClick={() => setShowTriggerForm(true)} className="gap-2">
              <Plus size={16} /> Create Trigger
            </Button>
          )}
        </div>
      </div>

      <div className="flex space-x-2 border-b border-border/40 pb-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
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
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading {activeTab} data...</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeTab === 'insights' && (
              <div className="col-span-full space-y-8">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <BarChart3 className="text-primary" />
                      Global App Analytics
                    </h2>
                    <Button 
                      onClick={handleGenerateGlobalInsight} 
                      disabled={generating}
                      variant="outline"
                      size="sm"
                    >
                      {generating ? 'Generating...' : 'Generate Now'}
                    </Button>
                  </div>
                  {globalInsights.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {globalInsights.map((item: any) => (
                        <Card key={item.id} className="relative group border-primary/20 bg-primary/5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="absolute top-2 right-2 h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive"
                            onClick={() => handleDeleteInsight(item.id)}
                          >
                            <Trash2 size={16} />
                          </Button>
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-2 pr-8">
                              <Brain size={20} className="text-primary" />
                              <CardTitle className="text-lg font-bold">{item.title}</CardTitle>
                            </div>
                            <p className="text-xs text-muted-foreground">Generated {new Date(item.created_at).toLocaleString()}</p>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{item.body || item.description}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card className="p-8 text-center border-dashed bg-muted/20">
                      <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                        <BarChart3 size={32} className="opacity-50" />
                        <p>No global insights generated yet.</p>
                        <p className="text-xs">Click 'Generate Now' to fetch PostHog data and run AI analysis.</p>
                      </div>
                    </Card>
                  )}
                </div>
                
                {Object.keys(groupedInsights).length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <Users className="text-primary" />
                      User-Level Insights
                    </h2>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {Object.entries(groupedInsights).map(([userId, insights]: [string, any]) => {
                        const userProfile = insights[0]?.user_profiles || {};
                        const displayName = userProfile.display_name || 'Unknown User';
                        const avatarUrl = userProfile.avatar;
                        
                        return (
                        <Card key={userId} className="h-fit">
                          <CardHeader 
                            className="pb-3 border-b border-border/10 cursor-pointer hover:bg-muted/30 transition-colors group"
                            onClick={() => navigate(`/users/${userId}`)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={avatarUrl} alt={displayName} />
                                  <AvatarFallback>{displayName.substring(0,2).toUpperCase() || 'U'}</AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col flex-1 min-w-0">
                                  <CardTitle className="text-base font-semibold truncate pr-2">
                                    {displayName}
                                  </CardTitle>
                                  <span className="text-xs text-muted-foreground truncate">{userId}</span>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive shrink-0"
                                onClick={(e) => handleClearUserInsights(e, userId)}
                              >
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-4">
                            <div className="flex flex-col gap-4">
                              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                              {insights.map((item: any) => (
                                <div key={item.id} className="relative group/item flex flex-col gap-2 p-3 bg-muted/40 rounded-md border border-border/50 hover:bg-muted/60 transition-colors">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="absolute top-1 right-1 h-6 w-6 text-muted-foreground opacity-0 group-hover/item:opacity-100 transition-opacity hover:text-destructive bg-background/50 backdrop-blur-sm shadow-sm"
                                    onClick={(e) => { e.stopPropagation(); handleDeleteInsight(item.id); }}
                                  >
                                    <Trash2 size={14} />
                                  </Button>
                                  <div className="flex items-center gap-2 pr-6">
                                    <Brain size={14} className="text-primary shrink-0" />
                                    <h4 className="font-semibold text-sm leading-tight text-foreground/90">{item.title}</h4>
                                  </div>
                                  <p className="text-xs text-muted-foreground leading-relaxed">
                                    {item.body || item.description}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                        )})}
                    </div>
                  </div>
                )}
              </div>
            )}
 
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {activeTab === 'activity' && Object.entries(groupedActivityLogs).map(([userId, logs]: [string, any]) => {
              const userProfile = logs[0]?.user_profiles || {};
              const isSystem = userId === 'System Actions';
              const displayName = userProfile.display_name || (isSystem ? 'System Actions' : 'Unknown User');
              const avatarUrl = userProfile.avatar;
              
              return (
              <Card key={userId} className="h-fit">
                <CardHeader 
                  className={`pb-3 border-b border-border/10 ${!isSystem ? 'cursor-pointer hover:bg-muted/30 transition-colors' : ''}`}
                  onClick={() => !isSystem && navigate(`/users/${userId}`)}
                >
                  <div className="flex items-center gap-3">
                    {!isSystem && (
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={avatarUrl} alt={displayName} />
                        <AvatarFallback>{displayName.substring(0,2).toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                    )}
                    <div className="flex flex-col flex-1 min-w-0">
                      <CardTitle className="text-base font-semibold truncate pr-2">
                        {displayName}
                      </CardTitle>
                      {!isSystem && <span className="text-xs text-muted-foreground truncate">{userId}</span>}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="flex flex-col gap-5">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {logs.map((item: any) => (
                      <div 
                        key={item.id} 
                        className="flex flex-col gap-1.5 relative pl-4 before:absolute before:left-0 before:top-2.5 before:w-2 before:h-2 before:rounded-full before:bg-primary/50 cursor-pointer hover:bg-muted/40 p-2 -mx-2 rounded transition-colors"
                        onClick={() => setSelectedActivity(item)}
                      >
                        <div className="flex justify-between text-xs text-muted-foreground font-medium">
                          <span className="uppercase tracking-wider">{item.action_type || item.action}</span>
                          <span>{new Date(item.created_at || item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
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
            )})}
 
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {activeTab === 'triggers' && renderData.map((item: any) => (
              <Card key={item.id}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-base font-semibold">{item.name}</CardTitle>
                  <div className={`px-2 py-0.5 rounded-full text-xs font-semibold ${item.is_active || item.active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted text-muted-foreground'}`}>
                    {item.is_active || item.active ? 'ACTIVE' : 'PAUSED'}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3 mt-2">
                    <div className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Action:</span> {item.action_type || item.condition}
                      <br/>
                      <span className="font-medium text-foreground">Cooldown:</span> {item.cooldown_hours || 1}h
                    </div>
                    <div className="bg-muted/50 p-3 rounded-md text-xs text-muted-foreground italic">
                      "{item.ai_prompt_template || 'System default trigger condition.'}"
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {!loading && renderData.length === 0 && (
              <div className="col-span-full p-8 text-center text-muted-foreground">
                No {activeTab} data found.
              </div>
            )}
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
              
              {selectedActivity.user_profiles && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">Target User</h4>
                  <div className="flex items-center gap-3 bg-muted p-3 rounded-md cursor-pointer hover:bg-muted/80 transition-colors" onClick={() => {
                    navigate(`/users/${selectedActivity.user_id}`);
                    setSelectedActivity(null);
                  }}>
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={selectedActivity.user_profiles.avatar} />
                      <AvatarFallback>{selectedActivity.user_profiles.display_name?.substring(0,2).toUpperCase() || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{selectedActivity.user_profiles.display_name}</span>
                      <span className="text-xs text-muted-foreground">{selectedActivity.user_id}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Sheet open={showTriggerForm} onOpenChange={setShowTriggerForm}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Create Behavioral Trigger</SheetTitle>
            <SheetDescription>Configure an automated AI action based on user activity.</SheetDescription>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            
            {/* AI Generation Box */}
            <div className="bg-primary/5 p-4 rounded-md border border-primary/20 space-y-3">
              <div className="flex gap-2 items-center">
                <Sparkles size={16} className="text-primary" />
                <label className="text-sm font-semibold text-primary">Magic Auto-Fill</label>
              </div>
              <Textarea 
                placeholder="e.g. When someone signs up, send them a welcome email..." 
                value={aiPrompt} 
                onChange={e => setAiPrompt(e.target.value)}
                className="h-20 text-sm"
              />
              <Button onClick={handleGenerateWithAI} disabled={generatingAI || !aiPrompt} className="w-full gap-2" variant="secondary">
                {generatingAI ? 'Generating...' : <><Sparkles size={14} /> Generate Trigger</>}
              </Button>
            </div>
            
            <div className="flex items-center gap-2 py-2">
              <div className="h-px bg-border flex-1"></div>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Or Configure Manually</span>
              <div className="h-px bg-border flex-1"></div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Trigger Name</label>
              <Input 
                value={newTrigger.name} 
                onChange={e => setNewTrigger({...newTrigger, name: e.target.value})} 
                placeholder="e.g. Finished Movie Survey" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Action Type</label>
              <Select value={newTrigger.action_type} onValueChange={v => setNewTrigger({...newTrigger, action_type: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="survey">Popup Survey</SelectItem>
                  <SelectItem value="push_notification">Push Notification</SelectItem>
                  <SelectItem value="admin_insight">Admin Insight</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="admin_notification">Admin Notification</SelectItem>
                  <SelectItem value="posthog_action">PostHog Action</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Condition (Event Name)</label>
              <Input 
                value={newTrigger.condition_event} 
                onChange={e => setNewTrigger({...newTrigger, condition_event: e.target.value})} 
                placeholder="e.g. Finished Playback, custom_event_name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Cooldown in Hours (0 for no cooldown)</label>
              <Input 
                type="number" 
                value={newTrigger.cooldown_hours} 
                onChange={e => setNewTrigger({...newTrigger, cooldown_hours: Number(e.target.value)})} 
                min={0}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">AI Prompt Template</label>
              <Textarea 
                value={newTrigger.ai_prompt_template} 
                onChange={e => setNewTrigger({...newTrigger, ai_prompt_template: e.target.value})} 
                placeholder="Instruct the AI what to generate. You can use {user_name}."
                className="h-32"
              />
            </div>
          </div>
          <SheetFooter className="mt-6 flex sm:justify-end gap-2">
            <Button variant="outline" onClick={() => setShowTriggerForm(false)}>Cancel</Button>
            <Button onClick={handleCreateTrigger} disabled={loading || !newTrigger.name || !newTrigger.ai_prompt_template}>
              {loading ? 'Saving...' : 'Create Trigger'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
};

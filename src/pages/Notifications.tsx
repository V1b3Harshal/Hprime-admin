import { useState } from 'react';
import { api } from '../lib/api';
import { Send, Clock, Target, Smartphone } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';

interface NotificationPayload {
  title: string;
  body: string;
  targetAudience: 'all' | 'group' | 'user';
  targetLabel?: string;
  targetUserId?: string;
  platform: 'all' | 'native' | 'web';
  isScheduled: boolean;
  recurring: 'none' | 'daily' | 'weekly';
  scheduledFor?: string;
}

export const Notifications = () => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  
  // Targeting state
  const [targetAudience, setTargetAudience] = useState<'all' | 'group' | 'user'>('all');
  const [targetLabel, setTargetLabel] = useState('');
  const [targetUserId, setTargetUserId] = useState('');
  
  // Platform state
  const [platform, setPlatform] = useState<'all' | 'native' | 'web'>('all');

  // Scheduling state
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [recurring, setRecurring] = useState<'none' | 'daily' | 'weekly'>('none');

  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirm('Are you sure you want to send/schedule this notification?')) return;
    
    setLoading(true);
    try {
      const payload: NotificationPayload = {
        title,
        body,
        targetAudience,
        targetLabel: targetAudience === 'group' ? targetLabel : undefined,
        targetUserId: targetAudience === 'user' ? targetUserId : undefined,
        platform,
        isScheduled,
        recurring
      };

      if (isScheduled && scheduleDate && scheduleTime) {
        payload.scheduledFor = new Date(`${scheduleDate}T${scheduleTime}`).toISOString();
      }

      await api.fetch('/v1/admin/notifications/send', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      
      alert(isScheduled ? 'Notification scheduled successfully!' : 'Notification sent successfully!');
      setTitle('');
      setBody('');
    } catch {
      alert('Failed to send/schedule notification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Push Notifications</h1>
        <p className="text-muted-foreground">
          Broadcast, target, and schedule alerts to your users.
        </p>
      </div>

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" /> Compose Message
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form id="notification-form" onSubmit={handleSend} className="flex flex-col gap-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Target className="h-4 w-4" /> Target Audience
                </label>
                <Select value={targetAudience} onValueChange={(val: 'all' | 'group' | 'user') => setTargetAudience(val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Audience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Everyone (All Users)</SelectItem>
                    <SelectItem value="group">Specific User Group</SelectItem>
                    <SelectItem value="user">Specific User</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Smartphone className="h-4 w-4" /> Platform
                </label>
                <Select value={platform} onValueChange={(val: 'all' | 'native' | 'web') => setPlatform(val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Platforms</SelectItem>
                    <SelectItem value="native">Native Apps Only (iOS/Android)</SelectItem>
                    <SelectItem value="web">Web App Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {targetAudience === 'group' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Target Group Label</label>
                <Input 
                  type="text" 
                  placeholder="e.g. VIP, Beta Tester" 
                  value={targetLabel}
                  onChange={(e) => setTargetLabel(e.target.value)}
                  required
                />
              </div>
            )}

            {targetAudience === 'user' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Target User ID or Email</label>
                <Input 
                  type="text" 
                  placeholder="Enter User ID or Email address" 
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="h-px bg-border w-full" />

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Notification Title</label>
                <Input 
                  type="text" 
                  placeholder="e.g. New Update Available!" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Message Body</label>
                <Textarea 
                  placeholder="Enter your notification message here..." 
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  required
                  rows={4}
                />
              </div>
            </div>

            <div className="h-px bg-border w-full" />

            <div className="bg-muted/50 p-4 rounded-xl space-y-4 border">
              <div className="flex items-center gap-3">
                <Switch 
                  checked={isScheduled} 
                  onCheckedChange={setIsScheduled} 
                  id="schedule-toggle"
                />
                <label htmlFor="schedule-toggle" className="text-sm font-medium flex items-center gap-2 cursor-pointer">
                  <Clock className="h-4 w-4" /> Schedule for later
                </label>
              </div>

              {isScheduled && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date</label>
                    <Input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} required={isScheduled} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Time</label>
                    <Input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} required={isScheduled} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Repeat</label>
                    <Select value={recurring} onValueChange={(val: 'none' | 'daily' | 'weekly') => setRecurring(val)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">One-time only</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>

          </form>
        </CardContent>
        <CardFooter className="bg-muted/20 border-t px-6 py-4">
          <Button type="submit" form="notification-form" disabled={loading || !title || !body} className="gap-2">
            <Send className="h-4 w-4" /> {loading ? 'Processing...' : (isScheduled ? 'Schedule Notification' : 'Send Now')}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

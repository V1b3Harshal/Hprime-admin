import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { MessageSquare, Trash2, CheckCircle, Construction, User } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';

interface FeedbackItem {
  id: string;
  user_id: string;
  content: string;
  category: string;
  page_url: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata: Record<string, any>;
  status: string;
  created_at: string;
  user_profile?: {
    user_id: string;
    display_name?: string;
    username?: string;
    avatar?: string;
  } | null;
}

export const Feedback = () => {
  const [activeTab, setActiveTab] = useState('feedback');
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const { feedback } = await api.fetch('/v1/feedback/admin/list');
      setFeedbackList(feedback || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'feedback') {
      const timer = setTimeout(() => {
        fetchFeedback();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this feedback?')) return;
    try {
      await api.fetch(`/v1/feedback/${id}`, { method: 'DELETE' });
      setFeedbackList(prev => prev.filter(f => f.id !== id));
    } catch {
      alert('Failed to delete feedback');
    }
  };

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'bug': return 'text-destructive bg-destructive/10';
      case 'stream': return 'text-orange-500 bg-orange-500/10';
      case 'request': return 'text-blue-500 bg-blue-500/10';
      default: return 'text-emerald-500 bg-emerald-500/10';
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Feedback & Surveys</h1>
        <p className="text-muted-foreground">
          Listen to your users and create custom surveys.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="feedback">User Feedback</TabsTrigger>
          <TabsTrigger value="surveys">Surveys</TabsTrigger>
        </TabsList>

        <TabsContent value="feedback" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MessageSquare className="h-5 w-5" /> User Reports
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="py-12 text-center text-muted-foreground">Loading feedback...</div>
              ) : feedbackList.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">No feedback records found.</div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Feedback</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>User ID</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {feedbackList.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="text-muted-foreground">
                            {new Date(item.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex px-2 py-1 rounded text-xs font-semibold uppercase ${getCategoryColor(item.category)}`}>
                              {item.category}
                            </span>
                          </TableCell>
                          <TableCell className="max-w-[300px]">
                            <p className="whitespace-normal leading-relaxed">{item.content}</p>
                            {item.page_url && (
                              <p className="text-xs text-muted-foreground mt-1 break-all">
                                {item.page_url}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            {item.metadata?.rating ? (
                              <div className="flex items-center gap-1">
                                {['🤬', '😞', '😐', '🤩'][item.metadata.rating - 1] || item.metadata.rating}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {item.user_profile ? (
                              <div className="flex items-center gap-2 text-left">
                                <Avatar className="h-7 w-7 border shrink-0">
                                  <AvatarImage src={item.user_profile.avatar} alt={item.user_profile.display_name} />
                                  <AvatarFallback className="bg-zinc-800 text-[10px]">
                                    <User size={10} className="text-muted-foreground" />
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col min-w-0">
                                  <span className="font-medium text-xs truncate max-w-[120px]">
                                    {item.user_profile.display_name || 'Unknown'}
                                  </span>
                                  <span className="text-[10px] text-muted-foreground truncate max-w-[120px]">
                                    @{item.user_profile.username || item.user_id.slice(0, 8)}
                                  </span>
                                </div>
                              </div>
                            ) : item.user_id ? (
                              <span className="font-mono text-xs text-muted-foreground">
                                {item.user_id.slice(0, 8)}...
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">Anonymous</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleDelete(item.id)}
                              className="text-muted-foreground hover:text-destructive"
                              title="Delete Feedback"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="surveys" className="mt-6">
          <div className="grid gap-6">
            <Card className="overflow-hidden border-0 shadow-none bg-muted/30">
              <div className="bg-primary p-6 text-primary-foreground">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <CheckCircle className="h-6 w-6" /> New Survey
                </h2>
                <p className="text-primary-foreground/90 mt-2 text-sm">
                  Design a targeted questionnaire to gather insights directly from your audience.
                </p>
              </div>
              
              <CardContent className="p-6 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Survey Title</label>
                    <Input placeholder="e.g., Q3 User Satisfaction" />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Target Audience</label>
                    <Select defaultValue="all">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Users</SelectItem>
                        <SelectItem value="active">Active Users (Last 30 days)</SelectItem>
                        <SelectItem value="new">New Users (Last 7 days)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Description (Optional)</label>
                  <Textarea placeholder="Explain what this survey is about to your users..." rows={2} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg">Questions</CardTitle>
                <Button variant="outline" size="sm" className="gap-2 rounded-full">
                  <Construction className="h-4 w-4" /> Preview
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Question Card */}
                <div className="group relative bg-background border rounded-xl p-6 shadow-sm transition-all hover:shadow-md">
                  <div className="absolute top-4 right-4 cursor-pointer text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="h-4 w-4" />
                  </div>
                  
                  <div className="flex gap-4 items-start">
                    <div className="bg-primary text-primary-foreground w-7 h-7 rounded-full flex items-center justify-center font-bold shrink-0 mt-1 text-sm">
                      1
                    </div>
                    
                    <div className="flex-1 flex flex-col gap-4">
                      <div className="flex-1 pr-8">
                        <Input 
                          placeholder="Enter your question here..." 
                          defaultValue="How satisfied are you with the new UI?" 
                          className="font-medium border-0 border-b-2 border-transparent bg-muted/50 rounded-none focus-visible:ring-0 focus-visible:border-primary shadow-none"
                        />
                      </div>
                      
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-muted-foreground">Type</label>
                          <Select defaultValue="multiple_choice">
                            <SelectTrigger className="bg-muted/50">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="text">Text Answer</SelectItem>
                              <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                              <SelectItem value="rating">Rating (1-5)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="col-span-2 space-y-2">
                          <label className="text-xs font-medium text-muted-foreground">Options (Comma separated)</label>
                          <Input 
                            defaultValue="Very Satisfied, Neutral, Dissatisfied" 
                            className="bg-muted/50" 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <Button variant="outline" className="w-full border-dashed py-8 text-muted-foreground gap-2">
                  <MessageSquare className="h-4 w-4" /> Add New Question
                </Button>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4 mt-2">
              <Button variant="secondary" className="rounded-full px-8">
                Save Draft
              </Button>
              <Button className="rounded-full px-8 gap-2" onClick={() => alert('Survey creation is currently handled via AI Behavioral Triggers in the Intelligence tab. Manual broadcast is coming soon.')}>
                <CheckCircle className="h-4 w-4" /> Launch Survey
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

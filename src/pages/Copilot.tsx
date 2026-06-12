import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useAuth } from '../components/AuthProvider';
import { Loader2, Bot, User, Send, ShieldAlert, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTED_PROMPTS = [
  'How many users do we have?',
  'List all users with their names',
  'Show me all active triggers',
  'What content is blacklisted?',
  'Show provider status',
  'Send a notification to all users saying "New content is live!"',
  'What happened in PostHog today?',
];

export default function Copilot() {
  const { session } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I\'m the HPrime Admin Copilot. I have **full access** to your Supabase database and PostHog analytics. I can manage users, content, triggers, notifications, providers, and run custom queries.\n\nTry asking me anything!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text?: string) => {
    const msg = text || input;
    if (!msg.trim() || !session?.access_token) return;

    const userMessage: Message = { role: 'user', content: msg };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const WORKER_URL = import.meta.env.VITE_WORKER_URL || 'https://behavioral-engine.v1b3-content.workers.dev';
      const WEBHOOK_SECRET = import.meta.env.VITE_WEBHOOK_SECRET;
      
      const res = await fetch(`${WORKER_URL}/admin/copilot/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${WEBHOOK_SECRET}`,
        },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!res.ok) throw new Error('Failed to get response');
      const data = await res.json();
      
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const showSuggestions = messages.length <= 1 && !loading;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Copilot</h1>
        <p className="text-muted-foreground mt-2">
          Your AI assistant with full database & analytics access.
        </p>
      </div>
      
      <Alert>
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>Agentic Mode — Full Database Access</AlertTitle>
        <AlertDescription>
          This copilot can read/write your Supabase database, query PostHog analytics, manage users, content, providers, and triggers. All mutations are audit-logged.
        </AlertDescription>
      </Alert>

      <Card className="flex flex-col h-[600px]">
        <CardHeader className="border-b py-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bot className="h-5 w-5" />
            Copilot Chat
          </CardTitle>
          <CardDescription>Ask anything about your platform</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-4 overflow-hidden gap-4">
          <div className="flex-1 pr-2 overflow-y-auto" ref={scrollRef}>
            <div className="flex flex-col gap-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex w-max max-w-[85%] flex-col gap-1.5 rounded-lg px-3 py-2 text-sm",
                    msg.role === 'user' ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"
                  )}
                >
                  <div className="flex items-center gap-1.5 font-medium text-xs opacity-70">
                    {msg.role === 'user' ? (
                      <><User className="h-3 w-3" /> You</>
                    ) : (
                      <><Bot className="h-3 w-3" /> Copilot</>
                    )}
                  </div>
                  <div className="whitespace-pre-wrap leading-relaxed">
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-a:text-blue-500 hover:prose-a:text-blue-600 prose-a:no-underline">
                         <ReactMarkdown 
                          remarkPlugins={[remarkGfm]}
                          /* eslint-disable @typescript-eslint/no-unused-vars */
                          components={{
                            a: ({ node, ...props }) => {
                              if (props.href?.startsWith('/')) {
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                return <Link to={props.href} {...props as any} />;
                              }
                              return <a target="_blank" rel="noopener noreferrer" {...props} />;
                            },
                            table: ({ node, ...props }) => (
                              <div className="overflow-x-auto my-4 border rounded-md">
                                <table className="min-w-full divide-y divide-border" {...props} />
                              </div>
                            ),
                            th: ({ node, ...props }) => <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider bg-muted/50" {...props} />,
                            td: ({ node, ...props }) => <td className="px-3 py-2 whitespace-nowrap text-sm border-t" {...props} />
                          }}
                          /* eslint-enable @typescript-eslint/no-unused-vars */
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex w-max max-w-[80%] flex-col gap-2 rounded-lg px-3 py-2 text-sm bg-muted">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-muted-foreground">Thinking...</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Suggested prompts */}
          {showSuggestions && (
            <div className="flex flex-wrap gap-2 pb-2">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="sm"
                  className="text-xs gap-1.5 rounded-full"
                  onClick={() => handleSend(prompt)}
                >
                  <Sparkles className="h-3 w-3" />
                  {prompt}
                </Button>
              ))}
            </div>
          )}
          
          <div className="flex items-center gap-2 mt-auto pt-2">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Copilot anything..." 
              className="flex-1"
              disabled={loading}
            />
            <Button onClick={() => handleSend()} size="icon" disabled={loading || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

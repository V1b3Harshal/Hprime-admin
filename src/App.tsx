import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './components/AuthProvider';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Users } from './pages/Users';
import { System } from './pages/System';
import { Notifications } from './pages/Notifications';
import { Moderation } from './pages/Moderation';
import { Providers } from './pages/Providers';
import { Feedback } from './pages/Feedback';
import { Intelligence } from './pages/Intelligence';
import { UserDetail } from './pages/UserDetail';
import Copilot from './pages/Copilot';

import { supabase } from './lib/supabase';

import { Card, CardHeader, CardTitle, CardContent } from './components/ui/card';
import { Input } from './components/ui/input';
import { Button } from './components/ui/button';

const Login = () => {
  
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const target = e.currentTarget;
    const email = (target.elements.namedItem('email') as HTMLInputElement).value;
    const password = (target.elements.namedItem('password') as HTMLInputElement).value;
    
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-3xl font-bold tracking-tight">
            HPrime <span className="font-normal text-muted-foreground">Admin</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">Sign in to your account to continue</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email Address</label>
              <Input name="email" type="email" placeholder="admin@hprime.xyz" required />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Password</label>
              <Input name="password" type="password" placeholder="••••••••" required />
            </div>
            
            <Button type="submit" className="w-full mt-4">Sign in</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

// Guarded Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useAuth();
  if (loading) return <div style={{ padding: '2.4rem', color: 'var(--text-black)' }}>Authenticating...</div>;
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

function AppRoutes() {
  const { session, loading } = useAuth();
  
  if (loading) return <div style={{ padding: '2.4rem', color: 'var(--text-black)' }}>Initializing App...</div>;

  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/" replace /> : <Login />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/users" element={<Users />} />
        <Route path="/users/:id" element={<UserDetail />} />
        <Route path="/system" element={<System />} />
        <Route path="/moderation" element={<Moderation />} />
        <Route path="/intelligence" element={<Intelligence />} />
        <Route path="/copilot" element={<Copilot />} />
        <Route path="/providers" element={<Providers />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;

import { Route, Switch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from 'next-themes';
import { AuthProvider } from '@/hooks/use-auth';
import NotFound from '@/pages/not-found';

import Landing from '@/pages/landing';
import Login from '@/pages/login';
import Register from '@/pages/register';
import RegisterWorker from '@/pages/register-worker';
import Search from '@/pages/search';
import WorkerProfile from '@/pages/worker-profile';
import Dashboard from '@/pages/dashboard';
import WorkerDashboard from '@/pages/worker-dashboard';
import Admin from '@/pages/admin';
import Messages from '@/pages/messages';
import Favorites from '@/pages/favorites';
import Premium from '@/pages/premium';
import Support from '@/pages/support';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/register-worker" component={RegisterWorker} />
      <Route path="/search" component={Search} />
      <Route path="/workers/:workerId" component={WorkerProfile} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/worker-dashboard" component={WorkerDashboard} />
      <Route path="/admin" component={Admin} />
      <Route path="/messages" component={Messages} />
      <Route path="/favorites" component={Favorites} />
      <Route path="/premium" component={Premium} />
      <Route path="/support" component={Support} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" enableSystem attribute="class">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;

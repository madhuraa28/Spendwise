import { Toaster } from "@/components/ui/sonner";
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { FinanceProvider } from './context/FinanceContext';
import AppLayout from './components/layout/AppLayout';

// Lazy load routes for bundle reduction
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Transactions = lazy(() => import('./pages/Transactions'));
const Insights = lazy(() => import('./pages/Insights'));
const Login = lazy(() => import('./pages/Login'));

const LoadingScreen = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-background pointer-events-none z-[100]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-primary rounded-full animate-spin"></div>
    </div>
);

const AuthenticatedApp = () => {
  const { isAuthenticated, isLoadingAuth } = useAuth();

  // Show loading spinner while checking auth
  if (isLoadingAuth) {
    return <LoadingScreen />;
  }

  // If not authenticated, show login for any route
  if (!isAuthenticated) {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="*" element={<Login />} />
        </Routes>
      </Suspense>
    );
  }

  // Render the main app
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/insights" element={<Insights />} />
          {/* Redirect away from login if already authenticated */}
          <Route path="/login" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Suspense>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <FinanceProvider>
          <Router>
            <AuthenticatedApp />
          </Router>
          <Toaster position="top-center" />
        </FinanceProvider>
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { useNotice } from './hooks/useNotice';
import { Navbar } from './components/Navbar';
import { ScrollProgress, BackToTop } from './components/ScrollProgress';
import { ToastContainer } from './components/Toast';
import { CursorGlow } from './components/CursorGlow';
import { LoadingScreen } from './components/LoadingScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import './styles.css';

const PortfolioPage     = lazy(() => import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })));
const AuthPage          = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const DashboardPage     = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const PublicProfilePage = lazy(() => import('./pages/PublicProfilePage').then((m) => ({ default: m.PublicProfilePage })));
const NotFoundPage      = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

function AppRoutes({ showNotice }) {
  return (
    <Routes>
      <Route path="/" element={<PortfolioPage showNotice={showNotice} />} />
      <Route path="/auth" element={<AuthPage showNotice={showNotice} />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage showNotice={showNotice} />
          </ProtectedRoute>
        }
      />
      <Route path="/u/:username" element={<PublicProfilePage showNotice={showNotice} />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function App() {
  const { notices, showNotice, dismissNotice } = useNotice();

  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <CursorGlow />
            <ScrollProgress />
            <Navbar showNotice={showNotice} />
            <Suspense fallback={<LoadingScreen />}>
              <AppRoutes showNotice={showNotice} />
            </Suspense>
            <BackToTop />
            <ToastContainer notices={notices} dismissNotice={dismissNotice} />
          </ErrorBoundary>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

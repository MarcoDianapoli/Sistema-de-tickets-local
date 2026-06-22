import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ModalProvider } from './context/ModalContext';
import Login from './pages/Login';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminHistory from './pages/AdminHistory';
import StatsPanel from './pages/StatsPanel';
import SettingsDashboard from './pages/SettingsDashboard';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/user-dashboard" replace />;
  }

  return (
    <>
      <Navbar />
      <div className="app-container fade-in">
        {children}
      </div>
    </>
  );
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to={user.role === 'admin' ? '/admin-dashboard' : '/user-dashboard'} />} />
      
      <Route path="/user-dashboard" element={
        <ProtectedRoute>
          <UserDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/admin-dashboard" element={
        <ProtectedRoute requireAdmin={true}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      <Route path="/admin-history" element={
        <ProtectedRoute requireAdmin={true}>
          <AdminHistory />
        </ProtectedRoute>
      } />

      <Route path="/settings" element={
        <ProtectedRoute requireAdmin={true}>
          <SettingsDashboard />
        </ProtectedRoute>
      } />

      <Route path="/stats" element={
        <ProtectedRoute requireAdmin={true}>
          <StatsPanel />
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <ModalProvider>
            <ErrorBoundary>
              <AppRoutes />
            </ErrorBoundary>
          </ModalProvider>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

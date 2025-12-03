
import React from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { ComplaintDetail } from './pages/ComplaintDetail';
import { AdminPanel } from './pages/AdminPanel';
import { UserRole } from './types';

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode, allowedRoles?: UserRole[] }> = ({ children, allowedRoles }) => {
  const { user, userProfile, loading } = useAuth();

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  
  if (!user) {
    return <ReactRouterDOM.Navigate to="/login" />;
  }

  if (allowedRoles && userProfile && !allowedRoles.includes(userProfile.role)) {
    return <ReactRouterDOM.Navigate to="/dashboard" />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <ReactRouterDOM.HashRouter>
        <Layout>
          <ReactRouterDOM.Routes>
            <ReactRouterDOM.Route path="/" element={<Home />} />
            <ReactRouterDOM.Route path="/login" element={<Login />} />
            <ReactRouterDOM.Route path="/register" element={<Register />} />
            
            <ReactRouterDOM.Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            
            <ReactRouterDOM.Route 
              path="/complaint/:id" 
              element={
                <ProtectedRoute>
                  <ComplaintDetail />
                </ProtectedRoute>
              } 
            />
            
            <ReactRouterDOM.Route 
              path="/admin" 
              element={
                <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                  <AdminPanel />
                </ProtectedRoute>
              } 
            />

            <ReactRouterDOM.Route path="*" element={<ReactRouterDOM.Navigate to="/" />} />
          </ReactRouterDOM.Routes>
        </Layout>
      </ReactRouterDOM.HashRouter>
    </AuthProvider>
  );
};

export default App;

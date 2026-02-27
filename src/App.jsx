import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import MobileHeader from './components/MobileHeader';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Network from './pages/Network';
import PostRequirement from './pages/PostRequirement';
import MissionControl from './pages/MissionControl';
import Insights from './pages/Insights';
import Feedback from './pages/Feedback';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Wallet from './pages/Wallet';
import Services from './pages/Services';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  return children;
};

const AppLayout = ({ children }) => {
  return (
    <div className="layout">
      <Navbar />
      <MobileHeader />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/" element={
              <ProtectedRoute>
                <AppLayout><Home /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/profile" element={
              <ProtectedRoute>
                <AppLayout><Profile /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/messages" element={
              <ProtectedRoute>
                <AppLayout><Messages /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/network" element={
              <ProtectedRoute>
                <AppLayout><Network /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/post" element={
              <ProtectedRoute>
                <AppLayout><PostRequirement /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/mission-control" element={
              <ProtectedRoute>
                <AppLayout><MissionControl /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/insights" element={
              <ProtectedRoute>
                <AppLayout><Insights /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/feedback" element={
              <ProtectedRoute>
                <AppLayout><Feedback /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute>
                <AppLayout><Admin /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/wallet" element={
              <ProtectedRoute>
                <AppLayout><Wallet /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/services" element={
              <ProtectedRoute>
                <AppLayout><Services /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

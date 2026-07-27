import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import JobDetail from './pages/JobDetail';
import ProfilePage from './pages/ProfilePage';
import EmployerDashboard from './dashboard/EmployerDashboard';
import SeekerDashboard from './dashboard/SeekerDashboard';
import AdminDashboard from './dashboard/AdminDashboard';
import { isAuthenticated, getUser } from './services/auth';
import './App.css';

const ProtectedRoute = ({ children, requiredRole }) => {
  if (!isAuthenticated()) return <Navigate to="/login" />;
  if (requiredRole) {
    const user = getUser();
    if (user.role !== requiredRole) return <Navigate to="/" />;
  }
  return children;
};

const PageTransition = ({ children }) => {
  const [visible, setVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setVisible(false);
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, [location.pathname]);

  return (
    <div className={`page-enter ${visible ? 'page-enter-active' : ''}`}>
      {children}
    </div>
  );
};

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="App">
        <div className="bg-orb bg-orb-1" aria-hidden="true" />
        <div className="bg-orb bg-orb-2" aria-hidden="true" />
        <div className="bg-orb bg-orb-3" aria-hidden="true" />
        <div className="bg-orb bg-orb-4" aria-hidden="true" />
        <div className="bg-orb bg-orb-5" aria-hidden="true" />
        <div className="bg-noise" aria-hidden="true" />
        <div className="bg-particle" style={{ left: '10%', bottom: '5%', background: '#6366F1', animationDelay: '0s', animationDuration: '18s' }} />
        <div className="bg-particle" style={{ left: '25%', bottom: '8%', background: '#8B5CF6', animationDelay: '-3s', animationDuration: '22s' }} />
        <div className="bg-particle" style={{ left: '45%', bottom: '3%', background: '#F43F5E', animationDelay: '-7s', animationDuration: '16s' }} />
        <div className="bg-particle" style={{ left: '65%', bottom: '6%', background: '#F59E0B', animationDelay: '-11s', animationDuration: '20s' }} />
        <div className="bg-particle" style={{ left: '82%', bottom: '4%', background: '#10B981', animationDelay: '-5s', animationDuration: '24s' }} />
        <div className="bg-particle" style={{ left: '35%', bottom: '2%', background: '#6366F1', animationDelay: '-9s', animationDuration: '14s' }} />
        <div className="bg-particle" style={{ left: '55%', bottom: '7%', background: '#EC4899', animationDelay: '-13s', animationDuration: '19s' }} />
        <Navbar />
        <Routes>
          <Route path="/" element={<PageTransition><Home /></PageTransition>} />
          <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
          <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
          <Route path="/jobs/:id" element={<PageTransition><JobDetail /></PageTransition>} />
          <Route
            path="/employer/dashboard"
            element={
              <ProtectedRoute requiredRole="employer">
                <PageTransition><EmployerDashboard /></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/seeker/dashboard"
            element={
              <ProtectedRoute requiredRole="job_seeker">
                <PageTransition><SeekerDashboard /></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredRole="admin">
                <PageTransition><AdminDashboard /></PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <PageTransition><ProfilePage /></PageTransition>
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

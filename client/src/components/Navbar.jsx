import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getUser, logout } from '../services/auth';

const Navbar = () => {
  const user = getUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = (name) =>
    name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <svg className="brand-svg" width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="url(#logoGrad)" />
            <path d="M9 22V14L16 10L23 14V22H20V17L16 14.5L12 17V22H9Z" fill="white" />
            <rect x="14" y="20" width="4" height="6" rx="1" fill="white" />
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="32" y2="32">
                <stop stopColor="#4F46E5" />
                <stop offset="1" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
          </svg>
          <span className="brand-text">Job<span className="brand-highlight">Portal</span></span>
        </Link>

        <button
          className={`navbar-hamburger ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>

        <div className={`navbar-menu ${menuOpen ? 'navbar-menu-open' : ''}`}>
          {!user && (
            <>
              <Link to="/" className="navbar-link" onClick={() => setMenuOpen(false)}>Find Jobs</Link>
              <Link to="/login" className="btn-nav btn-nav-ghost" onClick={() => setMenuOpen(false)}>Sign In</Link>
              <Link to="/register" className="btn-nav btn-nav-primary" onClick={() => setMenuOpen(false)}>Get Started</Link>
            </>
          )}
          {user && (
            <>
              {user.role === 'employer' && (
                <Link to="/employer/dashboard" className="navbar-link" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              )}
              {user.role === 'job_seeker' && (
                <Link to="/seeker/dashboard" className="navbar-link" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              )}
              {user.role === 'admin' && (
                <Link to="/admin/dashboard" className="navbar-link" onClick={() => setMenuOpen(false)}>Admin Panel</Link>
              )}
              <Link to="/profile" className="navbar-link" onClick={() => setMenuOpen(false)}>Profile</Link>
              <div className="navbar-user">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="" className="user-avatar-img" />
                ) : (
                  <span className="user-avatar">{initials(user.name)}</span>
                )}
                {user.name}
              </div>
              <button onClick={handleLogout} className="btn-nav btn-nav-logout">Logout</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationsAPI, API_BASE_URL } from '../services/api';
import { getUser } from '../services/auth';

const SeekerDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentUser = getUser();

  useEffect(() => {
    (async () => {
      try {
        const res = await applicationsAPI.getMyApplications();
        setApplications(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, []);

  const statusColor = (s) => ({
    applied: '#3B82F6', under_review: '#F59E0B',
    interview_scheduled: '#8B5CF6', selected: '#10B981', rejected: '#EF4444',
  })[s] || '#6B7280';

  const statusIcon = (s) => ({
    applied: '📄', under_review: '🔍',
    interview_scheduled: '📅', selected: '🎉', rejected: '❌',
  })[s] || '📋';

  if (loading) return (
    <div className="loading-state">
      <div className="spinner-lg" /><span>Loading your applications...</span>
    </div>
  );

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="dashboard-page">
      <div className="dash-header">
        <div className="dash-greeting">
          {currentUser?.avatar_url ? (
            <img src={currentUser.avatar_url} alt="" className="dash-avatar-img" />
          ) : (
            <div className="dash-avatar">{initials(currentUser?.name)}</div>
          )}
          <div>
            <h1>My Dashboard</h1>
            <p>Welcome back, {currentUser?.name}</p>
          </div>
        </div>
        <Link to="/profile" className="dash-profile-link">Edit Profile</Link>
      </div>

      <div className="dash-stats">
        <div className="stat-card"><div className="stat-icon">📋</div><h3>Total Applications</h3><div className="stat-num">{applications.length}</div></div>
        <div className="stat-card"><div className="stat-icon">🔍</div><h3>Under Review</h3><div className="stat-num">{applications.filter(a => a.status === 'under_review').length}</div></div>
        <div className="stat-card"><div className="stat-icon">📅</div><h3>Interviews</h3><div className="stat-num">{applications.filter(a => a.status === 'interview_scheduled').length}</div></div>
        <div className="stat-card"><div className="stat-icon">🎉</div><h3>Selected</h3><div className="stat-num">{applications.filter(a => a.status === 'selected').length}</div></div>
      </div>

      <div className="dash-card">
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24, color: 'var(--text-primary)' }}>
          Application History
        </h2>
        {applications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-emoji">🔍</div>
            <h3>No applications yet</h3>
            <p>Start exploring opportunities and apply to your dream job.</p>
            <Link to="/" className="btn-empty">Browse Jobs</Link>
          </div>
        ) : (
          <div className="apps-list">
            {applications.map(app => (
              <div key={app._id} className="app-card">
                <div className="app-head">
                  <div>
                    <h3>{app.job_title}</h3>
                    <span className="app-email">{app.company_name}</span>
                  </div>
                  <span className="status-badge" style={{ background: statusColor(app.status) }}>
                    {statusIcon(app.status)} {app.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="app-details">
                  <p><strong>Location:</strong> {app.job_location}</p>
                  <p><strong>Applied:</strong> {new Date(app.applied_at).toLocaleDateString()}</p>
                  <a href={`${API_BASE_URL}/api/upload/resume-proxy?url=${encodeURIComponent(app.resume_url)}`} target="_blank" rel="noopener noreferrer">View Resume</a>
                </div>
                <div className="app-actions">
                  <Link to={`/jobs/${app.job_id}`} className="btn-link">View Job →</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SeekerDashboard;

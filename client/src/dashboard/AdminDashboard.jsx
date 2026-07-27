import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { getUser } from '../services/auth';
import { Users, Briefcase, FileText, CheckCircle, XCircle, Eye, Trash2, Search, BarChart, TrendingUp } from '../components/Icons';

const STATUS_COLORS = {
  applied: '#3B82F6',
  under_review: '#F59E0B',
  interview_scheduled: '#8B5CF6',
  selected: '#10B981',
  rejected: '#EF4444',
};

const TABS = [
  { key: 'overview', label: 'Overview', icon: BarChart },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'jobs', label: 'Jobs', icon: Briefcase },
  { key: 'applications', label: 'Applications', icon: FileText },
];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const user = getUser();
  const fetched = useRef(false);

  useEffect(() => {
    if (!user || user.role !== 'admin' || fetched.current) return;
    fetched.current = true;
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [s, u, j, a] = await Promise.all([
        adminAPI.getStats(), adminAPI.getUsers(), adminAPI.getJobs(), adminAPI.getApplications(),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setJobs(j.data);
      setApplications(a.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUser = async (id) => {
    await adminAPI.toggleUserStatus(id);
    fetchAll();
  };

  const handleDeleteUser = async (id, role) => {
    if (role === 'admin') return;
    if (!window.confirm('Delete this user? Their jobs and applications will also be removed.')) return;
    await adminAPI.deleteUser(id);
    fetchAll();
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Delete this job? All associated applications will also be removed.')) return;
    await adminAPI.deleteJob(id);
    fetchAll();
  };

  const handleUserSearch = async () => {
    try {
      const res = await adminAPI.getUsers(userSearch || undefined);
      setUsers(res.data);
    } catch (err) { console.error(err); }
  };

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  if (loading) return (
    <div className="loading-state" style={{ paddingTop: 120 }}>
      <div className="spinner-lg" /><span>Loading admin panel...</span>
    </div>
  );

  return (
    <div className="dashboard-page" style={{ paddingTop: 100 }}>
      <div className="dash-header">
        <div className="dash-greeting">
          <div className="dash-avatar" style={{ background: 'linear-gradient(135deg, #EF4444, #F97316)' }}>AD</div>
          <div>
            <h1>Admin Panel</h1>
            <p>Full platform control &bull; {user?.email}</p>
          </div>
        </div>
      </div>

      <div className="dash-stats">
        <div className="stat-card"><div className="stat-icon icon-users" /><h3>Total Users</h3><div className="stat-num">{stats?.total_users || 0}</div></div>
        <div className="stat-card"><div className="stat-icon icon-seekers" /><h3>Job Seekers</h3><div className="stat-num">{stats?.total_job_seekers || 0}</div></div>
        <div className="stat-card"><div className="stat-icon icon-employers" /><h3>Employers</h3><div className="stat-num">{stats?.total_employers || 0}</div></div>
        <div className="stat-card"><div className="stat-icon icon-jobs" /><h3>Total Jobs</h3><div className="stat-num">{stats?.total_jobs || 0}</div></div>
        <div className="stat-card"><div className="stat-icon icon-active" /><h3>Active Jobs</h3><div className="stat-num">{stats?.active_jobs || 0}</div></div>
        <div className="stat-card"><div className="stat-icon icon-apps" /><h3>Applications</h3><div className="stat-num">{stats?.total_applications || 0}</div></div>
      </div>

      <div className="dash-tabs" style={{ background: 'linear-gradient(135deg, #FEF2F2, #FFF7ED)' }}>
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.key} className={activeTab === tab.key ? 'active' : ''} onClick={() => setActiveTab(tab.key)}>
              <Icon size={15} style={{ marginRight: 6 }} /> {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="dash-card">
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Platform Overview</h2>
          <div className="admin-overview-grid">
            <div className="admin-overview-stat" style={{ '--accent': '#4F46E5' }}>
              <div className="admin-ov-icon"><Users size={24} /></div>
              <div className="admin-ov-num">{stats?.total_users || 0}</div>
              <div className="admin-ov-label">Registered Users</div>
              <div className="admin-ov-sub">{stats?.total_job_seekers || 0} Seekers &middot; {stats?.total_employers || 0} Employers</div>
            </div>
            <div className="admin-overview-stat" style={{ '--accent': '#10B981' }}>
              <div className="admin-ov-icon"><Briefcase size={24} /></div>
              <div className="admin-ov-num">{stats?.total_jobs || 0}</div>
              <div className="admin-ov-label">Total Jobs</div>
              <div className="admin-ov-sub">{stats?.active_jobs || 0} Active</div>
            </div>
            <div className="admin-overview-stat" style={{ '--accent': '#F59E0B' }}>
              <div className="admin-ov-icon"><FileText size={24} /></div>
              <div className="admin-ov-num">{stats?.total_applications || 0}</div>
              <div className="admin-ov-label">Applications</div>
              <div className="admin-ov-sub">Across all jobs</div>
            </div>
            <div className="admin-overview-stat" style={{ '--accent': '#8B5CF6' }}>
              <div className="admin-ov-icon"><TrendingUp size={24} /></div>
              <div className="admin-ov-num">{((stats?.total_applications / (stats?.total_jobs || 1)) || 0).toFixed(1)}</div>
              <div className="admin-ov-label">Avg. per Job</div>
              <div className="admin-ov-sub">Applications per listing</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="dash-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>All Users ({users.length})</h2>
            <div className="filter-chip" style={{ padding: '2px 8px 2px 12px' }}>
              <Search size={14} className="chip-icon" />
              <input type="text" placeholder="Search users..." value={userSearch} onChange={e => setUserSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleUserSearch()} style={{ border: 'none', background: 'transparent', padding: '8px 4px', fontSize: 13, outline: 'none', minWidth: 180 }} />
            </div>
          </div>
          {users.length === 0 ? (
            <div className="empty-state"><div className="empty-icon-wrap" style={{ margin: '0 auto' }}><Users size={24} /></div><h3>No users found</h3></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="admin-avatar-sm" style={{ background: u.role === 'employer' ? 'var(--gradient-primary)' : u.role === 'admin' ? 'linear-gradient(135deg, #EF4444, #F97316)' : 'var(--gradient-accent)' }}>{initials(u.name)}</span>
                          <span style={{ fontWeight: 600 }}>{u.name}</span>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td><span className={`admin-role-badge ${u.role}`}>{u.role.replace('_', ' ')}</span></td>
                      <td><span className={`admin-status-dot ${u.is_active !== false ? 'active' : 'inactive'}`}>{u.is_active !== false ? 'Active' : 'Disabled'}</span></td>
                      <td className="admin-hide-mobile" style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(u.created_at).toLocaleDateString()}</td>
                      <td>
                        <div className="admin-action-btns">
                          <button className="admin-action-btn toggle" onClick={() => handleToggleUser(u.id)} title={u.is_active !== false ? 'Disable' : 'Enable'}>{u.is_active !== false ? <XCircle size={15} /> : <CheckCircle size={15} />}</button>
                          {u.role !== 'admin' && <button className="admin-action-btn delete" onClick={() => handleDeleteUser(u.id, u.role)} title="Delete"><Trash2 size={15} /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'jobs' && (
        <div className="dash-card">
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>All Jobs ({jobs.length})</h2>
          {jobs.length === 0 ? (
            <div className="empty-state"><div className="empty-icon-wrap" style={{ margin: '0 auto' }}><Briefcase size={24} /></div><h3>No jobs posted</h3></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Title</th><th>Company</th><th>Location</th><th>Type</th><th>Status</th><th>Posted</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {jobs.map(job => (
                    <tr key={job._id}>
                      <td style={{ fontWeight: 600 }}>{job.title}</td>
                      <td>{job.company_name}</td>
                      <td className="admin-hide-mobile">{job.location}</td>
                      <td><span className="admin-role-badge">{job.employment_type}</span></td>
                      <td><span className={`admin-status-dot ${job.active !== false ? 'active' : 'inactive'}`}>{job.active !== false ? 'Active' : 'Hidden'}</span></td>
                      <td className="admin-hide-mobile" style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(job.created_at).toLocaleDateString()}</td>
                      <td>
                        <div className="admin-action-btns">
                          <Link to={`/jobs/${job._id}`} className="admin-action-btn view" title="View"><Eye size={15} /></Link>
                          <button className="admin-action-btn delete" onClick={() => handleDeleteJob(job._id)} title="Delete"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'applications' && (
        <div className="dash-card">
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>All Applications ({applications.length})</h2>
          {applications.length === 0 ? (
            <div className="empty-state"><div className="empty-icon-wrap" style={{ margin: '0 auto' }}><FileText size={24} /></div><h3>No applications yet</h3></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Applicant</th><th>Job</th><th className="admin-hide-mobile">Company</th><th>Applied</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {applications.map(app => (
                    <tr key={app._id}>
                      <td style={{ fontWeight: 600 }}>{app.applicant_name || 'N/A'}</td>
                      <td>{app.job_title || 'N/A'}</td>
                      <td className="admin-hide-mobile">{app.company_name || 'N/A'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(app.applied_at).toLocaleDateString()}</td>
                      <td><span className="status-badge" style={{ background: STATUS_COLORS[app.status] || '#6B7280' }}>{app.status?.replace('_', ' ') || 'N/A'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI, applicationsAPI, aiAPI, API_BASE_URL } from '../services/api';
import { getUser } from '../services/auth';

const EmployerDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('jobs');
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  const [form, setForm] = useState({
    title: '', company_name: user?.company_name || '', company_url: '', location: '',
    salary_range: '', experience_required: '', employment_type: 'full-time',
    description: '', requirements: [], remote: false,
  });
  const [reqInput, setReqInput] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiKeywords, setAiKeywords] = useState('');
  const [rankings, setRankings] = useState({});
  const [aiRankingJob, setAiRankingJob] = useState(null);
  const [aiRankingLoad, setAiRankingLoad] = useState(false);
  const [aiAutoFill, setAiAutoFill] = useState(false);
  const [aiReqsLoad, setAiReqsLoad] = useState(false);
  const [aiFillTitle, setAiFillTitle] = useState('');

  const handleAiGenerate = async () => {
    if (!form.title || !aiKeywords) return;
    setAiGenerating(true);
    try {
      const res = await aiAPI.generateJobDescription({
        title: form.title,
        keywords: aiKeywords,
        company: user?.company_name || form.company_name || 'Our Company',
      });
      setForm(prev => ({ ...prev, description: res.data.description }));
      setAiKeywords('');
    } catch (err) {
      alert(err.response?.data?.detail || 'AI generation failed');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleAiRequirements = async () => {
    if (!form.description) return;
    setAiReqsLoad(true);
    try {
      const res = await aiAPI.generateRequirements({ description: form.description });
      if (res.data.requirements?.length) {
        setForm(prev => ({ ...prev, requirements: [...prev.requirements, ...res.data.requirements] }));
      }
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to generate requirements');
    } finally {
      setAiReqsLoad(false);
    }
  };

  const handleAiAutoFill = async () => {
    if (!aiFillTitle) return;
    setAiAutoFill(true);
    try {
      const res = await aiAPI.autoFillJob({
        title: aiFillTitle,
        company: user?.company_name || form.company_name || 'Our Company',
      });
      setForm(prev => ({
        ...prev,
        title: aiFillTitle,
        location: res.data.location || '',
        salary_range: res.data.salary_range || '',
        experience_required: res.data.experience_required || '',
        employment_type: res.data.employment_type || 'full-time',
        description: res.data.description || '',
        requirements: res.data.requirements || [],
      }));
      setAiFillTitle('');
    } catch (err) {
      alert(err.response?.data?.detail || 'Auto-fill failed');
    } finally {
      setAiAutoFill(false);
    }
  };

  const handleAiRank = async (jobId) => {
    if (!jobId) return;
    setAiRankingJob(jobId);
    setAiRankingLoad(true);
    try {
      const res = await aiAPI.rankApplications(jobId);
      const rMap = {};
      (res.data.rankings || []).forEach(r => { rMap[r.application_id] = r; });
      setRankings(prev => ({ ...prev, ...rMap }));
    } catch (err) {
      alert(err.response?.data?.detail || 'AI ranking failed');
    } finally {
      setAiRankingJob(null);
      setAiRankingLoad(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [jRes, aRes] = await Promise.all([
        jobsAPI.getEmployerJobs(), applicationsAPI.getMyApplications(),
      ]);
      setJobs(jRes.data);
      setApplications(aRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const addReq = () => {
    if (reqInput.trim()) {
      setForm(p => ({ ...p, requirements: [...p.requirements, reqInput.trim()] }));
      setReqInput('');
    }
  };
  const remReq = (i) => setForm(p => ({ ...p, requirements: p.requirements.filter((_, idx) => idx !== i) }));

  const resetForm = () => {
    setForm({
      title: '', company_name: user?.company_name || '', company_url: '', location: '',
      salary_range: '', experience_required: '', employment_type: 'full-time',
      description: '', requirements: [], remote: false,
    });
    setReqInput('');
  };

  const createJob = async (e) => {
    e.preventDefault();
    try {
      await jobsAPI.create(form);
      setShowForm(false);
      resetForm();
      fetchData();
    } catch (err) { console.error(err); }
  };

  const startEdit = (job) => {
    setEditingJob(job._id);
    setForm({
      title: job.title, company_name: job.company_name || user?.company_name || '',
      company_url: job.company_url || '', location: job.location, salary_range: job.salary_range,
      experience_required: job.experience_required, employment_type: job.employment_type,
      description: job.description, requirements: job.requirements || [], remote: job.remote || false,
    });
    setShowForm(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingJob(null);
    resetForm();
  };

  const updateJob = async (e) => {
    e.preventDefault();
    try {
      await jobsAPI.update(editingJob, form);
      setEditingJob(null);
      resetForm();
      fetchData();
    } catch (err) { console.error(err); }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    try { await jobsAPI.delete(id); fetchData(); }
    catch (err) { console.error(err); }
  };

  const updateStatus = async (id, status) => {
    try { await applicationsAPI.updateStatus(id, { status }); fetchData(); }
    catch (err) { console.error(err); }
  };

  const statusColor = (s) => ({
    applied: '#3B82F6', under_review: '#F59E0B',
    interview_scheduled: '#8B5CF6', selected: '#10B981', rejected: '#EF4444',
  })[s] || '#6B7280';

  if (loading) return (
    <div className="loading-state">
      <div className="spinner-lg" /><span>Loading dashboard...</span>
    </div>
  );

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  const renderJobForm = (onSubmit, submitLabel, onCancel) => (
    <div className="job-form-wrap">
      <h3>{submitLabel}</h3>
      <form onSubmit={onSubmit} className="job-form">
        <div className="ai-jd-row" style={{marginBottom:12}}>
          <input
            type="text" className="ai-jd-input"
            value={aiFillTitle} onChange={e => setAiFillTitle(e.target.value)}
            placeholder="Enter job title to auto-fill all fields..."
            disabled={aiAutoFill}
          />
          <button type="button" className="btn-ai-jd" onClick={handleAiAutoFill} disabled={aiAutoFill || !aiFillTitle}>
            {aiAutoFill ? 'Filling...' : 'Auto-Fill Entire Job'}
          </button>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Job Title</label>
            <input type="text" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Senior Frontend Developer" required />
          </div>
          <div className="form-group">
            <label>Company URL <span style={{fontWeight:400,color:'#94A3B8',fontSize:11}}>(optional)</span></label>
            <input type="url" name="company_url" value={form.company_url} onChange={handleChange} placeholder="https://company.com" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Location</label>
            <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="e.g. San Francisco, CA" required />
          </div>
          <div className="form-group">
            <label>Salary Range</label>
            <input type="text" name="salary_range" value={form.salary_range} onChange={handleChange} placeholder="e.g. $80K - $120K" required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Experience</label>
            <input type="text" name="experience_required" value={form.experience_required} onChange={handleChange} placeholder="e.g. 3-5 Years" required />
          </div>
          <div className="form-group">
            <label>Employment Type</label>
            <select name="employment_type" value={form.employment_type} onChange={handleChange}>
              <option value="full-time">Full-Time</option>
              <option value="part-time">Part-Time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
            </select>
          </div>
          <div className="form-group checkbox-group">
            <label><input type="checkbox" name="remote" checked={form.remote} onChange={handleChange} /> Remote Position</label>
          </div>
        </div>
        <div className="form-group">
          <label>Description</label>
          <div className="ai-jd-row">
            <input
              type="text" className="ai-jd-input"
              value={aiKeywords} onChange={e => setAiKeywords(e.target.value)}
              placeholder="e.g. Python, FastAPI, MongoDB, 3+ years experience"
              disabled={aiGenerating}
            />
            <button type="button" className="btn-ai-jd" onClick={handleAiGenerate} disabled={aiGenerating || !form.title || !aiKeywords}>
              {aiGenerating ? 'Generating...' : 'AI Generate JD'}
            </button>
          </div>
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Describe the role, responsibilities, and what makes this opportunity special..." rows={4} required />
        </div>
        <div className="form-group">
          <label>Requirements</label>
          <div className="req-input">
            <input type="text" value={reqInput} onChange={e => setReqInput(e.target.value)} placeholder="Add a requirement" />
            <button type="button" onClick={addReq}>Add</button>
            <button type="button" className="btn-ai-reqs" onClick={handleAiRequirements} disabled={aiReqsLoad || !form.description}>
              {aiReqsLoad ? 'Generating...' : 'AI Generate Reqs'}
            </button>
          </div>
          <ul className="req-list">
            {form.requirements.map((r, i) => (
              <li key={i}>{r} <button type="button" onClick={() => remReq(i)}>×</button></li>
            ))}
          </ul>
        </div>
        <div className="job-form-actions">
          <button type="submit" className="btn-submit">{submitLabel}</button>
          <button type="button" className="btn-create is-cancel" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="dashboard-page">
      <div className="dash-header">
        <div className="dash-greeting">
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt="" className="dash-avatar-img" />
          ) : (
            <div className="dash-avatar">{initials(user?.name)}</div>
          )}
          <div>
            <h1>Employer Dashboard</h1>
            <p>Welcome back, {user?.name} • {user?.company_name}</p>
          </div>
        </div>
        <Link to="/profile" className="dash-profile-link">Edit Profile</Link>
      </div>

      <div className="dash-stats">
        <div className="stat-card"><div className="stat-icon">💼</div><h3>Active Jobs</h3><div className="stat-num">{jobs.length}</div></div>
        <div className="stat-card"><div className="stat-icon">📩</div><h3>Applications</h3><div className="stat-num">{applications.length}</div></div>
        <div className="stat-card"><div className="stat-icon">🔍</div><h3>Under Review</h3><div className="stat-num">{applications.filter(a => a.status === 'under_review').length}</div></div>
        <div className="stat-card"><div className="stat-icon">✅</div><h3>Selected</h3><div className="stat-num">{applications.filter(a => a.status === 'selected').length}</div></div>
      </div>

      <div className="dash-tabs">
        <button className={activeTab === 'jobs' ? 'active' : ''} onClick={() => setActiveTab('jobs')}>
          My Jobs ({jobs.length})
        </button>
        <button className={activeTab === 'applications' ? 'active' : ''} onClick={() => setActiveTab('applications')}>
          Applications ({applications.length})
        </button>
      </div>

      {activeTab === 'jobs' && (
        <div className="dash-card">
          {editingJob && renderJobForm(updateJob, 'Update Job', cancelEdit)}

          {!editingJob && (
            <>
              <div className="dash-actions">
                <button className={`btn-create ${showForm ? 'is-cancel' : ''}`} onClick={() => setShowForm(!showForm)}>
                  {showForm ? '✕ Cancel' : '+ Post New Job'}
                </button>
              </div>
              {showForm && renderJobForm(createJob, 'Publish Job', () => { setShowForm(false); resetForm(); })}
            </>
          )}

          {jobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-emoji">📋</div>
              <h3>No jobs posted yet</h3>
              <p>Create your first job posting to start receiving applications from top talent.</p>
            </div>
          ) : (
            <div className="jobs-list">
              {jobs.map(job => (
                <div key={job._id} className="dash-job-card">
                  <h3>{job.title}</h3>
                  <div className="job-meta">
                    <span>📍 {job.location}</span>
                    <span>💰 {job.salary_range}</span>
                    <span>📅 {job.employment_type}</span>
                    {job.remote && <span>🌐 Remote</span>}
                  </div>
                  <div className="job-actions">
                    <Link to={`/jobs/${job._id}`} className="btn-link">View Details</Link>
                    <button onClick={() => startEdit(job)} className="btn-edit">Edit</button>
                    <button onClick={() => deleteJob(job._id)} className="btn-delete">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'applications' && (
        <div className="dash-card">
          {applications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-emoji">📩</div>
              <h3>No applications yet</h3>
              <p>Applications from candidates will appear here once they start applying to your jobs.</p>
            </div>
          ) : (
            <div className="apps-list">
              {[...new Set(applications.map(a => a.job_id))].length > 1 && (
                <div className="ai-rank-bar">
                  <span>AI Rank applications for:</span>
                  <select onChange={e => {
                    const jobId = e.target.value;
                    if (jobId) handleAiRank(jobId);
                  }} defaultValue="">
                    <option value="" disabled>Select a job...</option>
                    {[...new Set(applications.map(a => JSON.stringify({id: a.job_id, title: a.job_title})))].map(s => {
                      const {id, title} = JSON.parse(s);
                      return <option key={id} value={id}>{title}</option>;
                    })}
                  </select>
                  {aiRankingLoad && <span className="ai-ranker-badge">Scoring...</span>}
                </div>
              )}
              {applications.map(app => {
                const rank = rankings[app._id];
                const score = rank?.score;
                return (
                <div key={app._id} className={`app-card ${score !== undefined ? 'app-card-scored' : ''}`}>
                  <div className="app-head">
                    <div>
                      <h3>{app.applicant_name}</h3>
                      <span className="app-email">{app.applicant_email}</span>
                    </div>
                    <div className="app-head-right">
                      {score !== undefined && (
                        <span className={`ai-score-badge ${score >= 70 ? 'high' : score >= 40 ? 'mid' : 'low'}`}>
                          {score}
                        </span>
                      )}
                      <span className="status-badge" style={{ background: statusColor(app.status) }}>
                        {app.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="app-details">
                    <p><strong>Job:</strong> {app.job_title}</p>
                    <p><strong>Applied:</strong> {new Date(app.applied_at).toLocaleDateString()}</p>
                    <a href={`${API_BASE_URL}/api/upload/resume-proxy?url=${encodeURIComponent(app.resume_url)}`} target="_blank" rel="noopener noreferrer">View Resume</a>
                  </div>
                  {rank && (
                    <div className="app-ai-insights">
                      <p className="app-ai-summary">{rank.summary}</p>
                      <div className="app-ai-skills">
                        {rank.matched_skills?.slice(0, 5).map((s, i) => <span key={i} className="skill-match">{s}</span>)}
                        {rank.missing_skills?.slice(0, 3).map((s, i) => <span key={i} className="skill-miss">{s}</span>)}
                      </div>
                    </div>
                  )}
                  <div className="app-actions">
                    <select value={app.status} onChange={e => updateStatus(app._id, e.target.value)} className="status-select">
                      <option value="applied">Applied</option>
                      <option value="under_review">Under Review</option>
                      <option value="interview_scheduled">Interview Scheduled</option>
                      <option value="selected">Selected</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <button
                      type="button" className="btn-ai-score"
                      onClick={() => handleAiRank(app.job_id)}
                      disabled={aiRankingLoad && aiRankingJob === app.job_id}
                    >
                      {aiRankingLoad && aiRankingJob === app.job_id ? '...' : 'AI Score'}
                    </button>
                  </div>
                </div>
              )})}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmployerDashboard;

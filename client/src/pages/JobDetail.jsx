import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useDropzone } from 'react-dropzone';
import {
  MapPin, Dollar, Calendar, Globe, Briefcase, FileText, CheckCircle, XCircle,
  Building, User, Mail, Phone, Linkedin, Code, Heart, BookOpen, Star, ArrowRight,
  Upload, AlertCircle, Zap, Award, Lightbulb, Target
} from '../components/Icons';
import { jobsAPI, applicationsAPI, uploadAPI, aiAPI, API_BASE_URL } from '../services/api';
import { getUser } from '../services/auth';

const MAX_COVER = 1000;

const JobDetail = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user] = useState(getUser());

  const [form, setForm] = useState({
    first_name: '', last_name: '', email: user?.email || '', phone: '',
    linkedin: '', github: '', portfolio: '', resume_url: '',
    cover_letter: '', expected_salary: '', available_from: '', years_of_experience: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [applied, setApplied] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [clLoading, setClLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await jobsAPI.getById(id);
        setJob(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError('File too large. Max 5MB.'); return; }
    setResumeFile(file);
    setError('');

    const fd = new FormData();
    fd.append('file', file);

    setUploading(true);
    setUploadProgress(0);
    try {
      const res = await uploadAPI.uploadResume(fd, {
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / e.total);
          setUploadProgress(pct);
        },
      });
      setForm(prev => ({ ...prev, resume_url: res.data.url }));
      setUploadProgress(100);
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed');
      setResumeFile(null);
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'], 'application/msword': ['.doc'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1, disabled: uploading,
  });

  const removeResume = () => {
    setResumeFile(null);
    setForm(prev => ({ ...prev, resume_url: '' }));
    setUploadProgress(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.resume_url) { setError('Please upload your resume'); return; }
    setError('');
    setSubmitting(true);
    try {
      await applicationsAPI.create({ job_id: id, ...form });
      setApplied(true);
      setShowSuccess(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAiCover = async () => {
    if (!job) return;
    setClLoading(true);
    try {
      const res = await aiAPI.generateCoverLetter({
        job_id: id,
        applicant: {
          first_name: form.first_name || 'Candidate',
          last_name: form.last_name || '',
          email: form.email,
          years_of_experience: form.years_of_experience,
          skills: form.cover_letter ? 'See cover letter' : '',
        },
      });
      setForm(prev => ({ ...prev, cover_letter: res.data.cover_letter }));
    } catch (err) {
      setError(err.response?.data?.detail || 'Cover letter generation failed');
    } finally {
      setClLoading(false);
    }
  };

  const handleAIScore = async () => {
    if (!form.resume_url) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await aiAPI.scoreResume({ job_id: id, resume_url: form.resume_url });
      setAiResult(res.data);
      setShowAiModal(true);
    } catch (err) {
      setAiResult({ error: err.response?.data?.detail || 'AI scoring failed' });
      setShowAiModal(true);
    } finally {
      setAiLoading(false);
    }
  };

  const scoreColor = (s) => {
    if (s >= 80) return '#059669';
    if (s >= 60) return '#D97706';
    return '#DC2626';
  };

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'C';

  if (loading) return (
    <div className="ats-loading">
      <div className="ats-loading-spinner"><div /><div /></div>
      <span>Loading position...</span>
    </div>
  );

  if (!job) return (
    <div className="ats-page">
      <div className="ats-empty">
        <div className="ats-empty-icon"><Briefcase size={32} /></div>
        <h3>Position not found</h3>
        <p>This job may have been filled or removed.</p>
        <Link to="/" className="ats-btn ats-btn-primary" style={{ textDecoration: 'none' }}>Browse Openings</Link>
      </div>
    </div>
  );

  const reqs = Array.isArray(job.requirements) ? job.requirements : [];
  const preferred = job.preferred_skills || [];

  return (
    <div className="ats-page">
      <div className="ats-topbar">
        <Link to="/" className="ats-topbar-link"><ArrowRight size={16} style={{ transform: 'rotate(180deg)' }} /> Back to jobs</Link>
        <span className="ats-topbar-id">#{job._id?.slice(-6) || ''}</span>
      </div>

      {/* ── HERO ── */}
      <div className="ats-hero">
        <div className="ats-hero-badges">
          <span className="ats-badge ats-badge-type">{job.employment_type?.replace('_', ' ')}</span>
          {job.remote && <span className="ats-badge ats-badge-remote"><Globe size={12} /> Remote</span>}
          <span className="ats-badge ats-badge-active">Active</span>
        </div>
        <h1 className="ats-hero-title">{job.title}</h1>
        <div className="ats-hero-company">
          <span className="ats-company-icon">{initials(job.company_name)}</span>
          <span className="ats-company-name">{job.company_name}</span>
        </div>
        <div className="ats-hero-meta">
          <span><MapPin size={15} /> {job.location}</span>
          <span><Dollar size={15} /> {job.salary_range}</span>
          <span><Calendar size={15} /> {job.experience_required}</span>
        </div>
      </div>

      <div className="ats-layout">
        {/* ── LEFT: JOB DETAILS ── */}
        <div className="ats-main">
          {/* About */}
          <div className="ats-card">
            <div className="ats-card-head">
              <Building size={18} />
              <h2>About the Role</h2>
            </div>
            <div className="ats-markdown">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{job.description}</ReactMarkdown>
            </div>
          </div>

          {/* Requirements */}
          {reqs.length > 0 && (
            <div className="ats-card">
              <div className="ats-card-head">
                <CheckCircle size={18} />
                <h2>Requirements</h2>
              </div>
              <div className="ats-checklist">
                {reqs.map((r, i) => (
                  <div className="ats-check-item" key={i}>
                    <span className="ats-check-icon"><CheckCircle size={14} /></span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Preferred */}
          {preferred.length > 0 && (
            <div className="ats-card">
              <div className="ats-card-head">
                <Star size={18} style={{ color: '#F59E0B' }} />
                <h2>Preferred Qualifications</h2>
              </div>
              <div className="ats-checklist">
                {preferred.map((r, i) => (
                  <div className="ats-check-item" key={i}>
                    <span className="ats-check-icon" style={{ color: '#F59E0B' }}><Star size={13} /></span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Info */}
          <div className="ats-card">
            <div className="ats-card-head">
              <FileText size={18} />
              <h2>Position Details</h2>
            </div>
            <div className="ats-info-grid">
              <div className="ats-info-item"><span className="ats-info-label">Location</span><span className="ats-info-val">{job.location}</span></div>
              <div className="ats-info-item"><span className="ats-info-label">Salary</span><span className="ats-info-val">{job.salary_range}</span></div>
              <div className="ats-info-item"><span className="ats-info-label">Experience</span><span className="ats-info-val">{job.experience_required}</span></div>
              <div className="ats-info-item"><span className="ats-info-label">Type</span><span className="ats-info-val">{job.employment_type?.replace('_', ' ')}</span></div>
              <div className="ats-info-item"><span className="ats-info-label">Remote</span><span className="ats-info-val">{job.remote ? 'Yes' : 'No'}</span></div>
              <div className="ats-info-item"><span className="ats-info-label">Posted</span><span className="ats-info-val">{new Date(job.created_at).toLocaleDateString()}</span></div>
              {job.company_url && (
                <div className="ats-info-item">
                  <span className="ats-info-label">Website</span>
                  <span className="ats-info-val">
                    <a href={job.company_url} target="_blank" rel="noopener noreferrer" style={{color:'#6366F1',fontSize:13,textDecoration:'none'}}>
                      {job.company_url.replace(/^https?:\/\//, '').replace(/\/.*$/, '')}
                    </a>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── RIGHT: APPLICATION FORM ── */}
        <div className="ats-sidebar">
          {applied ? (
            <div className="ats-card ats-success-card">
              <div className="ats-success-icon"><CheckCircle size={32} /></div>
              <h3>Application Submitted</h3>
              <p>Your application for <strong>{job.title}</strong> has been received. Track its status in your dashboard.</p>
              <Link to={user?.role === 'job_seeker' ? '/seeker/dashboard' : '/'} className="ats-btn ats-btn-primary" style={{ textDecoration: 'none' }}>
                View Dashboard <ArrowRight size={15} />
              </Link>
            </div>
          ) : user?.role === 'employer' || user?.role === 'admin' ? (
            <div className="ats-card">
              <div className="ats-card-head"><AlertCircle size={18} /><h2>Employer View</h2></div>
              <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6 }}>You're viewing this as an employer. Applicants will see the application form here.</p>
            </div>
          ) : user?.role === 'job_seeker' ? (
            <div className="ats-card ats-form-card">
              <div className="ats-card-head"><FileText size={18} /><h2>Apply for this Job</h2></div>

              {error && <div className="ats-msg ats-msg-error"><AlertCircle size={14} /> {error}</div>}

              <form onSubmit={handleSubmit} className="ats-form">
                <div className="ats-form-row">
                  <div className="ats-field">
                    <label>First Name <span className="req">*</span></label>
                    <input name="first_name" value={form.first_name} onChange={handleChange} placeholder="John" required />
                  </div>
                  <div className="ats-field">
                    <label>Last Name <span className="req">*</span></label>
                    <input name="last_name" value={form.last_name} onChange={handleChange} placeholder="Doe" required />
                  </div>
                </div>

                <div className="ats-form-row">
                  <div className="ats-field">
                    <label>Email <span className="req">*</span></label>
                    <div className="ats-input-icon"><Mail size={14} /><input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@company.com" required /></div>
                  </div>
                  <div className="ats-field">
                    <label>Phone <span className="req">*</span></label>
                    <div className="ats-input-icon"><Phone size={14} /><input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+92 300 1234567" required /></div>
                  </div>
                </div>

                <div className="ats-field">
                  <label>LinkedIn Profile <span className="opt">(optional)</span></label>
                  <div className="ats-input-icon"><Linkedin size={14} /><input name="linkedin" value={form.linkedin} onChange={handleChange} placeholder="https://linkedin.com/in/..." /></div>
                </div>
                <div className="ats-form-row">
                  <div className="ats-field">
                    <label>GitHub <span className="opt">(optional)</span></label>
                    <div className="ats-input-icon"><Code size={14} /><input name="github" value={form.github} onChange={handleChange} placeholder="https://github.com/..." /></div>
                  </div>
                  <div className="ats-field">
                    <label>Portfolio <span className="opt">(optional)</span></label>
                    <div className="ats-input-icon"><BookOpen size={14} /><input name="portfolio" value={form.portfolio} onChange={handleChange} placeholder="https://..." /></div>
                  </div>
                </div>

                {/* Resume Upload */}
                <div className="ats-field">
                  <label>Resume <span className="req">*</span></label>
                  {!form.resume_url ? (
                    <div {...getRootProps()} className={`ats-dropzone${isDragActive ? ' ats-dropzone-active' : ''}${uploading ? ' ats-dropzone-disabled' : ''}`}>
                      <input {...getInputProps()} />
                      <div className="ats-dropzone-icon"><Upload size={22} /></div>
                      {isDragActive ? <p>Drop your resume here</p> : <p>Drag & drop your resume, or <span>browse</span></p>}
                      <span className="ats-dropzone-hint">PDF, DOC, DOCX up to 5MB</span>
                    </div>
                  ) : (
                    <div className="ats-file-card">
                      <div className="ats-file-info">
                        <span className="ats-file-icon"><FileText size={18} /></span>
                        <div>
                          <span className="ats-file-name">{resumeFile?.name || 'Resume uploaded'}</span>
                          <span className="ats-file-size">{resumeFile ? `${(resumeFile.size / 1024).toFixed(0)} KB` : ''}</span>
                        </div>
                      </div>
                      <div className="ats-file-actions">
                        {form.resume_url && (
                          <a href={`${API_BASE_URL}/api/upload/resume-proxy?url=${encodeURIComponent(form.resume_url)}`} target="_blank" rel="noopener noreferrer" className="ats-file-btn" title="Download">⬇</a>
                        )}
                        <button type="button" className="ats-file-btn" onClick={removeResume} title="Remove">✕</button>
                      </div>
                    </div>
                  )}
                  {uploading && (
                    <div className="ats-progress-wrap">
                      <div className="ats-progress-bar"><div className="ats-progress-fill" style={{ width: `${uploadProgress}%` }} /></div>
                      <span className="ats-progress-text">{uploadProgress}%</span>
                    </div>
                  )}
                </div>

                {/* Cover Letter */}
                <div className="ats-field">
                  <label>Cover Letter <span className="opt">(optional)</span></label>
                  <div className="ats-cl-row">
                    <button type="button" className="ats-btn ats-btn-ai ats-btn-cl" onClick={handleAiCover} disabled={clLoading}>
                      {clLoading ? 'AI Writing...' : 'AI Write Cover Letter'}
                    </button>
                  </div>
                  <textarea name="cover_letter" value={form.cover_letter} onChange={handleChange} placeholder="Explain why you're a good fit for this role. Mention your experience, skills, and why you'd like to join the company." rows={4} maxLength={MAX_COVER} />
                  <span className="ats-char-count">{form.cover_letter.length}/{MAX_COVER}</span>
                </div>

                <div className="ats-form-row">
                  <div className="ats-field">
                    <label>Expected Salary <span className="opt">(optional)</span></label>
                    <div className="ats-input-icon"><Dollar size={14} /><input name="expected_salary" value={form.expected_salary} onChange={handleChange} placeholder="e.g. $50,000" /></div>
                  </div>
                  <div className="ats-field">
                    <label>Years of Exp. <span className="opt">(optional)</span></label>
                    <input name="years_of_experience" value={form.years_of_experience} onChange={handleChange} placeholder="e.g. 3" />
                  </div>
                </div>

                <div className="ats-field">
                  <label>Available From <span className="opt">(optional)</span></label>
                  <input type="date" name="available_from" value={form.available_from} onChange={handleChange} />
                </div>

                {form.resume_url && !aiResult && (
                  <button type="button" className="ats-btn ats-btn-ai" onClick={handleAIScore} disabled={aiLoading}>
                    <Zap size={15} /> {aiLoading ? 'AI is analyzing...' : 'AI Score My Resume'}
                  </button>
                )}
                {aiResult && !aiResult.error && (
                  <button type="button" className="ats-btn ats-btn-ai ats-btn-ai-done" onClick={() => setShowAiModal(true)}>
                    <Award size={15} /> View AI Analysis ({aiResult.score}/100)
                  </button>
                )}
                <button type="submit" className="ats-btn ats-btn-primary ats-btn-submit" disabled={submitting || uploading}>
                  {submitting ? 'Submitting...' : uploading ? 'Uploading resume...' : 'Submit Application'}
                </button>
                <p className="ats-form-footer">Your information will be shared with the employer.</p>
              </form>
            </div>
          ) : (
            <div className="ats-card">
              <div className="ats-card-head"><User size={18} /><h2>Sign in to Apply</h2></div>
              <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, marginBottom: 16 }}>Please sign in as a job seeker to apply for this position.</p>
              <Link to="/login?redirect=job" className="ats-btn ats-btn-primary" style={{ textDecoration: 'none' }}>Sign In <ArrowRight size={15} /></Link>
            </div>
          )}
        </div>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="ats-modal-overlay" onClick={() => setShowSuccess(false)}>
          <div className="ats-modal" onClick={e => e.stopPropagation()}>
            <div className="ats-modal-icon"><CheckCircle size={28} /></div>
            <h3>Application Submitted!</h3>
            <p>Your resume and details have been sent to <strong>{job.company_name}</strong>. Track your application status from your dashboard.</p>
            <div className="ats-modal-actions">
              <Link to="/seeker/dashboard" className="ats-btn ats-btn-primary" style={{ textDecoration: 'none' }}>View Dashboard</Link>
              <button className="ats-btn ats-btn-ghost" onClick={() => setShowSuccess(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* AI Score Modal */}
      {showAiModal && (
        <div className="ats-modal-overlay" onClick={() => setShowAiModal(false)}>
          <div className="ats-modal ats-ai-modal" onClick={e => e.stopPropagation()}>
            {aiResult?.error ? (
              <>
                <div className="ats-modal-icon" style={{ color: '#DC2626' }}><AlertCircle size={28} /></div>
                <h3>AI Analysis Failed</h3>
                <p>{aiResult.error}</p>
              </>
            ) : aiResult ? (
              <>
                <div className="ats-ai-score-wrap">
                  <div className="ats-ai-score-ring" style={{ background: `conic-gradient(${scoreColor(aiResult.score)} ${aiResult.score * 3.6}deg, rgba(148,163,184,0.15) 0deg)` }}>
                    <div className="ats-ai-score-inner">
                      <span className="ats-ai-score-num" style={{ color: scoreColor(aiResult.score) }}>{aiResult.score}</span>
                      <span className="ats-ai-score-label">Match</span>
                    </div>
                  </div>
                </div>

                <div className="ats-ai-section">
                  <div className="ats-ai-section-head"><Lightbulb size={16} /> Summary</div>
                  <p className="ats-ai-text">{aiResult.summary}</p>
                </div>

                <div className="ats-ai-grid">
                  <div className="ats-ai-col">
                    <div className="ats-ai-col-head" style={{ color: '#059669' }}>Strengths</div>
                    <ul className="ats-ai-list">
                      {(aiResult.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div className="ats-ai-col">
                    <div className="ats-ai-col-head" style={{ color: '#DC2626' }}>Gaps</div>
                    <ul className="ats-ai-list ats-ai-list-warn">
                      {(aiResult.gaps || []).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="ats-ai-section">
                  <div className="ats-ai-section-head"><Target size={16} /> Matched Skills</div>
                  <div className="ats-ai-chips">
                    {(aiResult.matched_skills || []).map((s, i) => <span className="ats-ai-chip ats-ai-chip-match" key={i}>{s}</span>)}
                    {(aiResult.matched_skills || []).length === 0 && <span className="ats-ai-empty">None detected</span>}
                  </div>
                </div>

                <div className="ats-ai-section">
                  <div className="ats-ai-section-head" style={{ color: '#DC2626' }}>Missing Skills</div>
                  <div className="ats-ai-chips">
                    {(aiResult.missing_skills || []).map((s, i) => <span className="ats-ai-chip ats-ai-chip-miss" key={i}>{s}</span>)}
                    {(aiResult.missing_skills || []).length === 0 && <span className="ats-ai-empty">None — great fit!</span>}
                  </div>
                </div>

                <div className="ats-ai-section">
                  <div className="ats-ai-section-head"><Lightbulb size={16} /> Suggestions</div>
                  <ul className="ats-ai-list ats-ai-list-suggest">
                    {(aiResult.suggestions || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </>
            ) : null}

            <div className="ats-modal-actions">
              <button className="ats-btn ats-btn-primary" onClick={() => setShowAiModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;

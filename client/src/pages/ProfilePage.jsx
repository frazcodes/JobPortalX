import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { authAPI, uploadAPI, aiAPI } from '../services/api';
import { getUser, updateUser } from '../services/auth';
import { User, Mail, Briefcase, Code, Upload, CheckCircle, AlertCircle, Camera, FileText, Zap } from '../components/Icons';

const ProfilePage = () => {
  const navigate = useNavigate();
  const currentUser = getUser();

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    company_name: currentUser?.company_name || '',
    company_url: currentUser?.company_url || '',
    skills: currentUser?.skills || [],
  });
  const [skillInput, setSkillInput] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatar_url || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [resumeUrl, setResumeUrl] = useState(currentUser?.resume_url || '');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [aiParseMsg, setAiParseMsg] = useState('');

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setMsg({ type: 'error', text: 'Max 2MB' }); return; }
    setAvatarFile(file);
    setMsg({ type: '', text: '' });

    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const res = await uploadAPI.uploadPhoto(fd);
      const url = res.data.url;
      setAvatarUrl(url);
      const updated = { ...currentUser, avatar_url: url };
      updateUser(updated);
      setMsg({ type: 'success', text: 'Photo uploaded' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.detail || 'Upload failed' });
      setAvatarFile(null);
    } finally {
      setUploading(false);
    }
  }, [currentUser]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop, accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 1, disabled: uploading,
  });

  const onDropResume = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setMsg({ type: 'error', text: 'Max 5MB' }); return; }
    setMsg({ type: '', text: '' });
    setAiParseMsg('');

    const fd = new FormData();
    fd.append('file', file);
    setUploadingResume(true);
    try {
      const res = await uploadAPI.uploadResume(fd);
      setResumeUrl(res.data.url);
      const updated = { ...currentUser, resume_url: res.data.url };
      updateUser(updated);
      setMsg({ type: 'success', text: 'Resume uploaded' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.detail || 'Upload failed' });
    } finally {
      setUploadingResume(false);
    }
  }, [currentUser]);

  const { getRootProps: getResumeProps, getInputProps: getResumeInputProps } = useDropzone({
    onDrop: onDropResume, accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1, disabled: uploadingResume || parsing,
  });

  const handleAiParse = async () => {
    if (!resumeUrl) return;
    setParsing(true);
    setAiParseMsg('');
    try {
      const res = await aiAPI.parseResume();
      const data = res.data;
      setForm(prev => ({
        ...prev,
        name: data.name || prev.name,
        skills: data.skills?.length ? data.skills : prev.skills,
      }));
      setAiParseMsg('Profile auto-filled from resume!');
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        setAiParseMsg(detail[0]?.msg || 'Parse failed');
      } else {
        setAiParseMsg(typeof detail === 'string' ? detail : 'Parse failed');
      }
    } finally {
      setParsing(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      setForm(p => ({ ...p, skills: [...p.skills, skillInput.trim()] }));
      setSkillInput('');
    }
  };
  const remSkill = (i) => setForm(p => ({ ...p, skills: p.skills.filter((_, idx) => idx !== i) }));

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      const data = { name: form.name };
      if (currentUser?.role === 'employer') {
        data.company_name = form.company_name;
        data.company_url = form.company_url || null;
      }
      if (currentUser?.role === 'job_seeker') data.skills = form.skills;
      if (avatarUrl) data.avatar_url = avatarUrl;
      if (resumeUrl) data.resume_url = resumeUrl;

      const res = await authAPI.updateProfile(data);
      updateUser({
        ...currentUser,
        name: form.name,
        company_name: data.company_name || currentUser?.company_name,
        company_url: data.company_url || currentUser?.company_url,
        avatar_url: avatarUrl || currentUser?.avatar_url,
        resume_url: resumeUrl || currentUser?.resume_url,
        skills: data.skills || currentUser?.skills,
      });
      setMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.detail || 'Update failed' });
    } finally {
      setSaving(false);
    }
  };

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-side">
          <div className="profile-avatar-wrap">
            {avatarUrl ? <img src={avatarUrl} alt="avatar" className="profile-avatar-img" />
              : <div className="profile-avatar-init">{initials(form.name)}</div>}
            <div className="profile-avatar-overlay" {...getRootProps()}>
              <input {...getInputProps()} />
              <Camera size={20} />
              <span>Change</span>
            </div>
          </div>
          <div className="profile-role-badge">
            {currentUser?.role === 'employer' ? <Briefcase size={14} /> : <User size={14} />}
            {currentUser?.role === 'employer' ? 'Employer' : 'Job Seeker'}
          </div>
          <div className="profile-email-display">
            <Mail size={14} /> {currentUser?.email}
          </div>
        </div>

        <form className="profile-form" onSubmit={handleSubmit}>
          <h2>Edit Profile</h2>

          {msg.text && (
            <div className={`profile-msg profile-msg-${msg.type}`}>
              {msg.type === 'success' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
              {msg.text}
            </div>
          )}

          <div className="profile-field">
            <label>Full Name</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Your name" required />
          </div>

          {currentUser?.role === 'employer' && (
            <>
              <div className="profile-field">
                <label>Company Name</label>
                <input name="company_name" value={form.company_name} onChange={handleChange} placeholder="Company name" />
              </div>
              <div className="profile-field">
                <label>Company Website <span className="opt">(optional)</span></label>
                <input name="company_url" value={form.company_url} onChange={handleChange} placeholder="https://example.com" />
              </div>
            </>
          )}

          {currentUser?.role === 'job_seeker' && (
            <>
              <div className="profile-field">
                <label>Skills</label>
                <div className="profile-skill-input">
                  <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                    placeholder="Add a skill" onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                  <button type="button" onClick={addSkill}>Add</button>
                </div>
                <div className="profile-skills">
                  {form.skills.map((s, i) => (
                    <span key={i} className="profile-skill-tag">{s} <button type="button" onClick={() => remSkill(i)}>×</button></span>
                  ))}
                </div>
              </div>

              <div className="profile-field">
                <label>Resume <span className="opt">(PDF, max 5MB)</span></label>
                <div className="profile-resume-zone" {...getResumeProps()}>
                  <input {...getResumeInputProps()} />
                  {uploadingResume ? (
                    <span>Uploading...</span>
                  ) : resumeUrl ? (
                    <span><FileText size={16} /> Resume uploaded — drop new PDF to replace</span>
                  ) : (
                    <span><Upload size={16} /> Drop your resume PDF here, or click to browse</span>
                  )}
                </div>
                {resumeUrl && (
                  <div className="profile-resume-actions">
                    <button type="button" className="btn-ai-jd" onClick={handleAiParse} disabled={parsing}>
                      {parsing ? 'Parsing...' : <><Zap size={14} /> Parse Resume with AI</>}
                    </button>
                    {aiParseMsg && <span className={`profile-parse-msg ${aiParseMsg.includes('failed') || aiParseMsg.includes('Fail') ? 'error' : 'success'}`}>{aiParseMsg}</span>}
                  </div>
                )}
              </div>
            </>
          )}

          <div className="profile-actions">
            <button type="submit" className="profile-btn profile-btn-primary" disabled={saving || uploading || uploadingResume}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" className="profile-btn profile-btn-ghost" onClick={() => navigate(-1)}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;

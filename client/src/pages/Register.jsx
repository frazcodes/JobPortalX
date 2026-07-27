import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Briefcase, Building, Eye, EyeOff } from '../components/Icons';
import { authAPI } from '../services/api';
import Toast from '../components/Toast';

const Register = () => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'job_seeker', company_name: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authAPI.register(form);
      setToast({ message: 'Account created successfully!', type: 'success' });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="auth-card">
        <Link to="/" className="auth-brand">
          <div className="brand-icon">JP</div>
          <span className="brand-text">JobPortal</span>
        </Link>
        <p className="auth-sub">Create your account and get started</p>
        {error && <div className="msg-error">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Full Name</label>
            <div className="input-icon-wrap">
              <User size={16} className="input-icon" />
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required />
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <div className="input-icon-wrap">
              <Mail size={16} className="input-icon" />
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@company.com" required />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon" />
              <input type={showPwd ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="Create a strong password" required minLength={6} />
              <button type="button" className="pwd-toggle" onClick={() => setShowPwd(!showPwd)} tabIndex={-1}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label>I want to join as</label>
            <div className="input-icon-wrap">
              <Briefcase size={16} className="input-icon" />
              <select name="role" value={form.role} onChange={handleChange} required>
                <option value="job_seeker">Job Seeker — Find Jobs</option>
                <option value="employer">Employer — Hire Talent</option>
              </select>
            </div>
          </div>
          {form.role === 'employer' && (
            <div className="form-group">
              <label>Company Name</label>
              <div className="input-icon-wrap">
                <Building size={16} className="input-icon" />
                <input type="text" name="company_name" value={form.company_name} onChange={handleChange} placeholder="Your Company Ltd." required />
              </div>
            </div>
          )}
          <button type="submit" className="btn-auth" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

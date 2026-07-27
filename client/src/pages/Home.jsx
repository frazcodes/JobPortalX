import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import JobCard from '../components/JobCard';
import AnimatedSection from '../components/AnimatedSection';
import { Search, MapPin, Briefcase, User, Code, Palette, BarChart, Heart, BookOpen, Shield, TrendingUp, ArrowRight } from '../components/Icons';
import { jobsAPI } from '../services/api';

const SKELETON_COUNT = 6;

const SkeletonGrid = () => (
  <div className="jobs-grid">
    {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
      <div key={i} className="skel-card" style={{ animationDelay: `${i * 0.05}s` }}>
        <div className="skel-row">
          <div className="skel-box skel-avatar" />
          <div style={{ flex: 1 }}>
            <div className="skel-box skel-line" style={{ width: '70%', marginBottom: 8 }} />
            <div className="skel-box skel-line-sm" />
          </div>
        </div>
        <div className="skel-tags">
          <div className="skel-box skel-tag" />
          <div className="skel-box skel-tag" />
          <div className="skel-box skel-tag" style={{ width: 60 }} />
        </div>
        <div className="skel-footer">
          <div className="skel-box" style={{ width: 100, height: 16, borderRadius: 8 }} />
          <div className="skel-box skel-btn" />
        </div>
      </div>
    ))}
  </div>
);

const CATEGORIES = [
  { icon: Code, name: 'Technology', count: '2,450', color: '#4F46E5', bg: 'rgba(79,70,229,0.08)' },
  { icon: Palette, name: 'Design', count: '890', color: '#EC4899', bg: 'rgba(236,72,153,0.08)' },
  { icon: BarChart, name: 'Marketing', count: '1,230', color: '#F59E0B', bg: 'rgba(245,158,11,0.08)' },
  { icon: Heart, name: 'Healthcare', count: '1,100', color: '#10B981', bg: 'rgba(16,185,129,0.08)' },
  { icon: BookOpen, name: 'Education', count: '540', color: '#8B5CF6', bg: 'rgba(139,92,246,0.08)' },
  { icon: Shield, name: 'Finance', count: '670', color: '#06B6D4', bg: 'rgba(6,182,212,0.08)' },
];

const STEPS = [
  { icon: User, title: 'Create Account', desc: 'Sign up in under two minutes as a job seeker or employer.', color: '#4F46E5' },
  { icon: Search, title: 'Find Opportunities', desc: 'Browse thousands of curated jobs with intelligent filters.', color: '#7C3AED' },
  { icon: TrendingUp, title: 'Get Hired', desc: 'Apply seamlessly, track your progress, and land your dream role.', color: '#EC4899' },
];

const TRUST_COMPANIES = [
  { name: 'Google', color: '#4285F4' }, { name: 'Microsoft', color: '#00A4EF' },
  { name: 'Amazon', color: '#FF9900' }, { name: 'Meta', color: '#1877F2' },
  { name: 'Apple', color: '#555' }, { name: 'Netflix', color: '#E50914' },
  { name: 'Spotify', color: '#1DB954' }, { name: 'Stripe', color: '#635BFF' },
];

const TYPING_WORDS = ['Dream Job', 'Perfect Role', 'Great Career', 'Right Fit'];
const TRENDING_TAGS = ['Frontend', 'React', 'Data Science', 'DevOps', 'UI/UX'];

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typingIndex, setTypingIndex] = useState(0);
  const [typingText, setTypingText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const jobsRef = useRef(null);
  const [filters, setFilters] = useState({
    search: '', location: '', employment_type: '', remote: false, category: '',
  });

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.location) params.location = filters.location;
      if (filters.employment_type) params.employment_type = filters.employment_type;
      if (filters.remote) params.remote = true;
      if (filters.category) params.search = filters.category;
      const res = await jobsAPI.getAll(params);
      setJobs(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  useEffect(() => {
    const current = TYPING_WORDS[typingIndex];
    let timeout;
    if (!deleting && typingText === current) {
      timeout = setTimeout(() => setDeleting(true), 2000);
    } else if (deleting && typingText === '') {
      setDeleting(false);
      setTypingIndex(i => (i + 1) % TYPING_WORDS.length);
    } else {
      timeout = setTimeout(() => {
        setTypingText(deleting ? current.slice(0, typingText.length - 1) : current.slice(0, typingText.length + 1));
      }, deleting ? 30 : 70);
    }
    return () => clearTimeout(timeout);
  }, [typingText, deleting, typingIndex]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const filterByCategory = (name) => {
    setFilters(p => ({ ...p, category: p.category === name ? '' : name }));
    setTimeout(() => jobsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  return (
    <>
      {/* ─── HERO ─── */}
      <section className="hero">
        <div className="hero-grid" />
        <div className="hero-glow hero-glow-1" />
        <div className="hero-glow hero-glow-2" />
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot live" />
            <span><strong>10,000+</strong> active opportunities from top companies</span>
          </div>
          <h1>
            Find Your <span className="gradient-text-highlight">{typingText}<span className="cursor-blink">|</span></span>
          </h1>
          <p>Connect with leading companies and discover roles that match your ambition. Your next big opportunity is just a click away.</p>
          <div className="hero-search">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              name="search"
              placeholder="Job title, skill, or company..."
              value={filters.search}
              onChange={handleChange}
            />
            <div className="divider" />
            <select name="employment_type" value={filters.employment_type} onChange={handleChange}>
              <option value="">All Types</option>
              <option value="full-time">Full-Time</option>
              <option value="part-time">Part-Time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
            </select>
            <button className="btn-hero-search" onClick={() => { fetchJobs(); jobsRef.current?.scrollIntoView({ behavior: 'smooth' }); }}>
              Search Jobs <ArrowRight size={16} />
            </button>
          </div>
          <div className="hero-trending">
            <span className="trending-label">Trending:</span>
            {TRENDING_TAGS.map((tag, i) => (
              <button key={i} className="trending-tag" onClick={() => setFilters(p => ({ ...p, search: tag }))}>
                {tag}
              </button>
            ))}
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><div className="num">10K+</div><div className="label">Active Jobs</div></div>
            <div className="hero-stat"><div className="num">5K+</div><div className="label">Companies</div></div>
            <div className="hero-stat"><div className="num">50K+</div><div className="label">Job Seekers</div></div>
          </div>
        </div>
      </section>

      {/* ─── TRUST BAR ─── */}
      <div className="trust-bar">
        <div className="trust-inner">
          <span className="trust-label">Trusted by talent from leading companies</span>
          <div className="trust-logos">
            {TRUST_COMPANIES.map((c, i) => (
              <div key={i} className="trust-badge" style={{ '--brand-color': c.color }}>
                <span className="trust-letter">{c.name[0]}</span>
                <span className="trust-name">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── CATEGORIES ─── */}
      <AnimatedSection className="categories-section">
        <div className="categories-inner">
          <div className="section-label">
            <span className="label-pill">Browse by Field</span>
          </div>
          <h2 className="section-title">Explore Categories</h2>
          <p className="section-desc">Find your perfect role across leading industries and domains.</p>
          <div className="categories-grid">
            {CATEGORIES.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <button
                  key={i}
                  className={`category-card ${filters.category === cat.name ? 'active' : ''}`}
                  style={{ '--card-accent': cat.color, '--card-bg': cat.bg, '--i': i }}
                  onClick={() => filterByCategory(cat.name)}
                >
                  <span className="category-icon-wrap" style={{ background: cat.bg, color: cat.color }}>
                    <Icon size={22} />
                  </span>
                  <span className="category-name">{cat.name}</span>
                  <span className="category-count">{cat.count} openings</span>
                </button>
              );
            })}
          </div>
        </div>
      </AnimatedSection>

      {/* ─── HOW IT WORKS ─── */}
      <AnimatedSection className="how-section">
        <div className="how-inner">
          <div className="section-label">
            <span className="label-pill">Simple Process</span>
          </div>
          <h2 className="section-title">How It Works</h2>
          <p className="section-desc">Get started in three simple steps and take the next step in your career journey.</p>
          <div className="steps-track">
            <div className="steps-connector" />
            <div className="steps-grid">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={i} className="step-card" style={{ '--step-accent': step.color, '--i': i }}>
                    <div className="step-icon-wrap" style={{ background: `${step.color}12`, color: step.color }}>
                      <Icon size={24} />
                    </div>
                    <h3 className="step-title">{step.title}</h3>
                    <p className="step-desc">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* ─── JOBS ─── */}
      <div className="filters-bar" ref={jobsRef}>
        <div className="filters-inner">
          <div className="filter-chip">
            <MapPin size={14} className="chip-icon" />
            <input type="text" name="location" placeholder="Location" value={filters.location} onChange={handleChange} />
          </div>
          <div className="filter-chip">
            <Briefcase size={14} className="chip-icon" />
            <select name="employment_type" value={filters.employment_type} onChange={handleChange}>
              <option value="">Job Type</option>
              <option value="full-time">Full-Time</option>
              <option value="part-time">Part-Time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
            </select>
          </div>
          <label className="filter-toggle">
            <input type="checkbox" name="remote" checked={filters.remote} onChange={handleChange} />
            Remote Only
          </label>
          {filters.category && (
            <button className="filter-clear" onClick={() => setFilters(p => ({ ...p, category: '' }))}>
              ✕ {filters.category}
            </button>
          )}
        </div>
      </div>

      <div className="page-section">
        <AnimatedSection className="section-top">
          <div>
            <h2>
              {filters.search || filters.location || filters.employment_type || filters.remote || filters.category
                ? 'Search Results' : 'Latest Opportunities'}
            </h2>
            {!loading && <span className="count">{jobs.length} jobs found</span>}
          </div>
        </AnimatedSection>

        {loading ? (
          <SkeletonGrid />
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-wrap"><Search size={28} /></div>
            <h3>No matching jobs</h3>
            <p>Try adjusting your search filters or browse all available positions.</p>
            <button className="btn-empty" onClick={() => setFilters({ search: '', location: '', employment_type: '', remote: false, category: '' })}>
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="jobs-grid">
            {jobs.map((job, i) => (
              <JobCard key={job._id} job={job} index={i} />
            ))}
          </div>
        )}
      </div>

      {/* ─── CTA ─── */}
      <AnimatedSection className="cta-section">
        <div className="cta-glow" />
        <div className="cta-content">
          <div className="section-label">
            <span className="label-pill" style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)' }}>Get Started Today</span>
          </div>
          <h2 className="cta-title">Ready to Take the Next Step?</h2>
          <p className="cta-desc">Join thousands of professionals who have found their dream career through JobPortal.</p>
          <div className="cta-buttons">
            <Link to="/register" className="btn-cta-primary">
              Create Free Account <ArrowRight size={18} />
            </Link>
            <Link to="/" className="btn-cta-secondary">Browse Jobs</Link>
          </div>
        </div>
      </AnimatedSection>
    </>
  );
};

export default Home;

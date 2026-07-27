import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Globe, ArrowRight, Clock } from './Icons';

const JobCard = ({ job, index = 0 }) => {
  const initials = (name) =>
    name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'C';

  const typeColor = (type) => {
    const map = {
      'full-time': { bg: 'rgba(79,70,229,0.1)', fg: '#4F46E5' },
      'part-time': { bg: 'rgba(245,158,11,0.12)', fg: '#D97706' },
      'contract': { bg: 'rgba(244,63,94,0.1)', fg: '#E11D48' },
      'internship': { bg: 'rgba(16,185,129,0.1)', fg: '#059669' },
    };
    return map[type] || { bg: 'rgba(79,70,229,0.08)', fg: '#4F46E5' };
  };

  const typeInfo = typeColor(job.employment_type);

  return (
    <div className="job-card" style={{ animationDelay: `${index * 0.07}s` }}>
      <div className="jc-top">
        <div className="jc-company-row">
          <div className="jc-avatar-wrap">
            {job.employer_avatar ? (
              <img src={job.employer_avatar} alt="" className="jc-avatar" />
            ) : (
              <div className="jc-avatar-fallback">{initials(job.company_name)}</div>
            )}
          </div>
          <div className="jc-company-meta">
            <span className="jc-company-name">{job.company_name}</span>
            <div className="jc-type-row">
              <span
                className="jc-type-tag"
                style={{ background: typeInfo.bg, color: typeInfo.fg }}
              >
                {job.employment_type?.replace('_', ' ')}
              </span>
              {job.remote && <span className="jc-remote-badge">Remote</span>}
            </div>
          </div>
        </div>
      </div>

      <h3 className="jc-title">{job.title}</h3>

      <div className="jc-meta">
        <span className="jc-meta-item">
          <MapPin size={13} />
          {job.location}
        </span>
        <span className="jc-meta-item">
          <Briefcase size={13} />
          {job.experience_required}
        </span>
        <span className="jc-meta-item">
          <Clock size={13} />
          {new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
      </div>

      <div className="jc-footer">
        <span className="jc-salary">{job.salary_range}</span>
        <Link to={`/jobs/${job._id}`} className="jc-cta">
          <span>View Details</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};

export default JobCard;

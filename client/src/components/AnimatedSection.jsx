import React from 'react';
import useInView from '../hooks/useInView';

const AnimatedSection = ({ children, className = '', style = {}, delay = 0, once = true }) => {
  const [ref, inView] = useInView({ once, threshold: 0.08 });

  return (
    <div
      ref={ref}
      className={`reveal ${inView ? 'reveal-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
};

export default AnimatedSection;

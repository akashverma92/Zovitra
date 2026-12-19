import React from 'react';

export function Card({ children, className = '', glass = false, hover = false, ...props }) {
  const base = glass
    ? 'bg-white/85 backdrop-blur-xl border border-white/50 shadow-2xl shadow-slate-900/15'
    : 'bg-white border border-slate-200/90 shadow-sm';
  const hoverStyles = hover
    ? 'transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-slate-900/10'
    : '';

  return (
    <div className={`rounded-3xl ${base} ${hoverStyles} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={`p-6 ${className}`}>{children}</div>;
}

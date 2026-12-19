import React from 'react';

const TONES = {
  blue: 'bg-blue-50 text-blue-700 border-blue-200/70',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  amber: 'bg-amber-50 text-amber-700 border-amber-200/70',
  rose: 'bg-rose-50 text-rose-700 border-rose-200/70',
  teal: 'bg-teal-50 text-teal-700 border-teal-200/70',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  darkGlass: 'bg-slate-900/80 backdrop-blur-md text-white border-white/15',
  lightGlass: 'bg-white/15 backdrop-blur-md text-cyan-200 border-white/25',
};

export function Badge({ children, tone = 'blue', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${TONES[tone] || TONES.blue} ${className}`}
    >
      {children}
    </span>
  );
}

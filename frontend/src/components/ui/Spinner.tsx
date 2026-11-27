import React from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  branded?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-7 w-7 border-2',
  lg: 'h-10 w-10 border-[2.5px]',
};

export function Spinner({ size = 'md', branded = false, className = '' }: SpinnerProps) {
  if (branded) {
    return (
      <div
        role="status"
        aria-label="Loading"
        className={`relative inline-flex h-16 w-16 items-center justify-center ${className}`}
      >
        {/* Outer Orbit Ring */}
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900 border-r-indigo-600" />
        {/* Inner Counter-Orbit Ring */}
        <span
          className="absolute inset-1.5 animate-spin rounded-full border border-slate-200/80 border-b-indigo-500"
          style={{ animationDirection: 'reverse', animationDuration: '1.4s' }}
        />
        {/* Multi-Tenant Company Logo Centerpiece */}
        <BrandLogo size="sm" className="h-9 w-9 shadow-sm" />
      </div>
    );
  }

  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-slate-200 border-t-slate-900 border-r-indigo-600 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}

export function FullPageLoader({ label = 'Loading workspace...' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4">
      <div className="flex flex-col items-center">
        {/* Orbital Multi-Company Logo Spinner */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          {/* Subtle Ambient Ring */}
          <span className="absolute inset-0 rounded-full border border-slate-100 bg-slate-50/60" />
          {/* Primary Fast Orbit */}
          <span
            className="absolute inset-0 animate-spin rounded-full border-[2.5px] border-transparent border-t-slate-950 border-r-indigo-600"
            style={{ animationDuration: '0.95s' }}
          />
          {/* Secondary Reverse Orbit */}
          <span
            className="absolute inset-2.5 animate-spin rounded-full border-[1.5px] border-transparent border-b-sky-500 border-l-indigo-400/70"
            style={{ animationDirection: 'reverse', animationDuration: '1.6s' }}
          />
          {/* Centerpiece Multi-Company Prism Logo */}
          <BrandLogo size="lg" className="shadow-lg shadow-indigo-950/20" />
        </div>

        <div className="mt-5 text-center">
          <div className="text-sm font-bold tracking-tight text-slate-950">Softlligence Cloud</div>
          <p className="mt-1 text-xs font-medium text-slate-400">{label}</p>
        </div>
      </div>
    </div>
  );
}

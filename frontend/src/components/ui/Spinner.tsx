import React from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-9 w-9 border-[2.5px]',
};

export function Spinner({ size = 'md', className = '' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-slate-200 border-t-slate-900 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}

export function FullPageLoader({ label = 'Loading workspace...' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <div className="flex flex-col items-center gap-4">
        <BrandLogo size="lg" />
        <Spinner size="md" />
        <p className="text-xs font-medium tracking-wide text-slate-500">{label}</p>
      </div>
    </div>
  );
}

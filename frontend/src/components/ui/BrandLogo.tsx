import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

/**
 * Custom geometric multi-tenant prism monogram for Softlligence Cloud.
 */
export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 p-1.5 shadow-md shadow-indigo-950/25 ring-1 ring-white/15 ${SIZE_MAP[size]} ${className}`}
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="softlligence_top" x1="6" y1="4" x2="30" y2="18" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A5B4FC" />
            <stop offset="0.55" stopColor="#818CF8" />
            <stop offset="1" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="softlligence_mid" x1="6" y1="14" x2="30" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#818CF8" />
            <stop offset="1" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id="softlligence_bot" x1="8" y1="22" x2="28" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366F1" stopOpacity="0.9" />
            <stop offset="1" stopColor="#38BDF8" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Top Isometric Tenant Plane */}
        <path
          d="M18 4.5L30.5 11.2L18 17.9L5.5 11.2L18 4.5Z"
          fill="url(#softlligence_top)"
        />
        {/* Crisp Specular Highlight */}
        <path
          d="M18 6.4L27.2 11.2L18 16L8.8 11.2L18 6.4Z"
          fill="#FFFFFF"
          fillOpacity="0.18"
        />
        {/* Middle Isolated Layer */}
        <path
          d="M7.2 17.1L18 22.8L28.8 17.1L30.5 18.2L18 24.9L5.5 18.2L7.2 17.1Z"
          fill="url(#softlligence_mid)"
        />
        {/* Base Foundation Layer */}
        <path
          d="M8.5 23.4L18 28.4L27.5 23.4L29.2 24.5L18 30.5L6.8 24.5L8.5 23.4Z"
          fill="url(#softlligence_bot)"
        />
      </svg>
    </div>
  );
}

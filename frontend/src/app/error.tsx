'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, Home, RotateCcw } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex justify-center">
          <BrandLogo size="md" />
        </div>

        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Unexpected Error
        </p>
        <h1 className="mt-1.5 text-xl font-bold tracking-tight text-slate-950">
          Something went wrong
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          {error.message || 'An unexpected error occurred while loading this page.'}
        </p>

        {error.digest && (
          <p className="mt-3 font-mono text-[10px] text-slate-400">Reference: {error.digest}</p>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Home className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

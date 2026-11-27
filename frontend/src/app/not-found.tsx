import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex justify-center">
          <BrandLogo size="md" />
        </div>

        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
          404 · Not Found
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
          Page could not be found
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          The page you are looking for does not exist or may have been moved.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Home className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

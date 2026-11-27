'use client';

import { useRouter } from 'next/navigation';
import { Building2, LogOut, RefreshCw, ShieldCheck, UserCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function TopBar({ onRefresh }: { onRefresh?: () => void }) {
  const { session, logout, refreshSession } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleRefresh = async () => {
    await refreshSession();
    onRefresh?.();
  };

  if (!session) return null;

  const isSuperAdmin = session.user.role === 'SUPER_ADMIN';

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            {isSuperAdmin ? <ShieldCheck className="h-5 w-5" /> : <Building2 className="h-5 w-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">
                {isSuperAdmin ? 'SaaS Control Plane' : session.tenant?.name}
              </span>
              {session.tenant && (
                <>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                    {session.tenant.slug}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                    {session.tenant.plan.name} Plan
                  </span>
                </>
              )}
              {isSuperAdmin && (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                  SUPER_ADMIN
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {session.user.fullName} ({session.user.email})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 sm:inline-flex">
            <UserCircle2 className="h-3.5 w-3.5 text-slate-500" />
            {session.user.role}
          </span>

          <button
            onClick={handleRefresh}
            title="Sync latest plan & feature flags"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sync</span>
          </button>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Switch / Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

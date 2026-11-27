'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/ui/BrandLogo';

export function Navbar({ onRefresh }: { onRefresh?: () => void }) {
  const { session, logout, refreshSession } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isSuperAdmin = session?.user.role === 'SUPER_ADMIN';

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push('/login');
  };

  const handleRefresh = async () => {
    await refreshSession();
    onRefresh?.();
  };

  const navLinkClass = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
      pathname === href
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const initials = session?.user.fullName
    ? session.user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <BrandLogo size="sm" className="transition group-hover:scale-105" />
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight text-slate-900">
                Softlligence Cloud
              </div>
              <div className="text-[10px] font-medium text-slate-400">Multi-Tenant SaaS</div>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden items-center gap-1 md:flex">
            <Link href="/" className={navLinkClass('/')}>
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>

            <Link
              href="/organization"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/organization')}
            >
              <Building2 className="h-4 w-4" />
              Organization
            </Link>
            {session && (
              <Link
                href={isSuperAdmin ? '/admin' : '/dashboard'}
                className={navLinkClass(isSuperAdmin ? '/admin' : '/dashboard')}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            )}

            <Link href="/organization" className={navLinkClass('/organization')}>
              <Building2 className="h-3.5 w-3.5" />
              Organization
            </Link>
          </nav>
        </div>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {session ? (
            <>
              <Link
                href="/profile"
                title="View & edit profile"
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-1.5 transition ${
                  pathname === '/profile'
                    ? 'border-indigo-300 bg-indigo-50/70'
                    : 'border-slate-200 bg-slate-50/80 hover:border-slate-300 hover:bg-white'
                }`}
              >
                {session.user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={session.user.avatarUrl}
                    alt={session.user.fullName}
                    className="h-6 w-6 rounded-full object-cover ring-1 ring-slate-200"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                    {initials}
                  </div>
                )}
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <span>{session.user.fullName}</span>
                    {session.tenant ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                        <Building2 className="h-2.5 w-2.5" />
                        {session.tenant.plan.name}
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        SUPER_ADMIN
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {session.tenant ? session.tenant.name : session.user.email}
                  </div>
                </div>
              </Link>

              <button
                onClick={handleRefresh}
                title="Sync latest permissions & plan features"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-2">
            <Link href="/" onClick={() => setMobileOpen(false)} className={navLinkClass('/')}>
              <Home className="h-4 w-4" />
              Home
            </Link>
            <Link
              href="/organization"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/organization')}
            >
              <Building2 className="h-4 w-4" />
              Organization
            </Link>
            {session && (
              <>
                <Link
                  href={isSuperAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass(isSuperAdmin ? '/admin' : '/dashboard')}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass('/profile')}
                >
                  <Building2 className="h-4 w-4" />
                  Profile Settings
                </Link>
              </>
            )}
            <div className="border-t border-slate-100 pt-3">
              {session ? (
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Switch Account / Logout
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-indigo-600 py-2 text-center text-xs font-semibold text-white"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

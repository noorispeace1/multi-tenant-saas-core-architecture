'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  Home,
  LayoutDashboard,
  LogIn,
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const navLinkClass = (href: string) => {
    const active = pathname === href;
    if (scrolled) {
      return `group relative inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold tracking-tight transition-colors duration-200 ${
        active
          ? 'text-indigo-600'
          : 'text-slate-700 hover:text-indigo-600'
      }`;
    }
    return `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ${
      active
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;
  };

  const initials = session?.user.fullName
    ? session.user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-transparent bg-transparent [text-shadow:0_1px_10px_rgba(255,255,255,0.92)]'
            : 'border-b border-slate-200/80 bg-white/90 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          {/* Brand */}
          <div className="flex min-w-0 items-center gap-4 lg:gap-7">
            <Link href="/" className="group flex shrink-0 items-center gap-2 sm:gap-2.5">
              <BrandLogo
                size="sm"
                className="transition-transform duration-200 group-hover:scale-105"
              />
              <div className="leading-tight">
                <div
                  className={`text-xs font-bold tracking-tight transition-colors sm:text-sm ${
                    scrolled
                      ? 'text-slate-950 group-hover:text-indigo-600'
                      : 'text-slate-900'
                  }`}
                >
                  Softlligence<span className="hidden sm:inline"> Cloud</span>
                </div>
                <div
                  className={`hidden text-[10px] font-semibold transition-colors sm:block ${
                    scrolled ? 'text-indigo-600/85' : 'text-slate-400'
                  }`}
                >
                  Multi-Tenant SaaS
                </div>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden items-center gap-1.5 md:flex">
              <Link href="/" className={navLinkClass('/')}>
                <Home className="h-3.5 w-3.5" />
                <span>Home</span>
                {scrolled && pathname === '/' && (
                  <span className="absolute inset-x-2.5 -bottom-0.5 h-0.5 rounded-full bg-indigo-600" />
                )}
              </Link>

              {session && (
                <Link
                  href={isSuperAdmin ? '/admin' : '/dashboard'}
                  className={navLinkClass(isSuperAdmin ? '/admin' : '/dashboard')}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Dashboard</span>
                  {scrolled && pathname === (isSuperAdmin ? '/admin' : '/dashboard') && (
                    <span className="absolute inset-x-2.5 -bottom-0.5 h-0.5 rounded-full bg-indigo-600" />
                  )}
                </Link>
              )}

              <Link href="/organization" className={navLinkClass('/organization')}>
                <Building2 className="h-3.5 w-3.5" />
                <span>Organization</span>
                {scrolled && pathname === '/organization' && (
                  <span className="absolute inset-x-2.5 -bottom-0.5 h-0.5 rounded-full bg-indigo-600" />
                )}
              </Link>
            </nav>
          </div>

          {/* Right Actions */}
          <div className="hidden items-center gap-3 md:flex">
            {session ? (
              <>
                <Link
                  href="/profile"
                  title="View & edit profile"
                  className={`flex items-center gap-2.5 transition-all duration-200 ${
                    scrolled
                      ? 'px-1.5 py-1 text-slate-900 hover:text-indigo-600'
                      : pathname === '/profile'
                        ? 'rounded-xl border border-indigo-300 bg-indigo-50/70 px-3 py-1.5'
                        : 'rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  {session.user.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.user.avatarUrl}
                      alt={session.user.fullName}
                      className="h-6 w-6 rounded-full object-cover ring-1 ring-indigo-200"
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
                        <span
                          className={`inline-flex items-center gap-0.5 text-[10px] font-bold ${
                            scrolled
                              ? 'text-indigo-600'
                              : 'rounded-full bg-indigo-100 px-2 py-0.5 text-indigo-700'
                          }`}
                        >
                          {!scrolled && <Building2 className="h-2.5 w-2.5" />}
                          {scrolled ? `· ${session.tenant.plan.name}` : session.tenant.plan.name}
                        </span>
                      ) : (
                        <span
                          className={`text-[10px] font-bold ${
                            scrolled
                              ? 'text-amber-600'
                              : 'rounded-full bg-amber-100 px-2 py-0.5 text-amber-800'
                          }`}
                        >
                          {scrolled ? '· SUPER_ADMIN' : 'SUPER_ADMIN'}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] font-medium text-slate-500">
                      {session.tenant ? session.tenant.name : session.user.email}
                    </div>
                  </div>
                </Link>

                <button
                  onClick={handleRefresh}
                  title="Sync latest permissions & plan features"
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors duration-200 ${
                    scrolled
                      ? 'p-1.5 text-slate-700 hover:text-indigo-600'
                      : 'rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={handleLogout}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors duration-200 ${
                    scrolled
                      ? 'px-1.5 py-1.5 text-rose-600 hover:text-rose-700'
                      : 'rounded-lg bg-slate-900 px-3 py-2 text-white hover:bg-slate-800'
                  }`}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors duration-200 ${
                    scrolled
                      ? 'px-2 py-1.5 text-slate-800 hover:text-indigo-600'
                      : 'rounded-lg px-3.5 py-2 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {scrolled && <LogIn className="h-3.5 w-3.5" />}
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/register"
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors duration-200 ${
                    scrolled
                      ? 'px-2 py-1.5 text-indigo-600 hover:text-indigo-700'
                      : 'rounded-lg bg-indigo-600 px-4 py-2 text-white shadow-xs hover:bg-indigo-700'
                  }`}
                >
                  <span>Get Started</span>
                  {scrolled && <ArrowRight className="h-3.5 w-3.5" />}
                </Link>
              </>
            )}
          </div>

          {/* Mobile Compact Actions + Menu Button */}
          <div className="flex items-center gap-1.5 md:hidden">
            {session ? (
              <>
                <Link
                  href="/profile"
                  title="View & edit profile"
                  className={`flex items-center gap-1.5 transition-all duration-200 ${
                    scrolled
                      ? 'px-1 py-1 text-slate-900'
                      : pathname === '/profile'
                        ? 'rounded-xl border border-indigo-300 bg-indigo-50/80 px-2 py-1'
                        : 'rounded-xl border border-slate-200 bg-slate-50/90 px-2 py-1'
                  }`}
                >
                  {session.user.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.user.avatarUrl}
                      alt={session.user.fullName}
                      className="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-indigo-200"
                    />
                  ) : (
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0 leading-tight">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-900">
                      <span className="max-w-[78px] truncate sm:max-w-[120px]">
                        {session.user.fullName.split(' ')[0]}
                      </span>
                      <span
                        className={`shrink-0 text-[9px] font-bold ${
                          scrolled
                            ? session.tenant
                              ? 'text-indigo-600'
                              : 'text-amber-600'
                            : session.tenant
                              ? 'rounded-full bg-indigo-100 px-1.5 py-0.5 text-indigo-700'
                              : 'rounded-full bg-amber-100 px-1.5 py-0.5 text-amber-800'
                        }`}
                      >
                        {session.tenant ? session.tenant.plan.name : 'ADMIN'}
                      </span>
                    </div>
                    <div className="max-w-[115px] truncate text-[9px] font-medium text-slate-500">
                      {session.tenant ? session.tenant.name : session.user.email}
                    </div>
                  </div>
                </Link>

                <button
                  onClick={handleRefresh}
                  title="Sync latest permissions & plan features"
                  aria-label="Sync session"
                  className={`inline-flex items-center justify-center rounded-lg p-1.5 transition ${
                    scrolled
                      ? 'text-slate-700 hover:text-indigo-600'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={handleLogout}
                  title="Logout"
                  aria-label="Logout"
                  className={`inline-flex items-center justify-center rounded-lg p-1.5 transition ${
                    scrolled
                      ? 'text-rose-600 hover:text-rose-700'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  scrolled
                    ? 'text-indigo-600'
                    : 'bg-indigo-600 text-white'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
            )}

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className={`inline-flex items-center justify-center rounded-lg p-1.5 transition ${
                scrolled
                  ? 'text-slate-900 hover:text-indigo-600'
                  : 'border border-slate-200 bg-white text-slate-600'
              }`}
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileOpen && (
          <div className="mx-3 mt-1 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-4 shadow-xl backdrop-blur-md md:hidden">
            <div className="flex flex-col space-y-2">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Home className="h-4 w-4" />
                Home
              </Link>
              <Link
                href="/organization"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Building2 className="h-4 w-4" />
                Organization
              </Link>
              {session && (
                <>
                  <Link
                    href={isSuperAdmin ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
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
      {/* Spacer so fixed navbar never overlaps page content at top */}
      <div className="h-16 shrink-0" aria-hidden="true" />
    </>
  );
}

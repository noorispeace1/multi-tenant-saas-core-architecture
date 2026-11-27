'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GoogleLogin } from '@react-oauth/google';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AuthBrandPanel } from '@/components/auth/AuthBrandPanel';
import { BrandLogo } from '@/components/ui/BrandLogo';

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectAfterAuth = () => {
    router.push('/');
  };

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setError('');
    setSubmitting(true);
    try {
      await login(loginEmail, loginPassword);
      redirectAfterAuth();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Sign in failed. Please check your credentials and backend connection.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential?: string) => {
    if (!credential) {
      setError('Google did not return a credential token.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle(credential);
      redirectAfterAuth();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Google Sign-In failed. Ensure backend is running and GOOGLE_CLIENT_ID matches.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-slate-100 lg:grid-cols-2">
      <AuthBrandPanel mode="login" />

      {/* Right Sign-In Column */}
      <div className="relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50/90 via-white to-green-50/90 px-4 py-12 sm:px-8">
        {/* Subtle Architectural Backdrop */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage: 'radial-gradient(#10b981 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-green-300/35 blur-3xl" />

        <div className="absolute right-5 top-5 z-10 sm:right-6 sm:top-6">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-white/95 py-1.5 pl-1.5 pr-4 text-xs font-semibold text-emerald-900 shadow-md shadow-emerald-600/10 ring-1 ring-emerald-500/10 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-600 hover:text-white hover:shadow-lg hover:shadow-emerald-600/25 active:scale-95"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition-all duration-200 group-hover:-translate-x-0.5 group-hover:bg-white/20 group-hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="relative z-10 w-full max-w-[440px]">
          <div className="overflow-hidden rounded-3xl border border-emerald-200/90 bg-gradient-to-b from-emerald-50/95 via-white to-green-50/85 shadow-2xl shadow-emerald-600/15 ring-1 ring-emerald-300/50 backdrop-blur-md">
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 via-green-500 to-teal-400" />
            <div className="p-6 sm:p-8">
              {/* Header */}
              <div className="mb-7">
                <div className="mb-5 flex items-center gap-3 border-b border-emerald-100 pb-4">
                  <BrandLogo size="md" />
                  <div className="leading-tight">
                    <div className="text-base font-bold tracking-tight text-slate-950">
                      Softlligence Cloud
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-600">
                      Trusted Enterprise SaaS · Since 2018
                    </div>
                  </div>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  Join Your Organization
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">
                  Sign in to collaborate inside your dedicated organization workspace.
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              {/* Email & Password Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500/80" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@organization.com"
                      className="w-full rounded-xl border border-emerald-200/80 bg-white/90 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500/80" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-emerald-200/80 bg-white/90 py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-emerald-600"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:from-emerald-600 hover:to-green-700 disabled:opacity-60"
                >
                  {submitting ? 'Signing in...' : 'Sign In'}
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>

              {/* Divider */}
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-emerald-200/80" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700/70">
                  or continue with
                </span>
                <div className="h-px flex-1 bg-emerald-200/80" />
              </div>

              {/* Google Sign-In Below Form */}
              <div className="flex justify-center overflow-hidden">
                <GoogleLogin
                  onSuccess={(res) => handleGoogleSuccess(res.credential)}
                  onError={() => setError('Google Sign-In popup was closed or failed.')}
                  theme="outline"
                  size="large"
                  text="continue_with"
                  shape="pill"
                  width="300"
                />
              </div>

              <div className="mt-6 border-t border-emerald-100 pt-5">
                <p className="mb-2.5 text-center text-xs text-slate-600">
                  New to Softlligence Cloud?
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-white/90 px-3 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    Register
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-300 bg-emerald-100/75 px-3 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-200/80"
                  >
                    Create Organization
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-emerald-800/80">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Secured with JWT authentication &amp; strict tenant isolation</span>
          </div>
        </div>
      </div>
    </div>
  );
}

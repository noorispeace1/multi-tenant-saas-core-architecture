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
  User,
} from 'lucide-react';
import {
  api,
  REFRESH_STORAGE_KEY,
  TENANT_SLUG_STORAGE_KEY,
  TOKEN_STORAGE_KEY,
} from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { AuthBrandPanel } from '@/components/auth/AuthBrandPanel';
import { BrandLogo } from '@/components/ui/BrandLogo';
import type { ApiResponse, LoginResponse } from '@/types/auth';

const PLANS = [
  { slug: 'free', name: 'Free', price: '$0/mo', desc: 'Projects workspace' },
  { slug: 'pro', name: 'Pro', price: '$49/mo', desc: '+ Analytics & Team' },
  { slug: 'enterprise', name: 'Enterprise', price: '$199/mo', desc: 'All features' },
];

export default function RegisterTenantPage() {
  const { refreshSession, loginWithGoogle } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    organizationName: '',
    organizationSlug: '',
    fullName: '',
    email: '',
    password: '',
    planSlug: 'free',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignUp = async (credential?: string) => {
    if (!credential) {
      setError('Google did not return a credential token.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle(credential, {
        organizationName: form.organizationName || undefined,
        organizationSlug: form.organizationSlug || undefined,
        planSlug: form.planSlug,
      });
      router.push('/');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Google Sign-Up failed. Please verify backend connection.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/register-tenant', form);
      localStorage.setItem(TOKEN_STORAGE_KEY, data.data.accessToken);
      localStorage.setItem(REFRESH_STORAGE_KEY, data.data.refreshToken);
      if (data.data.tenant?.slug) {
        localStorage.setItem(TENANT_SLUG_STORAGE_KEY, data.data.tenant.slug);
      }
      await refreshSession();
      router.push('/');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Registration failed. Check your inputs and try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-slate-100 lg:grid-cols-2">
      <AuthBrandPanel mode="register" />

      {/* Right Sign-Up Column */}
      <div className="relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-indigo-50/50 to-sky-50/60 px-4 py-12 sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-300/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-300/25 blur-3xl" />

        <div className="absolute right-6 top-6 z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/85 px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-xs backdrop-blur-sm transition hover:bg-white hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        <div className="relative z-10 w-full max-w-[460px]">
          <div className="overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl shadow-slate-900/10 ring-1 ring-slate-900/5 backdrop-blur-md">
            <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-500 to-sky-400" />
            <div className="p-6 sm:p-8">
            <div className="mb-6">
              <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
                <BrandLogo size="md" />
                <div className="leading-tight">
                  <div className="text-base font-bold tracking-tight text-slate-950">
                    Softlligence Cloud
                  </div>
                  <div className="text-[11px] font-medium text-indigo-600">
                    Trusted Enterprise SaaS · Since 2018
                  </div>
                </div>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Create your organization
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Select a plan and launch your isolated workspace in seconds.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            {/* Plan Picker */}
            <div className="mb-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Choose Subscription Plan
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PLANS.map((p) => {
                  const selected = form.planSlug === p.slug;
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => setForm({ ...form, planSlug: p.slug })}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                          : 'border-slate-200 bg-slate-50/40 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{p.name}</div>
                      <div className="text-[11px] font-semibold text-indigo-600">{p.price}</div>
                      <div className="mt-0.5 text-[10px] text-slate-500">{p.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Email Sign-Up Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Organization Name
                  </label>
                  <input
                    required
                    value={form.organizationName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        organizationName: val,
                        organizationSlug: val
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, ''),
                      }));
                    }}
                    placeholder="Nova Dynamics"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Workspace Slug
                  </label>
                  <input
                    required
                    value={form.organizationSlug}
                    onChange={(e) =>
                      setForm({ ...form, organizationSlug: e.target.value.toLowerCase() })
                    }
                    placeholder="nova-dynamics"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 font-mono text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Admin Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Jane Doe"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="admin@novadynamics.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password (min 8 chars)
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
              >
                {submitting ? 'Provisioning Workspace...' : 'Create Organization'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                or sign up with
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Google Sign-Up Below Form */}
            <div className="flex justify-center overflow-hidden">
              <GoogleLogin
                onSuccess={(res) => handleGoogleSignUp(res.credential)}
                onError={() => setError('Google Sign-Up popup was closed or failed.')}
                theme="outline"
                size="large"
                text="signup_with"
                shape="pill"
                width="300"
              />
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
              <Link href="/login" className="font-semibold text-slate-700 hover:text-indigo-600">
                ← Back to Sign In
              </Link>
              <Link href="/signup" className="font-semibold text-indigo-600 hover:underline">
                Register User →
              </Link>
            </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>Instant isolated tenant workspace on your selected plan</span>
          </div>
        </div>
      </div>
    </div>
  );
}

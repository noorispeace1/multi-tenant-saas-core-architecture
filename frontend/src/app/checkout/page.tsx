'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FullPageLoader } from '@/components/ui/Spinner';

interface PlanOption {
  slug: 'free' | 'pro' | 'enterprise';
  name: string;
  monthlyUsd: number;
  summary: string;
  features: string[];
}

const PLAN_OPTIONS: PlanOption[] = [
  {
    slug: 'free',
    name: 'Free',
    monthlyUsd: 0,
    summary: 'Isolated workspace for small teams getting started.',
    features: ['Projects Workspace', 'Strict Tenant Isolation', 'Email & Google Sign-In'],
  },
  {
    slug: 'pro',
    name: 'Pro',
    monthlyUsd: 49,
    summary: 'Analytics and team collaboration for growing organizations.',
    features: [
      'Everything in Free',
      'Operational Analytics Dashboard',
      'Team Invitations & RBAC',
      'Real-Time Plan Feature Sync',
    ],
  },
  {
    slug: 'enterprise',
    name: 'Enterprise',
    monthlyUsd: 199,
    summary: 'Full security governance, audit trail, and developer keys.',
    features: [
      'Everything in Pro',
      'Compliance Audit Trail',
      'Developer API Key Management',
      'Priority Plan Controls',
    ],
  },
];

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { session, isLoading, refreshSession } = useAuth();

  const initialPlan = (searchParams.get('plan') || 'pro').toLowerCase();
  const validInitial = PLAN_OPTIONS.some((p) => p.slug === initialPlan)
    ? (initialPlan as PlanOption['slug'])
    : 'pro';

  const [selectedSlug, setSelectedSlug] = useState<PlanOption['slug']>(validInitial);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [billingEmail, setBillingEmail] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [completedPlan, setCompletedPlan] = useState<string | null>(null);

  const selectedPlan = PLAN_OPTIONS.find((p) => p.slug === selectedSlug) || PLAN_OPTIONS[1];
  const monthlyPrice =
    billingCycle === 'yearly'
      ? Math.round(selectedPlan.monthlyUsd * 0.8)
      : selectedPlan.monthlyUsd;
  const totalDue = billingCycle === 'yearly' ? monthlyPrice * 12 : monthlyPrice;

  const isSuperAdmin = session?.user.role === 'SUPER_ADMIN';
  const isTenantAdmin = session?.user.role === 'TENANT_ADMIN';
  const isCurrentPlan = session?.tenant?.plan.slug === selectedPlan.slug;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const digits = cardNumber.replace(/\D/g, '');
      await api.post('/tenant/billing/checkout', {
        planSlug: selectedPlan.slug,
        billingCycle,
        billingEmail: billingEmail || session?.user.email,
        ...(digits.length >= 4 ? { cardLast4: digits.slice(-4) } : {}),
      });
      await refreshSession();
      setCompletedPlan(selectedPlan.name);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Checkout failed. Ensure you are signed in as a Tenant Admin.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return <FullPageLoader label="Preparing checkout..." />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Plans
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Subscription Checkout
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Activate or upgrade your organization plan with instant feature access.
          </p>
        </div>

        {completedPlan ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
              Subscription Active
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-950">
              Welcome to the {completedPlan} Plan
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Your organization <strong>{session?.tenant?.name}</strong> has been updated and all
              included modules are now unlocked in your Dashboard.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Return Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Plan Selection + Payment Form */}
            <div className="space-y-6 lg:col-span-7">
              {/* Plan Selector */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-slate-950">1. Select Plan &amp; Billing</h2>

                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setBillingCycle('monthly')}
                      className={`rounded-md px-3 py-1 font-semibold transition ${
                        billingCycle === 'monthly'
                          ? 'bg-white text-slate-950 shadow-2xs'
                          : 'text-slate-500'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillingCycle('yearly')}
                      className={`rounded-md px-3 py-1 font-semibold transition ${
                        billingCycle === 'yearly'
                          ? 'bg-white text-slate-950 shadow-2xs'
                          : 'text-slate-500'
                      }`}
                    >
                      Yearly <span className="text-emerald-600">-20%</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {PLAN_OPTIONS.map((p) => {
                    const active = p.slug === selectedSlug;
                    const price =
                      billingCycle === 'yearly' ? Math.round(p.monthlyUsd * 0.8) : p.monthlyUsd;
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() => setSelectedSlug(p.slug)}
                        className={`rounded-xl border p-4 text-left transition ${
                          active
                            ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-slate-950">{p.name}</span>
                          {active && <CheckCircle2 className="h-4 w-4 text-indigo-600" />}
                        </div>
                        <div className="mt-2 text-xl font-bold text-slate-950">
                          ${price}
                          <span className="text-xs font-normal text-slate-400">/mo</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment & Billing Details */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                <h2 className="mb-4 text-sm font-bold text-slate-950">2. Billing &amp; Payment</h2>

                {!session ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
                    <p className="text-sm font-semibold text-slate-900">
                      Sign in or create an organization to complete checkout
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Your selected <strong>{selectedPlan.name}</strong> plan will be linked to your
                      organization workspace.
                    </p>
                    <div className="mt-4 flex flex-col justify-center gap-2.5 sm:flex-row">
                      <Link
                        href="/login"
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/register"
                        className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        Create Organization
                      </Link>
                    </div>
                  </div>
                ) : isSuperAdmin ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    You are signed in as <strong>Super Admin</strong>. To change any tenant&apos;s
                    plan directly, use the{' '}
                    <Link href="/admin" className="font-bold underline">
                      Admin Dashboard → Tenants
                    </Link>
                    .
                  </div>
                ) : !isTenantAdmin ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    Only a <strong>TENANT_ADMIN</strong> can upgrade or change the organization
                    subscription plan.
                  </div>
                ) : (
                  <form onSubmit={handleCheckout} className="space-y-4">
                    {error && (
                      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                        {error}
                      </div>
                    )}

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Billing Email
                      </label>
                      <input
                        type="email"
                        required
                        value={billingEmail || session.user.email}
                        onChange={(e) => setBillingEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900 focus:bg-white"
                      />
                    </div>

                    {selectedPlan.monthlyUsd > 0 && (
                      <>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Cardholder Name
                          </label>
                          <input
                            required
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder={session.user.fullName}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900 focus:bg-white"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                            Card Number (Demo)
                          </label>
                          <div className="relative">
                            <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                              required
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              placeholder="4242 4242 4242 4242"
                              maxLength={19}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3.5 font-mono text-sm outline-none focus:border-slate-900 focus:bg-white"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                              Expiry
                            </label>
                            <input
                              required
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="12 / 28"
                              maxLength={7}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-slate-900 focus:bg-white"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                              CVC
                            </label>
                            <input
                              required
                              value={cardCvc}
                              onChange={(e) => setCardCvc(e.target.value)}
                              placeholder="123"
                              maxLength={4}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-slate-900 focus:bg-white"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <button
                      type="submit"
                      disabled={submitting || isCurrentPlan}
                      className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Lock className="h-4 w-4" />
                      {isCurrentPlan
                        ? `Already on ${selectedPlan.name} Plan`
                        : submitting
                          ? 'Processing Checkout...'
                          : totalDue === 0
                            ? `Activate ${selectedPlan.name} Plan ($0)`
                            : `Pay $${totalDue} & Activate ${selectedPlan.name}`}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                <h2 className="text-sm font-bold text-slate-950">Order Summary</h2>

                {session?.tenant && (
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-slate-950">{session.tenant.name}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {session.tenant.slug} · Current: {session.tenant.plan.name}
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-5 border-b border-slate-100 pb-5">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <div className="text-base font-bold text-slate-950">
                        {selectedPlan.name} Plan
                      </div>
                      <div className="text-xs text-slate-500">
                        Billed {billingCycle === 'yearly' ? 'annually (20% off)' : 'monthly'}
                      </div>
                    </div>
                    <div className="text-xl font-bold text-slate-950">${totalDue}</div>
                  </div>

                  <ul className="mt-4 space-y-2.5 text-xs text-slate-600">
                    {selectedPlan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span>${totalDue}.00</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Tax</span>
                    <span>$0.00</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-bold text-slate-950">
                    <span>Total due today</span>
                    <span>${totalDue}.00 USD</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-500">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Instant plan activation with zero downtime. Switch or cancel anytime.</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<FullPageLoader label="Loading checkout..." />}>
      <CheckoutContent />
    </Suspense>
  );
}

'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Spinner } from '@/components/ui/Spinner';

const PLANS = [
  {
    slug: 'free',
    name: 'Free',
    price: '$0',
    summary: 'For small teams getting started with an isolated workspace.',
    features: [
      'Projects workspace',
      'Query-level tenant isolation',
      'Email & Google authentication',
    ],
    featured: false,
  },
  {
    slug: 'pro',
    name: 'Pro',
    price: '$49',
    summary: 'For growing organizations that need analytics and team governance.',
    features: [
      'Everything in Free',
      'Operational analytics dashboard',
      'Team invitations & role control',
      'Instant plan feature updates',
    ],
    featured: true,
  },
  {
    slug: 'enterprise',
    name: 'Enterprise',
    price: '$199',
    summary: 'For organizations requiring full auditability and developer tooling.',
    features: [
      'Everything in Pro',
      'Compliance audit trail',
      'Developer API key management',
      'Dedicated plan configuration',
    ],
    featured: false,
  },
];

export default function HomePage() {
  const { session, isLoading } = useAuth();
  const isSuperAdmin = session?.user.role === 'SUPER_ADMIN';
  const dashboardHref = isSuperAdmin ? '/admin' : '/dashboard';

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Editorial Hero Section */}
        <section className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-20">
                <Spinner branded />
                <span className="text-xs font-medium text-slate-400">Loading workspace...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                {/* Left Editorial Copy */}
                <div className="lg:col-span-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
                    {session
                      ? isSuperAdmin
                        ? 'Softlligence Cloud'
                        : session.tenant?.name
                      : 'Softlligence Cloud'}
                  </p>

                  <h1 className="mt-3 text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                    {session
                      ? `Welcome back, ${session.user.fullName.split(' ')[0]}.`
                      : 'Multi-tenant infrastructure built for clarity and control.'}
                  </h1>

                  <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    {session
                      ? isSuperAdmin
                        ? 'Oversee subscription tiers, configure feature access per plan, and manage every organization from a single workspace.'
                        : `Your dedicated ${session.tenant?.name} workspace is active on the ${session.tenant?.plan.name} plan with strict data isolation.`
                      : 'Provision isolated workspaces for every customer, manage subscription tiers in real time, and ship secure role-based access without operational overhead.'}
                  </p>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    {session ? (
                      <Link
                        href={dashboardHref}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto"
                      >
                        Open Dashboard
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <>
                        <Link
                          href="/register"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto"
                        >
                          Create Organization
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                          href="/login"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-indigo-200 hover:bg-indigo-50/40 hover:text-indigo-700 sm:w-auto"
                        >
                          Sign In
                        </Link>
                      </>
                    )}
                  </div>

                  {/* Subtle Editorial Metrics Strip */}
                  <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-100 pt-7 sm:gap-6">
                    <div>
                      <div className="text-lg font-bold tracking-tight text-slate-950 sm:text-2xl">
                        100%
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
                        Tenant isolated
                      </div>
                    </div>
                    <div>
                      <div className="text-lg font-bold tracking-tight text-slate-950 sm:text-2xl">
                        Real-time
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
                        Feature gating
                      </div>
                    </div>
                    <div>
                      <div className="text-lg font-bold tracking-tight text-slate-950 sm:text-2xl">
                        RBAC
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
                        Role governance
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Editorial Architectural Showcase */}
                <div className="lg:col-span-6">
                  <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/company-hq.jpg"
                      alt="Softlligence Global Enterprise Headquarters"
                      className="h-64 w-full object-cover object-center sm:h-80 lg:h-[420px]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />

                    {/* Clean Bottom Architectural Caption Bar */}
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                            {session
                              ? isSuperAdmin
                                ? 'Platform Overview'
                                : `${session.tenant?.plan.name} Plan`
                              : 'Enterprise Cloud'}
                          </div>
                          <div className="mt-1 text-base font-semibold text-white sm:text-lg">
                            {session
                              ? isSuperAdmin
                                ? session.user.email
                                : session.tenant?.name
                              : 'Built for global multi-tenant teams'}
                          </div>
                        </div>
                        <Link
                          href={session ? dashboardHref : '/login'}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-white/25"
                        >
                          {session ? 'Dashboard' : 'Sign In'}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Clean & Cohesive Pricing Section */}
        <section className="bg-slate-50/80 py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
                Pricing
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-slate-950 sm:text-3xl">
                Simple plans for every organization
              </h2>
              <p className="mt-2.5 text-sm text-slate-500">
                Start free and unlock analytics, team roles, audit logs, and developer keys as you
                scale.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white transition duration-200 hover:-translate-y-0.5 ${
                    plan.featured
                      ? 'border border-slate-300 shadow-lg shadow-slate-900/8 ring-1 ring-slate-900/5'
                      : 'border border-slate-200/90 shadow-xs hover:border-slate-300 hover:shadow-md'
                  }`}
                >
                  {/* Subtle Top Accent Bar */}
                  <div
                    className={`h-1 w-full ${
                      plan.featured
                        ? 'bg-indigo-600'
                        : 'bg-slate-100'
                    }`}
                  />

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-slate-950">{plan.name}</h3>
                        {plan.featured && (
                          <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                        {plan.summary}
                      </p>

                      <div className="mt-6 flex items-baseline gap-1.5">
                        <span className="text-4xl font-bold tracking-tight text-slate-950">
                          {plan.price}
                        </span>
                        <span className="text-xs font-medium text-slate-400">/ month</span>
                      </div>

                      <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6 text-xs text-slate-600 sm:text-sm">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-center gap-2.5">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                plan.featured
                                  ? 'bg-indigo-50 text-indigo-600'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              <Check className="h-3 w-3" />
                            </span>
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={`/checkout?plan=${plan.slug}`}
                      className={`mt-8 block rounded-xl py-3 text-center text-xs font-semibold transition sm:text-sm ${
                        plan.featured
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700'
                          : 'border border-slate-200 bg-white text-slate-900 hover:border-indigo-200 hover:bg-indigo-50/40 hover:text-indigo-700'
                      }`}
                    >
                      Checkout
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  FolderKanban,
  Key,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const CAPABILITIES = [
  {
    key: 'projects',
    name: 'Projects Workspace',
    desc: 'Organize deliverables, track progress, and manage updates inside your private organization boundary.',
    icon: FolderKanban,
  },
  {
    key: 'analytics',
    name: 'Operational Analytics',
    desc: 'Monitor workspace activity, completion velocity, and team utilization in real time.',
    icon: BarChart3,
  },
  {
    key: 'team_management',
    name: 'Team & Permissions',
    desc: 'Invite colleagues, separate administrator and member roles, and govern access cleanly.',
    icon: Users,
  },
  {
    key: 'audit_logs',
    name: 'Compliance Audit Log',
    desc: 'Every workspace mutation is recorded chronologically for security review and accountability.',
    icon: Activity,
  },
  {
    key: 'api_keys',
    name: 'Programmatic API Keys',
    desc: 'Issue hashed production keys for external integrations and revoke credentials instantaneously.',
    icon: Key,
  },
  {
    key: 'isolation',
    name: 'Strict Tenant Isolation',
    desc: 'Every database query and request header is verified so organizational records never cross boundaries.',
    icon: ShieldCheck,
    alwaysActive: true,
  },
];

const PLANS = [
  {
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
  const { session, isLoading, hasFeature } = useAuth();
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
              <div className="py-16 text-center text-sm text-slate-400">Loading...</div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                {/* Left Editorial Copy */}
                <div className="lg:col-span-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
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
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
                      >
                        Open Dashboard
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <>
                        <Link
                          href="/register"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
                        >
                          Create Organization
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                          href="/login"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 sm:w-auto"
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

        {/* Clean Hairline Grid Capabilities Section */}
        <section className="border-b border-slate-200/80 bg-slate-50/60 py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-slate-950 sm:text-3xl">
                Modular architecture designed for scale.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                const unlocked = cap.alwaysActive || !session || hasFeature(cap.key);

                return (
                  <Link
                    key={cap.key}
                    href={session ? dashboardHref : '/login'}
                    className="group flex flex-col justify-between bg-white p-6 transition hover:bg-slate-50/80 sm:p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 transition group-hover:border-slate-300 group-hover:bg-white">
                          <Icon className="h-4 w-4" />
                        </div>
                        {session && !unlocked && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                            <Lock className="h-3 w-3" />
                            Locked
                          </span>
                        )}
                      </div>

                      <h3 className="mt-5 text-sm font-semibold text-slate-950 sm:text-base">
                        {cap.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                        {cap.desc}
                      </p>
                    </div>

                    <div className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-slate-900 opacity-70 transition group-hover:opacity-100">
                      <span>{session ? 'Open in Dashboard' : 'Learn more'}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Refined Editorial Pricing Section */}
        <section className="bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Pricing
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-slate-950 sm:text-3xl">
                Transparent plans for every stage.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`flex flex-col justify-between rounded-2xl border p-6 sm:p-8 ${
                    plan.featured
                      ? 'border-slate-950 bg-slate-950 text-white'
                      : 'border-slate-200 bg-white text-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold">{plan.name}</h3>
                      {plan.featured && (
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        plan.featured ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {plan.summary}
                    </p>

                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="text-4xl font-bold tracking-tight">{plan.price}</span>
                      <span
                        className={`text-xs ${plan.featured ? 'text-slate-400' : 'text-slate-500'}`}
                      >
                        / month
                      </span>
                    </div>

                    <ul
                      className={`mt-6 space-y-3 border-t pt-6 text-xs sm:text-sm ${
                        plan.featured
                          ? 'border-white/10 text-slate-200'
                          : 'border-slate-100 text-slate-600'
                      }`}
                    >
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2.5">
                          <Check
                            className={`h-4 w-4 shrink-0 ${
                              plan.featured ? 'text-emerald-400' : 'text-slate-900'
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={session ? dashboardHref : '/register'}
                    className={`mt-8 block rounded-xl py-3 text-center text-xs font-semibold transition sm:text-sm ${
                      plan.featured
                        ? 'bg-white text-slate-950 hover:bg-slate-100'
                        : 'border border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {session ? 'Open Dashboard' : `Start with ${plan.name}`}
                  </Link>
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

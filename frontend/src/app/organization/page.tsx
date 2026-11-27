'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  FileCheck2,
  FolderKanban,
  Globe2,
  Key,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const ORG_FEATURES = [
  {
    key: 'projects',
    name: 'Projects Workspace',
    desc: 'Create, inspect, update, and manage deliverables inside your private organization boundary.',
    icon: FolderKanban,
    iconStyle: 'border-indigo-200/80 bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
    hoverBorder: 'hover:border-indigo-300/90 hover:shadow-indigo-500/10',
  },
  {
    key: 'analytics',
    name: 'Operational Analytics',
    desc: 'Real-time KPI metrics, project completion distribution, and active member tracking.',
    icon: BarChart3,
    iconStyle: 'border-sky-200/80 bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white',
    hoverBorder: 'hover:border-sky-300/90 hover:shadow-sky-500/10',
  },
  {
    key: 'team_management',
    name: 'Team & Role Control',
    desc: 'Invite teammates, assign Tenant Admin or Member roles, and govern workspace access.',
    icon: Users,
    iconStyle: 'border-violet-200/80 bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white',
    hoverBorder: 'hover:border-violet-300/90 hover:shadow-violet-500/10',
  },
  {
    key: 'audit_logs',
    name: 'Security Audit Trail',
    desc: 'Automated chronological record of every login, project mutation, and administrative action.',
    icon: Activity,
    iconStyle: 'border-emerald-200/80 bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
    hoverBorder: 'hover:border-emerald-300/90 hover:shadow-emerald-500/10',
  },
  {
    key: 'api_keys',
    name: 'Developer API Keys',
    desc: 'Issue SHA-256 hashed programmatic keys and revoke credentials instantly.',
    icon: Key,
    iconStyle: 'border-amber-200/80 bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white',
    hoverBorder: 'hover:border-amber-300/90 hover:shadow-amber-500/10',
  },
];

const AWARDS = [
  {
    year: '2026',
    title: 'Cloud Security Champion',
    issuer: 'Global SaaS Excellence Awards',
    desc: 'Recognized for zero-leak query-level multi-tenant isolation and RBAC enforcement.',
    icon: Trophy,
    badgeBg: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-500/25',
    cardAccent: 'hover:border-amber-300/80 hover:shadow-amber-500/10',
    issuerColor: 'text-amber-700',
  },
  {
    year: '2025',
    title: 'Enterprise Reliability Award',
    issuer: 'Cloud Infrastructure Guild',
    desc: 'Awarded for maintaining 99.99% uptime across distributed enterprise workspaces.',
    icon: Award,
    badgeBg: 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-indigo-500/25',
    cardAccent: 'hover:border-indigo-300/80 hover:shadow-indigo-500/10',
    issuerColor: 'text-indigo-700',
  },
  {
    year: '2024',
    title: 'Best Multi-Tenant Architecture',
    issuer: 'Modern Engineering Summit',
    desc: 'Honored for real-time plan-based feature gating and clean RESTful API governance.',
    icon: ShieldCheck,
    badgeBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25',
    cardAccent: 'hover:border-emerald-300/80 hover:shadow-emerald-500/10',
    issuerColor: 'text-emerald-700',
  },
];

const RULES_AND_REGULATIONS = [
  {
    number: '01',
    title: 'Strict Tenant Data Isolation',
    desc: 'Every organization operates inside a strict tenantId boundary validated by JWT claims and X-Tenant-Slug headers. Cross-tenant access or spoofing is automatically blocked.',
    numStyle: 'bg-gradient-to-br from-indigo-600 to-indigo-500 shadow-indigo-500/25',
  },
  {
    number: '02',
    title: 'Role-Based Access & Ownership',
    desc: 'Tenant Admins manage billing, team invitations, and workspace deletion. Standard Tenant Users may create projects and update only records they authored.',
    numStyle: 'bg-gradient-to-br from-violet-600 to-purple-500 shadow-violet-500/25',
  },
  {
    number: '03',
    title: 'Security, Auditability & Credentials',
    desc: 'All passwords use bcrypt hashing, refresh tokens rotate with SHA-256 hashes, and sensitive workspace actions are preserved in the Audit Log.',
    numStyle: 'bg-gradient-to-br from-emerald-600 to-teal-500 shadow-emerald-500/25',
  },
  {
    number: '04',
    title: 'Subscription Compliance & Fair Governance',
    desc: 'Modules activate or lock dynamically according to the organization’s active plan. Accounts violating platform policy may be suspended or banned by platform governance.',
    numStyle: 'bg-gradient-to-br from-sky-600 to-blue-500 shadow-sky-500/25',
  },
];

const TRUST_METRICS = [
  { value: '2018 – 2026', label: '8+ Years Trusted', valueColor: 'text-indigo-700' },
  { value: '99.99%', label: 'Uptime SLA', valueColor: 'text-emerald-600' },
  { value: '100%', label: 'Tenant Isolated', valueColor: 'text-violet-700' },
  { value: '24 / 7', label: 'Security Monitoring', valueColor: 'text-sky-700' },
];

export default function OrganizationPage() {
  const { session, hasFeature } = useAuth();
  const isSuperAdmin = session?.user.role === 'SUPER_ADMIN';

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Organization Hero Banner */}
        <section className="relative overflow-hidden border-b border-indigo-100/80 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/60">
          {/* Subtle Ambient Glows */}
          <div className="animate-float-slow pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-300/20 blur-3xl" />
          <div
            className="animate-float-slow pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-violet-300/20 blur-3xl"
            style={{ animationDelay: '2s' }}
          />

          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="animate-fade-up lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-700 shadow-2xs backdrop-blur-sm">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  Organization &amp; Governance
                </div>

                <h1 className="animate-gradient-text mt-4 bg-gradient-to-r from-slate-950 via-indigo-700 to-violet-600 bg-clip-text text-3xl font-extrabold tracking-[-0.03em] text-transparent sm:text-5xl">
                  {session?.tenant ? session.tenant.name : 'Softlligence Global Organizations'}
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  {session?.tenant ? (
                    <>
                      Active isolated organization{' '}
                      <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
                        {session.tenant.slug}
                      </span>{' '}
                      running on the{' '}
                      <span className="font-semibold text-emerald-700">
                        {session.tenant.plan.name} Plan
                      </span>
                      . Review your active modules, compliance standards, and governance policies
                      below.
                    </>
                  ) : (
                    <>
                      Trusted by modern organizations since{' '}
                      <span className="font-semibold text-indigo-700">2018</span>. Provision a
                      dedicated, strictly isolated workspace with instant plan-based capabilities and
                      transparent governance.
                    </>
                  )}
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/register"
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-xs font-semibold text-white shadow-md shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-600/30 active:scale-[0.99] sm:w-auto sm:text-sm"
                  >
                    Create New Organization
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    href={session ? (isSuperAdmin ? '/admin' : '/checkout?plan=pro') : '/login'}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200/80 bg-white/90 px-6 py-3 text-xs font-semibold text-indigo-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50/70 sm:w-auto sm:text-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                    {session ? (isSuperAdmin ? 'Manage Tenants' : 'Upgrade Plan') : 'Sign In'}
                  </Link>
                </div>
              </div>

              {/* Organization Identity & Trust Card */}
              <div
                className="animate-fade-up lg:col-span-5"
                style={{ animationDelay: '90ms' }}
              >
                <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white/95 shadow-xl shadow-indigo-900/5 ring-1 ring-indigo-500/5 backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-900/10">
                  <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-violet-500 to-emerald-400" />
                  <div className="p-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-950">
                            {session?.tenant ? session.tenant.name : 'Enterprise Standard'}
                          </div>
                          <div className="font-mono text-[11px] font-medium text-indigo-600">
                            {session?.tenant ? session.tenant.slug : 'verified-tenant-ready'}
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {TRUST_METRICS.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:shadow-sm"
                        >
                          <div className={`text-base font-extrabold tracking-tight ${m.valueColor}`}>
                            {m.value}
                          </div>
                          <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-xs">
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <CalendarCheck2 className="h-4 w-4 text-indigo-600" />
                        {session?.tenant ? 'Active Plan' : 'Platform Heritage'}
                      </span>
                      <span className="font-bold text-indigo-700">
                        {session?.tenant ? `${session.tenant.plan.name} Plan` : 'Trusted Since 2018'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Organization Features Provisioned on Creation */}
        <section className="border-b border-slate-200/80 bg-slate-50/60 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="animate-fade-up flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
                  Organization Capabilities
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-slate-950 sm:text-3xl">
                  Included features when your{' '}
                  <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                    organization is created
                  </span>
                </h2>
              </div>
              {session && !isSuperAdmin && (
                <Link
                  href="/checkout?plan=pro"
                  className="group inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70 transition hover:bg-indigo-600 hover:text-white"
                >
                  Unlock all modules
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ORG_FEATURES.map((feat, idx) => {
                const Icon = feat.icon;
                const active = !session || hasFeature(feat.key);

                return (
                  <div
                    key={feat.key}
                    style={{ animationDelay: `${idx * 60}ms` }}
                    className={`animate-fade-up group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${feat.hoverBorder}`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 group-hover:scale-105 ${feat.iconStyle}`}
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        {session && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              active
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
                                : 'bg-amber-50/80 text-amber-700 ring-1 ring-amber-200/70'
                            }`}
                          >
                            {active ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" />
                                Active
                              </>
                            ) : (
                              <>
                                <Lock className="h-3 w-3" />
                                Plan Upgrade
                              </>
                            )}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 text-sm font-bold text-slate-950 transition-colors group-hover:text-indigo-700">
                        {feat.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}

              {/* 6th Card: Dedicated Global Support */}
              <div
                style={{ animationDelay: '300ms' }}
                className="animate-fade-up group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs transition-all duration-250 hover:-translate-y-1 hover:border-teal-300/90 hover:shadow-lg hover:shadow-teal-500/10"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-200/80 bg-teal-50 text-teal-600 transition-all duration-200 group-hover:scale-105 group-hover:bg-teal-600 group-hover:text-white">
                      <Globe2 className="h-4.5 w-4.5" />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                      <CheckCircle2 className="h-3 w-3" />
                      Included
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-slate-950 transition-colors group-hover:text-teal-700">
                    Global Multi-Region Ready
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Dedicated tenant slugs, instant JWT session sync, and cloud-native PostgreSQL
                    persistence from day one.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Champions, Trophies & Awards Section */}
        <section className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="animate-fade-up max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-600">
                Recognition &amp; Excellence
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-slate-950 sm:text-3xl">
                Awards, champions &amp;{' '}
                <span className="bg-gradient-to-r from-amber-600 via-orange-500 to-indigo-600 bg-clip-text text-transparent">
                  trusted milestones
                </span>
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {AWARDS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    style={{ animationDelay: `${idx * 80}ms` }}
                    className={`animate-fade-up group rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50/60 to-white p-6 transition-all duration-250 hover:-translate-y-1 hover:shadow-lg ${item.cardAccent}`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-md transition-transform duration-200 group-hover:scale-105 ${item.badgeBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700 shadow-2xs">
                        {item.year}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-950">{item.title}</h3>
                    <div className={`mt-0.5 text-[11px] font-semibold ${item.issuerColor}`}>
                      {item.issuer}
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Rules, Regulations & Governance Charter */}
        <section className="bg-gradient-to-b from-slate-50/70 to-indigo-50/30 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="animate-fade-up flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
                  Compliance Charter
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-slate-950 sm:text-3xl">
                  Organization rules &amp;{' '}
                  <span className="bg-gradient-to-r from-indigo-600 to-emerald-600 bg-clip-text text-transparent">
                    regulations
                  </span>
                </h2>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 shadow-2xs">
                <Scale className="h-4 w-4 text-indigo-600" />
                Enforced Across All Tenants
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {RULES_AND_REGULATIONS.map((rule, idx) => (
                <div
                  key={rule.number}
                  style={{ animationDelay: `${idx * 70}ms` }}
                  className="animate-fade-up group flex gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs transition-all duration-250 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-500/10"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold text-white shadow-md transition-transform duration-200 group-hover:scale-105 ${rule.numStyle}`}
                  >
                    {rule.number}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-950 transition-colors group-hover:text-indigo-700">
                      {rule.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{rule.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Compliance Sign-off Bar */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-600/20 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-emerald-300 ring-1 ring-white/20 backdrop-blur-xs">
                  <FileCheck2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white sm:text-base">
                    Ready to launch your own compliant organization?
                  </div>
                  <p className="text-xs text-indigo-100">
                    Provision an isolated tenant workspace with instant access in under 30 seconds.
                  </p>
                </div>
              </div>
              <Link
                href="/register"
                className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-indigo-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-50 sm:w-auto"
              >
                Create Organization
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

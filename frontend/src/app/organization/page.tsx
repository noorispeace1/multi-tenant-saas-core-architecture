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
  },
  {
    key: 'analytics',
    name: 'Operational Analytics',
    desc: 'Real-time KPI metrics, project completion distribution, and active member tracking.',
    icon: BarChart3,
  },
  {
    key: 'team_management',
    name: 'Team & Role Control',
    desc: 'Invite teammates, assign Tenant Admin or Member roles, and govern workspace access.',
    icon: Users,
  },
  {
    key: 'audit_logs',
    name: 'Security Audit Trail',
    desc: 'Automated chronological record of every login, project mutation, and administrative action.',
    icon: Activity,
  },
  {
    key: 'api_keys',
    name: 'Developer API Keys',
    desc: 'Issue SHA-256 hashed programmatic keys and revoke credentials instantly.',
    icon: Key,
  },
];

const AWARDS = [
  {
    year: '2026',
    title: 'Cloud Security Champion',
    issuer: 'Global SaaS Excellence Awards',
    desc: 'Recognized for zero-leak query-level multi-tenant isolation and RBAC enforcement.',
    icon: Trophy,
  },
  {
    year: '2025',
    title: 'Enterprise Reliability Award',
    issuer: 'Cloud Infrastructure Guild',
    desc: 'Awarded for maintaining 99.99% uptime across distributed enterprise workspaces.',
    icon: Award,
  },
  {
    year: '2024',
    title: 'Best Multi-Tenant Architecture',
    issuer: 'Modern Engineering Summit',
    desc: 'Honored for real-time plan-based feature gating and clean RESTful API governance.',
    icon: ShieldCheck,
  },
];

const RULES_AND_REGULATIONS = [
  {
    number: '01',
    title: 'Strict Tenant Data Isolation',
    desc: 'Every organization operates inside a strict tenantId boundary validated by JWT claims and X-Tenant-Slug headers. Cross-tenant access or spoofing is automatically blocked.',
  },
  {
    number: '02',
    title: 'Role-Based Access & Ownership',
    desc: 'Tenant Admins manage billing, team invitations, and workspace deletion. Standard Tenant Users may create projects and update only records they authored.',
  },
  {
    number: '03',
    title: 'Security, Auditability & Credentials',
    desc: 'All passwords use bcrypt hashing, refresh tokens rotate with SHA-256 hashes, and sensitive workspace actions are preserved in the Audit Log.',
  },
  {
    number: '04',
    title: 'Subscription Compliance & Fair Governance',
    desc: 'Modules activate or lock dynamically according to the organization’s active plan. Accounts violating platform policy may be suspended or banned by platform governance.',
  },
];

const TRUST_METRICS = [
  { value: '2018 – 2026', label: '8+ Years Trusted' },
  { value: '99.99%', label: 'Uptime SLA' },
  { value: '100%', label: 'Tenant Isolated' },
  { value: '24 / 7', label: 'Security Monitoring' },
];

export default function OrganizationPage() {
  const { session, hasFeature } = useAuth();
  const isSuperAdmin = session?.user.role === 'SUPER_ADMIN';

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Organization Hero Banner */}
        <section className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
                  Organization &amp; Governance
                </p>
                <h1 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-5xl">
                  {session?.tenant ? session.tenant.name : 'Softlligence Global Organizations'}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  {session?.tenant
                    ? `Active isolated organization (${session.tenant.slug}) running on the ${session.tenant.plan.name} Plan. Review your active modules, compliance standards, and governance policies below.`
                    : 'Trusted by modern organizations since 2018. Provision a dedicated, strictly isolated workspace with instant plan-based capabilities and transparent governance.'}
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/register"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto sm:text-sm"
                  >
                    Create New Organization
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={session ? (isSuperAdmin ? '/admin' : '/checkout?plan=pro') : '/login'}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-xs font-semibold text-slate-800 transition hover:border-indigo-200 hover:bg-indigo-50/40 hover:text-indigo-700 sm:w-auto sm:text-sm"
                  >
                    {session ? (isSuperAdmin ? 'Manage Tenants' : 'Upgrade Plan') : 'Sign In'}
                  </Link>
                </div>
              </div>

              {/* Organization Identity & Trust Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                  <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-950">
                          {session?.tenant ? session.tenant.name : 'Enterprise Standard'}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {session?.tenant ? session.tenant.slug : 'verified-tenant-ready'}
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {TRUST_METRICS.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl border border-slate-200/80 bg-white p-3.5"
                      >
                        <div className="text-base font-bold tracking-tight text-slate-950">
                          {m.value}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">{m.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-600">
                      <CalendarCheck2 className="h-4 w-4 text-slate-800" />
                      {session?.tenant ? 'Active Plan' : 'Platform Heritage'}
                    </span>
                    <span className="font-semibold text-slate-950">
                      {session?.tenant ? `${session.tenant.plan.name} Plan` : 'Trusted Since 2018'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Organization Features Provisioned on Creation */}
        <section className="border-b border-slate-200/80 bg-slate-50/60 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Organization Capabilities
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-slate-950 sm:text-3xl">
                  Included features when your organization is created
                </h2>
              </div>
              {session && !isSuperAdmin && (
                <Link
                  href="/checkout?plan=pro"
                  className="text-xs font-semibold text-slate-900 underline-offset-4 hover:underline"
                >
                  Unlock all modules →
                </Link>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ORG_FEATURES.map((feat) => {
                const Icon = feat.icon;
                const active = !session || hasFeature(feat.key);

                return (
                  <div
                    key={feat.key}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                          <Icon className="h-4 w-4" />
                        </div>
                        {session && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              active
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-500'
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
                      <h3 className="mt-4 text-sm font-bold text-slate-950">{feat.name}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}

              {/* 6th Card: Dedicated Global Support */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                      <Globe2 className="h-4 w-4" />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Included
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-slate-950">
                    Global Multi-Region Ready
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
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
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Recognition &amp; Excellence
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-slate-950 sm:text-3xl">
                Awards, champions &amp; trusted milestones
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {AWARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 transition hover:border-slate-300 hover:bg-white"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/70">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {item.year}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-950">{item.title}</h3>
                    <div className="mt-0.5 text-[11px] font-semibold text-slate-500">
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
        <section className="bg-slate-50/60 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Compliance Charter
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-slate-950 sm:text-3xl">
                  Organization rules &amp; regulations
                </h2>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
                <Scale className="h-4 w-4 text-slate-900" />
                Enforced Across All Tenants
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {RULES_AND_REGULATIONS.map((rule) => (
                <div
                  key={rule.number}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 font-mono text-xs font-bold text-white shadow-xs">
                    {rule.number}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-950">{rule.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{rule.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Compliance Sign-off Bar */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <FileCheck2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-950">
                    Ready to launch your own compliant organization?
                  </div>
                  <p className="text-xs text-slate-500">
                    Provision an isolated tenant workspace with instant access in under 30 seconds.
                  </p>
                </div>
              </div>
              <Link
                href="/register"
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto"
              >
                Create Organization
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

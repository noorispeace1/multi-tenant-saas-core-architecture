'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Ban,
  Building2,
  CheckCircle2,
  Plus,
  ShieldCheck,
  Sliders,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FullPageLoader, Spinner } from '@/components/ui/Spinner';
import type { ApiResponse } from '@/types/auth';
import type { AdminTenant, AdminUser, SubscriptionPlan } from '@/types/saas';

const TENANT_STATUS_BADGE: Record<AdminTenant['status'], string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  SUSPENDED: 'bg-orange-50 text-orange-700 border-orange-200',
  BANNED: 'bg-red-50 text-red-700 border-red-200',
};

export default function SuperAdminPage() {
  const { session, isLoading, logout } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<'plans' | 'tenants' | 'users'>('plans');
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [tenants, setTenants] = useState<AdminTenant[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);

  // Forms
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [newPlan, setNewPlan] = useState({ name: '', slug: '', description: '', priceMonthly: 0 });

  const [showTenantForm, setShowTenantForm] = useState(false);
  const [newTenant, setNewTenant] = useState({
    name: '',
    slug: '',
    planId: '',
    adminFullName: '',
    adminEmail: '',
    adminPassword: '',
  });

  const [showUserForm, setShowUserForm] = useState(false);
  const [newUser, setNewUser] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'TENANT_ADMIN' as 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'TENANT_USER',
    tenantId: '',
  });

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [plansRes, tenantsRes, usersRes] = await Promise.all([
        api.get<ApiResponse<SubscriptionPlan[]>>('/admin/plans'),
        api.get<ApiResponse<AdminTenant[]>>('/admin/tenants'),
        api.get<ApiResponse<AdminUser[]>>('/admin/users'),
      ]);
      setPlans(plansRes.data.data);
      setTenants(tenantsRes.data.data);
      setUsers(usersRes.data.data);

      if (plansRes.data.data.length > 0) {
        setNewTenant((prev) => (prev.planId ? prev : { ...prev, planId: plansRes.data.data[0].id }));
      }
      if (tenantsRes.data.data.length > 0) {
        setNewUser((prev) =>
          prev.tenantId ? prev : { ...prev, tenantId: tenantsRes.data.data[0].id }
        );
      }
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 401) {
        await logout();
        router.replace('/login');
        return;
      }
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not load platform data.';
      notify(msg, 'err');
    } finally {
      setLoadingData(false);
    }
  }, [logout, router]);

  useEffect(() => {
    if (isLoading) return;
    if (!session) {
      router.replace('/login');
      return;
    }
    if (session.user.role !== 'SUPER_ADMIN') {
      router.replace('/dashboard');
      return;
    }
    fetchAll();
  }, [session, isLoading, router, fetchAll]);

  const handleToggleFeature = async (planId: string, featureId: string, currentValue: boolean) => {
    const key = `${planId}:${featureId}`;
    setTogglingKey(key);
    try {
      const { data } = await api.patch<ApiResponse<{ isEnabled: boolean }>>(
        `/admin/plans/${planId}/features/${featureId}`,
        { isEnabled: !currentValue }
      );
      setPlans((prev) =>
        prev.map((p) =>
          p.id !== planId
            ? p
            : {
                ...p,
                features: p.features.map((f) =>
                  f.featureId === featureId ? { ...f, isEnabled: data.data.isEnabled } : f
                ),
              }
        )
      );
      notify(data.message);
    } catch {
      notify('Failed to update feature toggle', 'err');
    } finally {
      setTogglingKey(null);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/plans', {
        ...newPlan,
        priceMonthly: Number(newPlan.priceMonthly) * 100,
      });
      setNewPlan({ name: '', slug: '', description: '', priceMonthly: 0 });
      setShowPlanForm(false);
      await fetchAll();
      notify('Subscription plan created');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not create plan';
      notify(msg, 'err');
    }
  };

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/tenants', newTenant);
      setNewTenant({
        name: '',
        slug: '',
        planId: plans[0]?.id || '',
        adminFullName: '',
        adminEmail: '',
        adminPassword: '',
      });
      setShowTenantForm(false);
      await fetchAll();
      notify('Tenant organization & Tenant Admin created');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to create tenant';
      notify(msg, 'err');
    }
  };

  const handleUpdateTenant = async (
    tenantId: string,
    payload: { planId?: string; status?: AdminTenant['status'] }
  ) => {
    try {
      await api.patch(`/admin/tenants/${tenantId}`, payload);
      await fetchAll();
      notify(
        payload.status === 'ACTIVE'
          ? 'Tenant approved and activated'
          : payload.status === 'BANNED'
            ? 'Tenant has been banned'
            : 'Tenant updated successfully'
      );
    } catch {
      notify('Failed to update tenant', 'err');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', {
        ...newUser,
        tenantId: newUser.role === 'SUPER_ADMIN' ? null : newUser.tenantId,
      });
      setNewUser({
        fullName: '',
        email: '',
        password: '',
        role: 'TENANT_ADMIN',
        tenantId: tenants[0]?.id || '',
      });
      setShowUserForm(false);
      await fetchAll();
      notify('Admin / user account created');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to create user';
      notify(msg, 'err');
    }
  };

  const handleUpdateUser = async (
    userId: string,
    payload: { isActive?: boolean; role?: AdminUser['role'] }
  ) => {
    try {
      const { data } = await api.patch<ApiResponse<AdminUser>>(`/admin/users/${userId}`, payload);
      await fetchAll();
      notify(data.message);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to update user';
      notify(msg, 'err');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await api.delete(`/admin/users/${userId}`);
      await fetchAll();
      notify('User deleted permanently');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to delete user';
      notify(msg, 'err');
    }
  };

  if (isLoading || !session) {
    return <FullPageLoader label="Loading Admin Dashboard..." />;
  }

  const bannedCount =
    tenants.filter((t) => t.status === 'BANNED' || t.status === 'SUSPENDED').length +
    users.filter((u) => !u.isActive).length;

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-slate-50">
      <Navbar onRefresh={fetchAll} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Header & Tab Switcher */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
              Platform Governance
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Manage subscription plans, provision tenants &amp; admins, and approve or ban accounts.
            </p>
          </div>

          <div className="flex w-full overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-2xs lg:w-auto">
            {[
              { id: 'plans' as const, label: 'Plans & Features', count: plans.length, icon: Sliders },
              { id: 'tenants' as const, label: 'Tenants', count: tenants.length, icon: Building2 },
              { id: 'users' as const, label: 'Users & Admins', count: users.length, icon: Users },
            ].map(({ id, label, count, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex flex-1 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition lg:flex-none ${
                  tab === id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    tab === id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[
            { label: 'Subscription Plans', value: plans.length, icon: Sliders },
            { label: 'Organizations', value: tenants.length, icon: Building2 },
            { label: 'Users & Admins', value: users.length, icon: Users },
            { label: 'Restricted / Banned', value: bannedCount, icon: Ban },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
            >
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-medium text-slate-500 sm:text-xs">{label}</span>
                <Icon className="h-4 w-4" />
              </div>
              <div className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                {value}
              </div>
            </div>
          ))}
        </div>

        {toast && (
          <div
            className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
              toast.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {toast.text}
          </div>
        )}

        {loadingData ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-xs font-medium text-slate-500">
            <Spinner branded />
            <span>Loading platform data...</span>
          </div>
        ) : tab === 'plans' ? (
          /* PLANS & FEATURE MATRIX */
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowPlanForm((v) => !v)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:w-auto"
              >
                <Plus className="h-3.5 w-3.5" />
                New Subscription Plan
              </button>
            </div>

            {showPlanForm && (
              <form
                onSubmit={handleCreatePlan}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-4"
              >
                <input
                  required
                  placeholder="Plan Name (e.g. Scale)"
                  value={newPlan.name}
                  onChange={(e) =>
                    setNewPlan({
                      ...newPlan,
                      name: e.target.value,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    })
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <input
                  required
                  placeholder="Slug (e.g. scale)"
                  value={newPlan.slug}
                  onChange={(e) => setNewPlan({ ...newPlan, slug: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 font-mono text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Monthly USD"
                  value={newPlan.priceMonthly}
                  onChange={(e) => setNewPlan({ ...newPlan, priceMonthly: Number(e.target.value) })}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Save Plan
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-950">{plan.name}</h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {plan.description || 'Custom subscription tier'}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-slate-950">
                        ${(plan.priceMonthly / 100).toFixed(0)}
                        <span className="text-xs font-normal text-slate-400">/mo</span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {plan.tenantCount} tenant{plan.tenantCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
                    {plan.features.map((feat) => {
                      const busy = togglingKey === `${plan.id}:${feat.featureId}`;
                      return (
                        <div
                          key={feat.featureId}
                          className="flex items-center justify-between py-2.5"
                        >
                          <div className="pr-3">
                            <div className="text-xs font-semibold text-slate-800">{feat.name}</div>
                            <div className="font-mono text-[11px] text-slate-400">{feat.key}</div>
                          </div>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleToggleFeature(plan.id, feat.featureId, feat.isEnabled)
                            }
                            aria-label={`Toggle ${feat.name} for ${plan.name}`}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              feat.isEnabled ? 'bg-indigo-600' : 'bg-slate-200'
                            } ${busy ? 'opacity-50' : ''}`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                feat.isEnabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'tenants' ? (
          /* TENANTS MANAGEMENT (CREATE, PLAN, APPROVE, BAN) */
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowTenantForm((v) => !v)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:w-auto"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Tenant Organization
              </button>
            </div>

            {showTenantForm && (
              <form
                onSubmit={handleCreateTenant}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:grid-cols-2 lg:grid-cols-3"
              >
                <input
                  required
                  placeholder="Organization Name"
                  value={newTenant.name}
                  onChange={(e) =>
                    setNewTenant({
                      ...newTenant,
                      name: e.target.value,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    })
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <input
                  required
                  placeholder="Workspace Slug"
                  value={newTenant.slug}
                  onChange={(e) => setNewTenant({ ...newTenant, slug: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 font-mono text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <select
                  value={newTenant.planId}
                  onChange={(e) => setNewTenant({ ...newTenant, planId: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} Plan
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Tenant Admin Name"
                  value={newTenant.adminFullName}
                  onChange={(e) => setNewTenant({ ...newTenant, adminFullName: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <input
                  required
                  type="email"
                  placeholder="Tenant Admin Email"
                  value={newTenant.adminEmail}
                  onChange={(e) => setNewTenant({ ...newTenant, adminEmail: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <div className="flex gap-2">
                  <input
                    required
                    type="password"
                    minLength={8}
                    placeholder="Admin Password (8+)"
                    value={newTenant.adminPassword}
                    onChange={(e) => setNewTenant({ ...newTenant, adminPassword: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Create
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Organization</th>
                      <th className="px-5 py-3.5">Slug</th>
                      <th className="px-5 py-3.5">Plan</th>
                      <th className="px-5 py-3.5">Usage</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tenants.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 font-semibold text-slate-950">{t.name}</td>
                        <td className="px-5 py-3.5 font-mono text-slate-500">{t.slug}</td>
                        <td className="px-5 py-3.5">
                          <select
                            value={t.plan.id}
                            onChange={(e) => handleUpdateTenant(t.id, { planId: e.target.value })}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 outline-none focus:border-slate-900"
                          >
                            {plans.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {t.counts.users} users · {t.counts.projects} projects
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                              TENANT_STATUS_BADGE[t.status] || TENANT_STATUS_BADGE.ACTIVE
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {t.status !== 'ACTIVE' ? (
                              <button
                                onClick={() => handleUpdateTenant(t.id, { status: 'ACTIVE' })}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Approve
                              </button>
                            ) : (
                              <button
                                onClick={() => handleUpdateTenant(t.id, { status: 'BANNED' })}
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 transition hover:bg-red-100"
                              >
                                <Ban className="h-3 w-3" />
                                Ban
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          /* USERS & ADMINS MANAGEMENT (CREATE SUPER ADMIN / TENANT ADMIN, APPROVE, BAN, DELETE) */
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowUserForm((v) => !v)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:w-auto"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Create Admin / User
              </button>
            </div>

            {showUserForm && (
              <form
                onSubmit={handleCreateUser}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:grid-cols-2 lg:grid-cols-3"
              >
                <input
                  required
                  placeholder="Full Name"
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <input
                  required
                  type="password"
                  minLength={8}
                  placeholder="Password (min 8 chars)"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                />
                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      role: e.target.value as 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'TENANT_USER',
                    })
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                >
                  <option value="SUPER_ADMIN">SUPER_ADMIN (Platform)</option>
                  <option value="TENANT_ADMIN">TENANT_ADMIN (Organization)</option>
                  <option value="TENANT_USER">TENANT_USER (Member)</option>
                </select>
                {newUser.role !== 'SUPER_ADMIN' ? (
                  <select
                    required
                    value={newUser.tenantId}
                    onChange={(e) => setNewUser({ ...newUser, tenantId: e.target.value })}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-slate-900 focus:bg-white"
                  >
                    {tenants.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.slug})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-400">
                    Platform-wide access (no tenant)
                  </div>
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Create Account
                </button>
              </form>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">User</th>
                      <th className="px-5 py-3.5">Role</th>
                      <th className="px-5 py-3.5">Organization</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => {
                      const isSelf = u.id === session.user.id;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5">
                            <div className="font-semibold text-slate-950">{u.fullName}</div>
                            <div className="text-[11px] text-slate-500">{u.email}</div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                u.role === 'SUPER_ADMIN'
                                  ? 'bg-amber-50 text-amber-800'
                                  : u.role === 'TENANT_ADMIN'
                                    ? 'bg-indigo-50 text-indigo-700'
                                    : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {u.role === 'SUPER_ADMIN' && <ShieldCheck className="h-3 w-3" />}
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">
                            {u.tenant ? (
                              <span>
                                {u.tenant.name}{' '}
                                <span className="font-mono text-[11px] text-slate-400">
                                  ({u.tenant.slug})
                                </span>
                              </span>
                            ) : (
                              <span className="text-slate-400">Platform</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                                u.isActive
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'border-red-200 bg-red-50 text-red-700'
                              }`}
                            >
                              {u.isActive ? 'APPROVED' : 'BANNED'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {isSelf ? (
                              <span className="text-[11px] font-medium text-slate-400">You</span>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                {u.isActive ? (
                                  <button
                                    onClick={() => handleUpdateUser(u.id, { isActive: false })}
                                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 transition hover:bg-red-100"
                                  >
                                    <Ban className="h-3 w-3" />
                                    Ban
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleUpdateUser(u.id, { isActive: true })}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    Approve
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  title="Delete user"
                                  className="rounded-lg border border-slate-200 p-1.5 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

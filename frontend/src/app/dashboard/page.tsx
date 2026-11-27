'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FolderKanban,
  Key,
  Lock,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FullPageLoader, Spinner } from '@/components/ui/Spinner';
import type { ApiResponse } from '@/types/auth';
import type {
  AnalyticsData,
  ApiKeyItem,
  AuditLogItem,
  ProjectItem,
  TeamMember,
} from '@/types/saas';

type ModuleKey = 'projects' | 'analytics' | 'team_management' | 'audit_logs' | 'api_keys';

const NAV_ITEMS: Array<{
  key: ModuleKey;
  label: string;
  subtitle: string;
  endpoint: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: 'projects',
    label: 'Projects',
    subtitle: 'Tenant-isolated projects',
    endpoint: '/tenant/projects',
    icon: FolderKanban,
  },
  {
    key: 'analytics',
    label: 'Analytics',
    subtitle: 'Metrics & usage KPIs',
    endpoint: '/tenant/analytics',
    icon: BarChart3,
  },
  {
    key: 'team_management',
    label: 'Team',
    subtitle: 'Members & RBAC roles',
    endpoint: '/tenant/team',
    icon: Users,
  },
  {
    key: 'audit_logs',
    label: 'Audit Logs',
    subtitle: 'Security activity trail',
    endpoint: '/tenant/audit-logs',
    icon: Activity,
  },
  {
    key: 'api_keys',
    label: 'API Keys',
    subtitle: 'Developer credentials',
    endpoint: '/tenant/api-keys',
    icon: Key,
  },
];

const STATUS_STYLES: Record<ProjectItem['status'], string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  COMPLETED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  ARCHIVED: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function DashboardPage() {
  const { session, isLoading, hasFeature } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<ModuleKey>('projects');
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>([]);
  const [loadingTab, setLoadingTab] = useState(false);
  const [gateTestResult, setGateTestResult] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState(false);

  // Forms
  const [projectForm, setProjectForm] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    status: 'ACTIVE' as 'ACTIVE' | 'COMPLETED' | 'ARCHIVED',
  });
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(null);
  const [checkProjectId, setCheckProjectId] = useState('');
  const [isolationCheckMsg, setIsolationCheckMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [memberForm, setMemberForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'TENANT_USER' as 'TENANT_USER' | 'TENANT_ADMIN',
  });
  const [apiKeyName, setApiKeyName] = useState('');
  const [newlyGeneratedKey, setNewlyGeneratedKey] = useState<string | null>(null);

  const isTenantAdmin = session?.user.role === 'TENANT_ADMIN';

  const loadActiveTab = useCallback(async () => {
    if (!session || !hasFeature(activeTab)) return;
    setLoadingTab(true);
    setGateTestResult('');
    try {
      if (activeTab === 'projects') {
        const { data } = await api.get<ApiResponse<ProjectItem[]>>('/tenant/projects');
        setProjects(data.data);
      } else if (activeTab === 'analytics') {
        const { data } = await api.get<ApiResponse<AnalyticsData>>('/tenant/analytics');
        setAnalytics(data.data);
      } else if (activeTab === 'team_management') {
        const { data } = await api.get<ApiResponse<TeamMember[]>>('/tenant/team');
        setTeam(data.data);
      } else if (activeTab === 'audit_logs') {
        const { data } = await api.get<ApiResponse<AuditLogItem[]>>('/tenant/audit-logs');
        setAuditLogs(data.data);
      } else if (activeTab === 'api_keys' && isTenantAdmin) {
        const { data } = await api.get<ApiResponse<ApiKeyItem[]>>('/tenant/api-keys');
        setApiKeys(data.data);
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Request failed';
      setFeedback(msg);
    } finally {
      setLoadingTab(false);
    }
  }, [activeTab, session, hasFeature, isTenantAdmin]);

  useEffect(() => {
    if (isLoading) return;
    if (!session) {
      router.replace('/login');
      return;
    }
    if (session.user.role === 'SUPER_ADMIN') {
      router.replace('/admin');
      return;
    }
    loadActiveTab();
  }, [session, isLoading, router, loadActiveTab]);

  const showMsg = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tenant/projects', projectForm);
      setProjectForm({ name: '', description: '' });
      await loadActiveTab();
      showMsg('Project created and scoped strictly to your organization.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to create project';
      showMsg(msg);
    }
  };

  const handleUpdateProjectStatus = async (
    projectId: string,
    status: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED'
  ) => {
    try {
      await api.patch(`/tenant/projects/${projectId}`, { status });
      await loadActiveTab();
      showMsg('Project status updated.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Not authorized to update this project';
      showMsg(msg);
    }
  };

  const startEditProject = (p: ProjectItem) => {
    setEditingId(p.id);
    setEditForm({
      name: p.name,
      description: p.description || '',
      status: p.status,
    });
  };

  const handleSaveProjectEdit = async (e: React.FormEvent, projectId: string) => {
    e.preventDefault();
    try {
      await api.patch(`/tenant/projects/${projectId}`, {
        name: editForm.name,
        description: editForm.description || null,
        status: editForm.status,
      });
      setEditingId(null);
      await loadActiveTab();
      showMsg('Project updated successfully.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to update project';
      showMsg(msg);
    }
  };

  const handleCheckProject = async (projectId: string) => {
    setIsolationCheckMsg(null);
    try {
      const { data } = await api.get<ApiResponse<ProjectItem>>(`/tenant/projects/${projectId}`);
      setInspectedProject(data.data);
      setIsolationCheckMsg({
        ok: true,
        text: `Access Granted: "${data.data.name}" belongs to your tenant (${session?.tenant?.slug}).`,
      });
    } catch (err: unknown) {
      const res = (err as { response?: { status?: number; data?: { message?: string } } })?.response;
      setInspectedProject(null);
      setIsolationCheckMsg({
        ok: false,
        text: `Blocked (HTTP ${res?.status ?? 404}): ${
          res?.data?.message || 'Record not found in your tenant.'
        }`,
      });
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    await api.delete(`/tenant/projects/${projectId}`);
    await loadActiveTab();
    showMsg('Project deleted.');
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tenant/team', memberForm);
      setMemberForm({ fullName: '', email: '', password: '', role: 'TENANT_USER' });
      await loadActiveTab();
      showMsg('Team member added successfully.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to add member';
      showMsg(msg);
    }
  };

  const handleCreateApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post<ApiResponse<ApiKeyItem>>('/tenant/api-keys', {
        name: apiKeyName,
      });
      setNewlyGeneratedKey(data.data.rawKey || null);
      setApiKeyName('');
      await loadActiveTab();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to create API key';
      showMsg(msg);
    }
  };

  const handleRevokeApiKey = async (id: string) => {
    await api.delete(`/tenant/api-keys/${id}`);
    await loadActiveTab();
    showMsg('API key revoked.');
  };

  const handleTestBackendGate = async (endpoint: string) => {
    setGateTestResult('Calling backend...');
    try {
      await api.get(endpoint);
      setGateTestResult('200 OK — Feature was enabled! Click Sync in the top bar.');
    } catch (err: unknown) {
      const res = (err as { response?: { status?: number; data?: unknown } })?.response;
      setGateTestResult(
        `HTTP ${res?.status ?? 'ERR'} — ${JSON.stringify(res?.data ?? {}, null, 2)}`
      );
    }
  };

  if (isLoading || !session) {
    return <FullPageLoader label="Loading Dashboard..." />;
  }

  const currentNav = NAV_ITEMS.find((n) => n.key === activeTab)!;
  const CurrentIcon = currentNav.icon;
  const featureUnlocked = hasFeature(activeTab);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar onRefresh={loadActiveTab} />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6">
        {/* Top Dashboard Overview Banner */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 ring-1 ring-indigo-400/30">
                <Building2 className="h-6 w-6 text-indigo-300" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight">{session.tenant?.name}</h1>
                  <span className="rounded-full bg-indigo-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200 ring-1 ring-indigo-400/30">
                    {session.tenant?.plan.name} Plan
                  </span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] text-slate-200">
                    {session.tenant?.slug}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Signed in as <strong className="text-white">{session.user.fullName}</strong> ·{' '}
                  <span className="font-mono text-indigo-200">{session.user.role}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl bg-white/10 px-4 py-2.5 backdrop-blur-xs">
                <div className="text-[10px] uppercase tracking-wider text-slate-300">
                  Active Modules
                </div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  {session.enabledFeatures.length} / {NAV_ITEMS.length} Unlocked
                </div>
              </div>
              <div className="rounded-xl bg-emerald-500/15 px-4 py-2.5 ring-1 ring-emerald-400/30">
                <div className="text-[10px] uppercase tracking-wider text-emerald-200">
                  Data Isolation
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  Strict
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Dashboard Shell */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
          {/* Sidebar */}
          <aside className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:self-start">
            <div>
              <div className="mb-2 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Dashboard Modules
              </div>
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const unlocked = hasFeature(item.key);
                  const active = activeTab === item.key;

                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        setActiveTab(item.key);
                        setGateTestResult('');
                      }}
                      className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : unlocked
                            ? 'text-slate-700 hover:bg-slate-100'
                            : 'text-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                            active
                              ? 'bg-white/15 text-white'
                              : unlocked
                                ? 'bg-slate-100 text-slate-600 group-hover:bg-white'
                                : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="leading-tight">
                          <div className="text-xs font-semibold">{item.label}</div>
                          <div
                            className={`text-[10px] ${
                              active ? 'text-indigo-100' : 'text-slate-400'
                            }`}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                      </div>

                      {unlocked ? (
                        <span
                          className={`h-2 w-2 rounded-full ${
                            active ? 'bg-emerald-300' : 'bg-emerald-500'
                          }`}
                        />
                      ) : (
                        <Lock
                          className={`h-3.5 w-3.5 ${active ? 'text-indigo-200' : 'text-slate-400'}`}
                        />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Sidebar Plan Card */}
            <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                {session.tenant?.plan.name} Plan
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Features are dynamically controlled by Super Admin via{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[10px] text-slate-700">
                  PlanFeature
                </code>
                .
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1">
                {session.enabledFeatures.map((f) => (
                  <span
                    key={f}
                    className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Content Panel */}
          <section className="space-y-5">
            {/* Section Title Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <CurrentIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">{currentNav.label}</h2>
                  <p className="text-xs text-slate-500">{currentNav.subtitle}</p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  featureUnlocked
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {featureUnlocked ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Enabled on {session.tenant?.plan.name} Plan
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    Locked on {session.tenant?.plan.name} Plan
                  </>
                )}
              </span>
            </div>

            {feedback && (
              <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-medium text-indigo-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" />
                {feedback}
              </div>
            )}

            {!featureUnlocked ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <Lock className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {currentNav.label} is Locked on the {session.tenant?.plan.name} Plan
                </h3>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500">
                  The <span className="font-mono font-semibold text-slate-700">{currentNav.key}</span>{' '}
                  feature is currently disabled for your subscription tier. Enable it from the Super
                  Admin Control Plane and click <strong>Sync</strong> in the navbar to unlock
                  instantly.
                </p>

                <div className="mt-6 flex justify-center">
                  <button
                    onClick={() => handleTestBackendGate(currentNav.endpoint)}
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                  >
                    <ShieldAlert className="h-4 w-4" />
                    Test Backend 403 Gate ({currentNav.endpoint})
                  </button>
                </div>

                {gateTestResult && (
                  <pre className="mx-auto mt-5 max-w-lg overflow-x-auto rounded-xl bg-slate-950 p-4 text-left font-mono text-[11px] text-amber-300">
                    {gateTestResult}
                  </pre>
                )}
              </div>
            ) : loadingTab ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-xs font-medium text-slate-500 shadow-xs">
                <Spinner size="md" />
                <span>Loading {currentNav.label}...</span>
              </div>
            ) : activeTab === 'projects' ? (
              <div className="space-y-5">
                {/* Create Project Card */}
                <form
                  onSubmit={handleCreateProject}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="mb-3 text-xs font-bold text-slate-800">Create New Project</div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1.3fr_auto]">
                    <input
                      required
                      placeholder="Project name (e.g. Q4 Billing Migration)"
                      value={projectForm.name}
                      onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                      className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                    <input
                      placeholder="Short description (optional)"
                      value={projectForm.description}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, description: e.target.value })
                      }
                      className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                    >
                      <Plus className="h-4 w-4" />
                      Add Project
                    </button>
                  </div>
                </form>

                {/* Projects Grid */}
                {projects.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                      <FolderKanban className="h-6 w-6" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">No projects yet</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Create your first project above — it will be strictly isolated to{' '}
                      <span className="font-semibold text-slate-700">{session.tenant?.name}</span>.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {projects.map((p) => {
                      const canEdit = isTenantAdmin || p.createdBy.id === session.user.id;
                      const isEditing = editingId === p.id;

                      return (
                        <div
                          key={p.id}
                          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-sm"
                        >
                          {isEditing ? (
                            <form
                              onSubmit={(e) => handleSaveProjectEdit(e, p.id)}
                              className="space-y-3"
                            >
                              <input
                                required
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold outline-none focus:border-indigo-500"
                              />
                              <textarea
                                rows={2}
                                value={editForm.description}
                                onChange={(e) =>
                                  setEditForm({ ...editForm, description: e.target.value })
                                }
                                placeholder="Project description..."
                                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                              />
                              <div className="flex items-center justify-between gap-2">
                                <select
                                  value={editForm.status}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      status: e.target.value as 'ACTIVE' | 'COMPLETED' | 'ARCHIVED',
                                    })
                                  }
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                                >
                                  <option value="ACTIVE">ACTIVE</option>
                                  <option value="COMPLETED">COMPLETED</option>
                                  <option value="ARCHIVED">ARCHIVED</option>
                                </select>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="submit"
                                    className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                                  >
                                    Save
                                  </button>
                                </div>
                              </div>
                            </form>
                          ) : (
                            <>
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                                  <select
                                    disabled={!canEdit}
                                    value={p.status}
                                    onChange={(e) =>
                                      handleUpdateProjectStatus(
                                        p.id,
                                        e.target.value as 'ACTIVE' | 'COMPLETED' | 'ARCHIVED'
                                      )
                                    }
                                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold outline-none disabled:opacity-70 ${STATUS_STYLES[p.status]}`}
                                  >
                                    <option value="ACTIVE">ACTIVE</option>
                                    <option value="COMPLETED">COMPLETED</option>
                                    <option value="ARCHIVED">ARCHIVED</option>
                                  </select>
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                                  {p.description || 'No description provided for this project.'}
                                </p>
                              </div>

                              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                                <span>
                                  By <strong className="text-slate-600">{p.createdBy.fullName}</strong>
                                </span>
                                <div className="flex items-center gap-3">
                                  <button
                                    onClick={() => handleCheckProject(p.id)}
                                    className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-indigo-600"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                    Check
                                  </button>
                                  {canEdit && (
                                    <button
                                      onClick={() => startEditProject(p)}
                                      className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                      Edit
                                    </button>
                                  )}
                                  {isTenantAdmin && (
                                    <button
                                      onClick={() => handleDeleteProject(p.id)}
                                      className="inline-flex items-center gap-1 font-medium text-red-600 hover:underline"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      Delete
                                    </button>
                                  )}
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Cross-Tenant Isolation Verifier */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Verify Tenant Isolation (Check Any Project ID)
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Paste your own Project ID to inspect it, or paste another tenant&apos;s Project
                    ID to verify cross-tenant access is strictly blocked.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <input
                      value={checkProjectId}
                      onChange={(e) => setCheckProjectId(e.target.value)}
                      placeholder="Enter Project ID (e.g. cmw...)"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => checkProjectId.trim() && handleCheckProject(checkProjectId.trim())}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <Search className="h-3.5 w-3.5" />
                      Check Access
                    </button>
                  </div>
                  {isolationCheckMsg && (
                    <div
                      className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                        isolationCheckMsg.ok
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-red-200 bg-red-50 text-red-700'
                      }`}
                    >
                      {isolationCheckMsg.text}
                    </div>
                  )}
                </div>

                {/* Project Details / Check Modal */}
                {inspectedProject && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLES[inspectedProject.status]}`}
                          >
                            {inspectedProject.status}
                          </span>
                          <h3 className="mt-2 text-base font-bold text-slate-900">
                            {inspectedProject.name}
                          </h3>
                        </div>
                        <button
                          onClick={() => setInspectedProject(null)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {inspectedProject.description || 'No description provided.'}
                      </p>

                      <dl className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-500">Project ID</dt>
                          <dd className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-900">
                            {inspectedProject.id}
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(inspectedProject.id);
                                showMsg('Project ID copied!');
                              }}
                              title="Copy Project ID"
                              className="text-indigo-600 hover:text-indigo-800"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500">Tenant Scope</dt>
                          <dd className="font-mono text-[11px] font-semibold text-emerald-700">
                            {session.tenant?.slug}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500">Created By</dt>
                          <dd className="font-medium text-slate-800">
                            {inspectedProject.createdBy.fullName}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-slate-500">Created At</dt>
                          <dd className="text-slate-600">
                            {new Date(inspectedProject.createdAt).toLocaleString()}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                )}
              </div>
            ) : activeTab === 'analytics' && analytics ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: 'Total Projects',
                      value: analytics.metrics.totalProjects,
                      color: 'bg-indigo-50 text-indigo-600',
                      icon: FolderKanban,
                    },
                    {
                      label: 'Active Projects',
                      value: analytics.metrics.projectsByStatus.ACTIVE,
                      color: 'bg-emerald-50 text-emerald-600',
                      icon: CheckCircle2,
                    },
                    {
                      label: 'Active Members',
                      value: analytics.metrics.activeMembers,
                      color: 'bg-violet-50 text-violet-600',
                      icon: Users,
                    },
                    {
                      label: 'Audit Events (30d)',
                      value: analytics.metrics.auditEventsLast30d,
                      color: 'bg-amber-50 text-amber-600',
                      icon: Activity,
                    },
                  ].map(({ label, value, color, icon: StatIcon }) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">{label}</span>
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${color}`}>
                          <StatIcon className="h-4 w-4" />
                        </div>
                      </div>
                      <div className="mt-3 text-3xl font-extrabold text-slate-900">{value}</div>
                    </div>
                  ))}
                </div>

                {/* Status Breakdown Bar */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Project Status Distribution
                  </h3>
                  <div className="mt-4 space-y-3">
                    {(['ACTIVE', 'COMPLETED', 'ARCHIVED'] as const).map((status) => {
                      const count = analytics.metrics.projectsByStatus[status] || 0;
                      const pct =
                        analytics.metrics.totalProjects > 0
                          ? Math.round((count / analytics.metrics.totalProjects) * 100)
                          : 0;
                      const barColor =
                        status === 'ACTIVE'
                          ? 'bg-emerald-500'
                          : status === 'COMPLETED'
                            ? 'bg-indigo-500'
                            : 'bg-slate-400';

                      return (
                        <div key={status}>
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-semibold text-slate-700">{status}</span>
                            <span className="text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all ${barColor}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeTab === 'team_management' ? (
              <div className="space-y-4">
                {isTenantAdmin && (
                  <form
                    onSubmit={handleAddMember}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="mb-3 text-xs font-bold text-slate-800">Invite Team Member</div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                      <input
                        required
                        placeholder="Full Name"
                        value={memberForm.fullName}
                        onChange={(e) => setMemberForm({ ...memberForm, fullName: e.target.value })}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <input
                        required
                        type="email"
                        placeholder="Email"
                        value={memberForm.email}
                        onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <input
                        required
                        type="password"
                        minLength={8}
                        placeholder="Password (8+)"
                        value={memberForm.password}
                        onChange={(e) => setMemberForm({ ...memberForm, password: e.target.value })}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <select
                        value={memberForm.role}
                        onChange={(e) =>
                          setMemberForm({
                            ...memberForm,
                            role: e.target.value as 'TENANT_USER' | 'TENANT_ADMIN',
                          })
                        }
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                      >
                        <option value="TENANT_USER">TENANT_USER</option>
                        <option value="TENANT_ADMIN">TENANT_ADMIN</option>
                      </select>
                      <button
                        type="submit"
                        className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Add Member
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3.5">Member</th>
                        <th className="px-5 py-3.5">Email</th>
                        <th className="px-5 py-3.5">Role</th>
                        <th className="px-5 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {team.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 font-semibold text-slate-900">{m.fullName}</td>
                          <td className="px-5 py-3.5 text-slate-600">{m.email}</td>
                          <td className="px-5 py-3.5">
                            <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700">
                              {m.role}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                m.isActive
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {m.isActive ? 'ACTIVE' : 'DISABLED'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              </div>
            ) : activeTab === 'audit_logs' ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Action</th>
                      <th className="px-5 py-3.5">Resource</th>
                      <th className="px-5 py-3.5">Actor</th>
                      <th className="px-5 py-3.5">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                          No audit events recorded yet. Perform an action like creating a project.
                        </td>
                      </tr>
                    ) : (
                      auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5">
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                              {log.action}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">{log.resource}</td>
                          <td className="px-5 py-3.5 text-slate-600">
                            {log.user ? log.user.email : 'System'}
                          </td>
                          <td className="px-5 py-3.5 text-slate-400">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                </div>
              </div>
            ) : activeTab === 'api_keys' ? (
              !isTenantAdmin ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500 shadow-xs">
                  API Key management requires the <strong>TENANT_ADMIN</strong> role.
                </div>
              ) : (
                <div className="space-y-4">
                  <form
                    onSubmit={handleCreateApiKey}
                    className="flex gap-2.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <input
                      required
                      placeholder="Key label (e.g. Production Webhook Key)"
                      value={apiKeyName}
                      onChange={(e) => setApiKeyName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Generate Key
                    </button>
                  </form>

                  {newlyGeneratedKey && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs">
                      <div>
                        <div className="font-bold text-amber-900">
                          Copy your new API key now (shown only once):
                        </div>
                        <code className="mt-1 block font-mono text-[11px] text-amber-950">
                          {newlyGeneratedKey}
                        </code>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(newlyGeneratedKey);
                          setCopiedKey(true);
                          setTimeout(() => setCopiedKey(false), 1800);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        {copiedKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedKey ? 'Copied' : 'Copy Key'}
                      </button>
                    </div>
                  )}

                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                        <tr>
                          <th className="px-5 py-3.5">Name</th>
                          <th className="px-5 py-3.5">Prefix</th>
                          <th className="px-5 py-3.5">Created</th>
                          <th className="px-5 py-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {apiKeys.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                              No API keys generated yet.
                            </td>
                          </tr>
                        ) : (
                          apiKeys.map((k) => (
                            <tr key={k.id} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3.5 font-semibold text-slate-900">{k.name}</td>
                              <td className="px-5 py-3.5 font-mono text-slate-600">
                                {k.keyPrefix}•••
                              </td>
                              <td className="px-5 py-3.5 text-slate-400">
                                {new Date(k.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  onClick={() => handleRevokeApiKey(k.id)}
                                  className="font-medium text-red-600 hover:underline"
                                >
                                  Revoke
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                    </div>
                  </div>
                </div>
              )
            ) : null}
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
}

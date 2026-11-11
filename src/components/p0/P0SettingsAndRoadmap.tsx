import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Activity,
  CheckCircle2,
  Lock,
  Layers,
  ExternalLink,
} from 'lucide-react';
import {
  P0Role,
  ROLE_PERMISSIONS_MAP,
  P0Permission,
} from '../../domain/p0Engine';
import {
  AuditLogEntry,
  P0_IMPLEMENTATION_PHASES,
} from '../../data/p0StoreData';
import {
  PlatformConnection,
  ScheduledPostItem,
  EvergreenQueueItem,
  InboxMessageItem,
} from '../../data/mockData';
import { PublishView } from '../PublishView';
import { EngageView } from '../EngageView';
import { StudioView } from '../StudioView';
import { AnalyseView } from '../AnalyseView';
import { ArchitectureView } from '../ArchitectureView';

interface P0SettingsAndRoadmapProps {
  currentRole: P0Role;
  onChangeRole: (role: P0Role) => void;
  auditLogs: AuditLogEntry[];
  activeWorkspaceName: string;
  setActiveWorkspaceName: (name: string) => void;
  // Extension props for P1-P6 Roadmap Sandbox
  legacyPlatforms: PlatformConnection[];
  setLegacyPlatforms: React.Dispatch<React.SetStateAction<PlatformConnection[]>>;
  legacyPosts: ScheduledPostItem[];
  setLegacyPosts: React.Dispatch<React.SetStateAction<ScheduledPostItem[]>>;
  evergreenQueues: EvergreenQueueItem[];
  setEvergreenQueues: React.Dispatch<React.SetStateAction<EvergreenQueueItem[]>>;
  inboxMessages: InboxMessageItem[];
  setInboxMessages: React.Dispatch<React.SetStateAction<InboxMessageItem[]>>;
}

const ALL_P0_PERMISSIONS: P0Permission[] = [
  'social.accounts.read',
  'social.accounts.connect',
  'social.accounts.disconnect',
  'content.read',
  'content.create',
  'content.update',
  'content.delete',
  'content.schedule',
  'content.publish',
  'content.cancel',
  'calendar.read',
  'calendar.write',
  'publishing.read',
  'publishing.retry',
  'workspace.members.manage',
  'workspace.settings.manage',
];

export function P0SettingsAndRoadmap({
  currentRole,
  onChangeRole,
  auditLogs,
  activeWorkspaceName,
  setActiveWorkspaceName,
  legacyPlatforms,
  setLegacyPlatforms,
  legacyPosts,
  setLegacyPosts,
  evergreenQueues,
  setEvergreenQueues,
  inboxMessages,
  setInboxMessages,
}: P0SettingsAndRoadmapProps) {
  const [subTab, setSubTab] = useState<
    'rbac_audit' | 'phases_checklist' | 'roadmap_extensions'
  >('rbac_audit');
  const [activeExtensionModule, setActiveExtensionModule] = useState<
    'architecture' | 'bulk_evergreen' | 'studio' | 'inbox' | 'analyse'
  >('architecture');

  const grantedPermissions = ROLE_PERMISSIONS_MAP[currentRole] || [];

  return (
    <div className="space-y-6">
      {/* Header & Sub-Navigation */}
      <div className="space-y-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            Section 4, 14, 15, 17–21 · Multi-Tenancy RBAC, Audit Logs, Observability & Future Roadmap Extensions
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Security, Audit Trail, Phases A–I Checklist & P1–P7 Extensions
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Sub-navigasi Pengaturan dan Roadmap"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
        >
          <button
            role="tab"
            aria-selected={subTab === 'rbac_audit'}
            onClick={() => setSubTab('rbac_audit')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'rbac_audit'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            RBAC, Audit Log & Observability
          </button>
          <button
            role="tab"
            aria-selected={subTab === 'phases_checklist'}
            onClick={() => setSubTab('phases_checklist')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'phases_checklist'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Phases A–I Plan & Spec PDF
          </button>
          <button
            role="tab"
            aria-selected={subTab === 'roadmap_extensions'}
            onClick={() => setSubTab('roadmap_extensions')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'roadmap_extensions'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            P1–P7 Architecture Extensions & SQL Blueprint
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: RBAC PERMISSIONS, AUDIT LOGS & OBSERVABILITY */}
      {subTab === 'rbac_audit' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Role & Server-Side Permission Matrix */}
            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="pb-3 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Role P0 & Server-Side Permission Simulator
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ubah peran aktif untuk menguji validasi izin pada endpoint API dan kontrol UI.
                  </p>
                </div>
                <select
                  aria-label="Pilih Peran RBAC Aktif"
                  value={currentRole}
                  onChange={(e) => onChangeRole(e.target.value as P0Role)}
                  className="px-3 py-1.5 text-xs font-bold bg-indigo-50 text-indigo-900 border border-indigo-300 rounded-lg"
                >
                  {(['Owner', 'Admin', 'Manager', 'Editor', 'Viewer'] as P0Role[]).map(
                    (r) => (
                      <option key={r} value={r}>
                        Role: {r}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {ALL_P0_PERMISSIONS.map((perm) => {
                  const allowed = grantedPermissions.includes(perm);
                  return (
                    <div
                      key={perm}
                      className="p-2 rounded border border-slate-200 bg-slate-50/60 flex items-center justify-between font-mono text-[11px]"
                    >
                      <span className="text-slate-800">{perm}</span>
                      <span
                        className={`font-bold ${
                          allowed ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {allowed ? 'ALLOW' : 'DENY'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Observability & Operational Health Checks (Section 15) */}
            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="pb-3 border-b border-slate-200">
                <h2 className="text-base font-bold text-slate-900">
                  Observability, Queue Telemetry & Service Health Checks
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Structured log fields: <code className="font-mono">request_id, correlation_id, job_id, workspace_id, provider, attempt, duration_ms, status</code>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-slate-500">Publishing Success Rate</p>
                  <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                    87.5% (7/8 Jobs)
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    1 Auth Failure isolated to LinkedIn
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-slate-500">Avg Publishing Latency</p>
                  <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                    910 ms
                  </p>
                  <p className="text-[11px] text-emerald-700 mt-0.5">
                    Queue Delay: 42 ms · Lock TTL: 30s
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-slate-500">PostgreSQL + Redis Queue</p>
                  <p className="text-sm font-bold text-emerald-700 font-mono mt-1">
                    HEALTHY · 0 Stalled Jobs
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Idempotency & Distributed Lock Active
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-slate-500">S3 Media Storage & KMS Vault</p>
                  <p className="text-sm font-bold text-emerald-700 font-mono mt-1">
                    HEALTHY · AES-256-GCM
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Zero plaintext token exposure
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Audit Log Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="pb-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Immutable Security & Publishing Audit Log ({auditLogs.length} Events)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Mencatat actor, role, action, entity, before/after state, request_id, dan timestamp secara aman tanpa membocorkan kredensial.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 font-medium">Timestamp (UTC)</th>
                    <th className="py-2.5 font-medium">Actor & Role</th>
                    <th className="py-2.5 font-medium">Action & Entity</th>
                    <th className="py-2.5 font-medium">State Transition</th>
                    <th className="py-2.5 font-medium">Summary & Request ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-3 font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap pr-3">
                        {log.timestamp}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <span className="font-semibold text-slate-900">
                          {log.actor}
                        </span>{' '}
                        <span className="text-slate-500">({log.role})</span>
                      </td>
                      <td className="py-3 font-mono text-[11px] text-indigo-700 pr-3 whitespace-nowrap">
                        {log.action} · {log.entityId}
                      </td>
                      <td className="py-3 font-mono text-[11px] text-slate-700 pr-3 whitespace-nowrap">
                        {log.beforeState ? `${log.beforeState} → ${log.afterState}` : '—'}
                      </td>
                      <td className="py-3 text-slate-600">
                        <p>{log.summary}</p>
                        <p className="font-mono text-[10px] text-slate-400">
                          Request ID: {log.requestId}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PHASES A-I PLAN & MASTER SPEC PDF */}
      {subTab === 'phases_checklist' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Urutan Implementasi P0 (Phases A–I) & Status Verifikasi
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sesuai dokumen Master AI Build Prompt V1.0 — AI Marketing Operating System.
                </p>
              </div>
              <a
                href="/assets/aistudio/Master_AI_Build_Prompt_AI_Marketing_OS_Social_Auto_Scheduling_First_V1_4f1fbd23.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 self-start"
              >
                <FileText className="w-3.5 h-3.5" />
                Buka Dokumen PDF Master AI Build Prompt V1.0
              </a>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {P0_IMPLEMENTATION_PHASES.map((item) => (
                <div
                  key={item.phase}
                  className="py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
                >
                  <div className="lg:col-span-3 font-bold text-slate-900">
                    {item.phase}
                  </div>
                  <div className="lg:col-span-5 text-slate-600">{item.scope}</div>
                  <div className="lg:col-span-3 text-slate-700">
                    Exit: {item.exitCriteria}
                  </div>
                  <div className="lg:col-span-1 text-right font-mono font-bold text-emerald-700">
                    {item.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: P1-P7 ARCHITECTURE EXTENSIONS & SYSTEM BLUEPRINT */}
      {subTab === 'roadmap_extensions' && (
        <div className="space-y-6">
          <div className="bg-amber-50/70 rounded-xl border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-xs text-amber-950 space-y-0.5">
              <p className="font-bold">
                Section 21 · Future Roadmap Extension Points (P1–P7 Sandbox & System Architecture Blueprint)
              </p>
              <p className="text-amber-800">
                Modul di bawah ini dipisahkan secara modular dari fondasi P0 sebagai ekstensi arsitektur jangka panjang (P1 AI Content Studio, P2 Analytics, P3 Unified Inbox & Bulk Automation, serta Skema SQL/Kode Backend).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveExtensionModule('architecture')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  activeExtensionModule === 'architecture'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-300'
                }`}
              >
                SQL Schema & Backend Blueprint
              </button>
              <button
                type="button"
                onClick={() => setActiveExtensionModule('bulk_evergreen')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  activeExtensionModule === 'bulk_evergreen'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-300'
                }`}
              >
                Bulk CSV & Evergreen (P3)
              </button>
              <button
                type="button"
                onClick={() => setActiveExtensionModule('studio')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  activeExtensionModule === 'studio'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-300'
                }`}
              >
                AI Content Studio (P1)
              </button>
              <button
                type="button"
                onClick={() => setActiveExtensionModule('inbox')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  activeExtensionModule === 'inbox'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-300'
                }`}
              >
                Unified Inbox (P3)
              </button>
              <button
                type="button"
                onClick={() => setActiveExtensionModule('analyse')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  activeExtensionModule === 'analyse'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-300'
                }`}
              >
                Analytics & White-Label (P2/P6)
              </button>
            </div>
          </div>

          {activeExtensionModule === 'architecture' && (
            <ArchitectureView
              platforms={legacyPlatforms}
              setPlatforms={setLegacyPlatforms}
              activeWorkspaceName={activeWorkspaceName}
              setActiveWorkspaceName={setActiveWorkspaceName}
            />
          )}
          {activeExtensionModule === 'bulk_evergreen' && (
            <PublishView
              posts={legacyPosts}
              setPosts={setLegacyPosts}
              evergreenQueues={evergreenQueues}
              setEvergreenQueues={setEvergreenQueues}
              activeWorkspaceName={activeWorkspaceName}
              onOpenNewPostModal={() => {}}
            />
          )}
          {activeExtensionModule === 'studio' && (
            <StudioView
              activeWorkspaceName={activeWorkspaceName}
              onScheduleFromStudio={(np) =>
                setLegacyPosts((prev) => [np, ...prev])
              }
            />
          )}
          {activeExtensionModule === 'inbox' && (
            <EngageView
              messages={inboxMessages}
              setMessages={setInboxMessages}
              activeWorkspaceName={activeWorkspaceName}
            />
          )}
          {activeExtensionModule === 'analyse' && (
            <AnalyseView activeWorkspaceName={activeWorkspaceName} />
          )}
        </div>
      )}
    </div>
  );
}

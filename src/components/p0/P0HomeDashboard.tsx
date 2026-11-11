import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  RefreshCw,
  Plus,
  Play,
  ShieldCheck,
  ExternalLink,
  Activity,
} from 'lucide-react';
import {
  SocialAccountRecord,
  P0Role,
  PROVIDER_CAPABILITY_REGISTRY,
} from '../../domain/p0Engine';
import {
  MasterScheduledPost,
  SystemNotificationItem,
} from '../../data/p0StoreData';
import { PlatformEngagementSummaryWidget } from './PlatformEngagementSummaryWidget';
import { DailyEngagementGrowthChart } from './DailyEngagementGrowthChart';

interface P0HomeDashboardProps {
  accounts: SocialAccountRecord[];
  masterPosts: MasterScheduledPost[];
  notifications: SystemNotificationItem[];
  currentRole: P0Role;
  activeWorkspaceName: string;
  isRunningWorker: boolean;
  onNavigate: (tab: 'dashboard' | 'content' | 'calendar' | 'accounts' | 'settings') => void;
  onReconnectAccount: (accountId: string) => void;
  onExecuteMasterPostWorker: (masterPostId: string) => void;
  onMarkNotificationRead: (notifId: string) => void;
}

export function P0HomeDashboard({
  accounts,
  masterPosts,
  notifications,
  currentRole,
  activeWorkspaceName,
  isRunningWorker,
  onNavigate,
  onReconnectAccount,
  onExecuteMasterPostWorker,
  onMarkNotificationRead,
}: P0HomeDashboardProps) {
  const activeAccounts = accounts.filter((a) => a.status === 'ACTIVE');
  const attentionAccounts = accounts.filter((a) => a.status !== 'ACTIVE');
  const upcomingPosts = masterPosts.filter((p) => p.masterStatus === 'SCHEDULED');

  const allTargetJobs = masterPosts.flatMap((mp) =>
    mp.targetJobs.map((tj) => ({
      ...tj,
      masterTitle: mp.internalTitle,
      masterStatus: mp.masterStatus,
    }))
  );

  const failedJobs = allTargetJobs.filter(
    (j) => j.status === 'FAILED' || j.status === 'RECONCILIATION_REQUIRED'
  );
  const publishedJobsCount = allTargetJobs.filter(
    (j) => j.status === 'PUBLISHED'
  ).length;

  return (
    <div className="space-y-6">
      {/* Honest Demo & P0 Foundation Banner (Section 0, 13 & 16) */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-mono font-semibold text-indigo-700">
              DEMO DATA · MOCK PROVIDERS (LOCAL DEV)
            </span>
            <span aria-hidden="true">·</span>
            <span>Priority P0: Social Media Connection + Auto Scheduling + Multi-Platform Publishing</span>
            <span aria-hidden="true">·</span>
            <span>
              Role Aktif: <strong className="text-slate-900">{currentRole}</strong>
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            AI Marketing Operating System — P0 Command Center
          </h1>
          <p className="text-xs text-slate-500">
            Prinsip Produk: <strong>Reliability before intelligence. Connect first. Schedule reliably. Publish everywhere.</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('accounts')}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
          >
            Kelola Koneksi Sosial ({activeAccounts.length}/{accounts.length})
          </button>
          <button
            type="button"
            onClick={() => onNavigate('content')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Quick Create Master Post
          </button>
        </div>
      </div>

      {/* First Wow Moment Banner + 4 Core Operational KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Connected Social Accounts</p>
          <p className="text-xl font-bold text-slate-900 tabular-nums mt-1 whitespace-nowrap">
            {activeAccounts.length} / {accounts.length} Active
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {attentionAccounts.length} butuh perhatian (Expired / Disconnected)
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Upcoming Scheduled Posts</p>
          <p className="text-xl font-bold text-slate-900 tabular-nums mt-1 whitespace-nowrap">
            {upcomingPosts.length} Master Posts
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Dieksekusi oleh Backend Worker (UTC Canonical)
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Target Publishing Status</p>
          <p className="text-xl font-bold text-slate-900 tabular-nums mt-1 whitespace-nowrap">
            {publishedJobsCount} Published · {failedJobs.length} Failed
          </p>
          <p className="text-xs text-emerald-700 mt-1">
            Mendukung Partial Success & Idempotent Retry
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">First Wow Moment Activation</p>
          <p className="text-xl font-bold text-emerald-700 tabular-nums mt-1 whitespace-nowrap">
            4 / 4 Networks Live
          </p>
          <p className="text-xs text-slate-500 mt-1">
            1 Master Post → IG, FB, X, Threads otomatis
          </p>
        </div>
      </div>

      {/* Cross-Platform Real-Time Engagement Summary Widget */}
      <PlatformEngagementSummaryWidget
        accounts={accounts}
        masterPosts={masterPosts}
        onNavigateToContent={() => onNavigate('content')}
        onNavigateToAccounts={() => onNavigate('accounts')}
      />

      {/* 30-Day Daily Engagement Growth Recharts Line Chart */}
      <DailyEngagementGrowthChart accounts={accounts} />

      {/* Main 12-Col Grid: Left (Recent Failures + Upcoming Queue), Right (Connected Accounts + Integration Health) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Recent Failures & Partial Success Recovery (Section 9 & 13) */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Recent Failures & Partial Publishing Recovery
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Isolasi kegagalan per target platform: kegagalan satu akun tidak membatalkan target lain yang berhasil.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
              >
                Buka Publishing History →
              </button>
            </div>

            {failedJobs.length === 0 ? (
              <div className="p-6 rounded-lg bg-emerald-50/60 border border-emerald-200 text-center space-y-1">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                <p className="text-sm font-semibold text-emerald-950">
                  Seluruh Target Publikasi Berjalan Normal (0 Kegagalan Aktif)
                </p>
                <p className="text-xs text-emerald-800">
                  Semua antrean yang sempat gagal telah berhasil direkonsiliasi atau dipublikasikan ulang.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {failedJobs.map((job) => {
                  const account = accounts.find((a) => a.id === job.socialAccountId);
                  const caps = PROVIDER_CAPABILITY_REGISTRY[job.provider];
                  return (
                    <div
                      key={job.id}
                      className="p-4 rounded-lg bg-red-50/50 border border-red-200 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-red-900">
                          {caps.displayName} · {job.accountUsername} · Status Master:{' '}
                          <span className="font-mono">{job.masterStatus}</span>
                        </span>
                        <span className="font-mono text-red-700 tabular-nums">
                          Error: {job.errorCode} · Attempt {job.attemptCount}/{job.maxAttempts}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          Post: {job.masterTitle}
                        </p>
                        <p className="text-xs text-red-800 mt-1 leading-relaxed">
                          {job.humanErrorMessage}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-red-200/80">
                        <span className="text-[11px] font-mono text-slate-600 truncate max-w-xs">
                          Idempotency: {job.idempotencyKey}
                        </span>
                        <div className="flex items-center gap-2">
                          {account && account.status !== 'ACTIVE' && (
                            <button
                              type="button"
                              onClick={() => onReconnectAccount(account.id)}
                              className="px-3 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
                            >
                              1. Reconnect {caps.displayName}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isRunningWorker}
                            onClick={() => onExecuteMasterPostWorker(job.masterPostId)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Retry Target via Worker
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Posts & Backend Worker Trigger */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Upcoming Scheduled Posts & Multi-Platform Status
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Menampilkan waktu kanonis UTC, zona waktu IANA, dan rincian status per akun target.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
              >
                Lihat Kalender →
              </button>
            </div>

            <div className="space-y-3">
              {masterPosts.map((mp) => {
                const pubCount = mp.targetJobs.filter(
                  (j) => j.status === 'PUBLISHED'
                ).length;
                const failCount = mp.targetJobs.filter(
                  (j) => j.status === 'FAILED'
                ).length;
                return (
                  <div
                    key={mp.id}
                    className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                      <span>
                        Lokal: <strong className="text-slate-800">{mp.originalLocalDatetime.replace('T', ' ')}</strong> ({mp.ianaTimezone} · {mp.utcOffsetLabel})
                      </span>
                      <span className="font-mono">
                        UTC: {mp.scheduledAtUtc}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {mp.internalTitle}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                          {mp.caption}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-mono font-semibold whitespace-nowrap ${
                          mp.masterStatus === 'PUBLISHED'
                            ? 'text-emerald-700'
                            : mp.masterStatus === 'PARTIALLY_PUBLISHED'
                            ? 'text-amber-700'
                            : mp.masterStatus === 'FAILED'
                            ? 'text-red-600'
                            : 'text-indigo-700'
                        }`}
                      >
                        {mp.masterStatus}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 text-xs">
                      <span className="text-slate-600 tabular-nums">
                        Target: {mp.targetJobs.map((t) => t.provider).join(' · ')} ({pubCount}/{mp.targetJobs.length} Published
                        {failCount > 0 ? ` · ${failCount} Failed` : ''})
                      </span>

                      {mp.masterStatus !== 'PUBLISHED' && (
                        <button
                          type="button"
                          disabled={isRunningWorker}
                          onClick={() => onExecuteMasterPostWorker(mp.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-slate-900 rounded hover:bg-slate-800 disabled:opacity-50 transition-colors"
                        >
                          <Play className="w-3 h-3" />
                          {isRunningWorker
                            ? 'Worker Running...'
                            : 'Jalankan Worker Sekarang'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Integration Health, Connected Accounts & Notifications */}
        <div className="lg:col-span-5 space-y-6">
          {/* Integration Health Matrix */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Integration Health & Token Status (8 Core Providers)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Status jujur: Mock Provider Adapter untuk pengembangan & kontrak pengujian.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('accounts')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Detail OAuth →
              </button>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {accounts.map((acc) => {
                const caps = PROVIDER_CAPABILITY_REGISTRY[acc.provider];
                return (
                  <div
                    key={acc.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {caps.displayName}{' '}
                        <span className="font-normal text-slate-500">
                          · {acc.username}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                        Mode: {!acc.isMockProvider ? 'REAL_OAUTH (LIVE)' : 'MOCK_DEV'} · Sync:{' '}
                        {new Date(acc.lastSyncAt).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-mono font-semibold ${
                          acc.status === 'ACTIVE'
                            ? 'text-emerald-700'
                            : acc.status === 'EXPIRED'
                            ? 'text-red-600'
                            : 'text-amber-700'
                        }`}
                      >
                        {acc.status}
                      </span>
                      {acc.status !== 'ACTIVE' && (
                        <button
                          type="button"
                          onClick={() => onReconnectAccount(acc.id)}
                          className="px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 rounded hover:bg-indigo-700 transition-colors"
                        >
                          Reconnect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Operational Notifications */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                Operational Notifications & Alerts
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {notifications.filter((n) => !n.read).length} belum dibaca
              </span>
            </div>

            <div className="space-y-2.5">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3 rounded-lg border text-xs space-y-1 ${
                    notif.read
                      ? 'bg-slate-50/60 border-slate-200 text-slate-600'
                      : 'bg-amber-50/40 border-amber-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{notif.title}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {notif.createdAt}
                    </span>
                  </div>
                  <p className="leading-relaxed text-slate-600">{notif.message}</p>
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => onMarkNotificationRead(notif.id)}
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 pt-1"
                    >
                      Tandai sudah dibaca
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

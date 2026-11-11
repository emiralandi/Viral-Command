import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Copy,
  XCircle,
  Play,
  ShieldAlert,
  Share2,
} from 'lucide-react';
import {
  CoreProviderId,
  SocialAccountRecord,
  PROVIDER_CAPABILITY_REGISTRY,
  PublishingState,
} from '../../domain/p0Engine';
import {
  MasterScheduledPost,
  TargetPublishingJob,
} from '../../data/p0StoreData';

interface P0CalendarAndHistoryProps {
  masterPosts: MasterScheduledPost[];
  accounts: SocialAccountRecord[];
  isRunningWorker: boolean;
  onRescheduleMasterPost: (masterPostId: string, newDayOfMonth: number) => void;
  onCancelMasterPost: (masterPostId: string) => void;
  onDuplicateMasterPost: (masterPostId: string) => void;
  onExecuteMasterPostWorker: (masterPostId: string) => void;
  onReconnectAccount: (accountId: string) => void;
  onSimulateAmbiguousTimeout: (masterPostId: string, jobId: string) => void;
  onReconcileTimedOutJob: (masterPostId: string, jobId: string) => void;
  onSharePost?: (post: MasterScheduledPost) => void;
}

export function P0CalendarAndHistory({
  masterPosts,
  accounts,
  isRunningWorker,
  onRescheduleMasterPost,
  onCancelMasterPost,
  onDuplicateMasterPost,
  onExecuteMasterPostWorker,
  onReconnectAccount,
  onSimulateAmbiguousTimeout,
  onReconcileTimedOutJob,
  onSharePost,
}: P0CalendarAndHistoryProps) {
  const [subView, setSubView] = useState<'history' | 'calendar'>('history');
  const [calendarMode, setCalendarMode] = useState<'month' | 'week' | 'day' | 'list'>('month');
  const [filterPlatform, setFilterPlatform] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [selectedJobDetail, setSelectedJobDetail] = useState<{
    masterTitle: string;
    job: TargetPublishingJob;
  } | null>(null);
  const [draggedMasterId, setDraggedMasterId] = useState<string | null>(null);

  // Filter master posts
  const filteredPosts = masterPosts.filter((mp) => {
    const matchPlat =
      filterPlatform === 'ALL' ||
      mp.targetJobs.some((tj) => tj.provider === filterPlatform);
    const matchStatus =
      filterStatus === 'ALL' || mp.masterStatus === filterStatus;
    return matchPlat && matchStatus;
  });

  // Flatten target jobs for Publishing History table (1 record per target platform/account)
  const flattenedTargetRecords = filteredPosts.flatMap((mp) =>
    mp.targetJobs
      .filter((tj) => filterPlatform === 'ALL' || tj.provider === filterPlatform)
      .map((tj) => ({
        masterPost: mp,
        job: tj,
      }))
  );

  const daysInView =
    calendarMode === 'day'
      ? [6]
      : calendarMode === 'week'
      ? [1, 2, 3, 4, 5, 6, 7]
      : Array.from({ length: 14 }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      {/* Header & Sub-Navigation */}
      <div className="space-y-4 pb-5 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              Section 9 & 10 · Publishing History, Retry/Reconciliation & Multi-View Calendar
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Publishing History, Job Attempts & Audited Calendar
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Mode Tampilan Kalender dan Riwayat"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start"
          >
            <button
              role="tab"
              aria-selected={subView === 'history'}
              onClick={() => setSubView('history')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subView === 'history'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Publishing History ({flattenedTargetRecords.length} Target Jobs)
            </button>
            <button
              role="tab"
              aria-selected={subView === 'calendar'}
              onClick={() => setSubView('calendar')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subView === 'calendar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Calendar (Month / Week / Day / List)
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="filter-platform-select" className="text-xs text-slate-500">
              Filter Platform:
            </label>
            <select
              id="filter-platform-select"
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg"
            >
              <option value="ALL">Semua Platform (8 Providers)</option>
              {Object.values(PROVIDER_CAPABILITY_REGISTRY).map((p) => (
                <option key={p.provider} value={p.provider}>
                  {p.displayName}
                </option>
              ))}
            </select>

            <label htmlFor="filter-status-select" className="text-xs text-slate-500 ml-2">
              Status Master:
            </label>
            <select
              id="filter-status-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg"
            >
              <option value="ALL">Semua Status</option>
              <option value="SCHEDULED">SCHEDULED</option>
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="PARTIALLY_PUBLISHED">PARTIALLY_PUBLISHED</option>
              <option value="FAILED">FAILED</option>
              <option value="RECONCILIATION_REQUIRED">RECONCILIATION_REQUIRED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          {subView === 'calendar' && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              {(['month', 'week', 'day', 'list'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setCalendarMode(m)}
                  className={`px-2.5 py-1 text-xs font-medium uppercase rounded transition-colors ${
                    calendarMode === m
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* VIEW 1: PUBLISHING HISTORY (Per Target Record + Job Inspector + Timeout Reconciliation) */}
      {subView === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="pb-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Per-Target Publishing Records ({flattenedTargetRecords.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Satu baris per target akun/platform. Mendukung Partial Success, Retry aman, dan Rekonsiliasi Timeout.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 pr-3 font-medium">Master Post & Target Account</th>
                    <th className="py-2.5 pr-3 font-medium">Status & Attempts</th>
                    <th className="py-2.5 pr-3 font-medium">External ID / Error</th>
                    <th className="py-2.5 font-medium text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {flattenedTargetRecords.map(({ masterPost, job }) => {
                    const caps = PROVIDER_CAPABILITY_REGISTRY[job.provider];
                    const account = accounts.find((a) => a.id === job.socialAccountId);
                    return (
                      <tr key={job.id} className="hover:bg-slate-50/80">
                        <td className="py-3 pr-3 max-w-[230px]">
                          <p className="font-semibold text-slate-900 truncate">
                            {caps.displayName} · {job.accountUsername}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {masterPost.internalTitle}
                          </p>
                          <p className="font-mono text-[10px] text-slate-400 tabular-nums mt-0.5">
                            UTC: {job.scheduledAtUtc.replace('.000Z', 'Z')}
                          </p>
                        </td>
                        <td className="py-3 whitespace-nowrap pr-3">
                          <span
                            className={`font-mono font-semibold block ${
                              job.status === 'PUBLISHED'
                                ? 'text-emerald-700'
                                : job.status === 'FAILED'
                                ? 'text-red-600'
                                : job.status === 'RECONCILIATION_REQUIRED'
                                ? 'text-amber-700'
                                : 'text-indigo-700'
                            }`}
                          >
                            {job.status}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                            Attempt {job.attemptCount}/{job.maxAttempts}
                          </span>
                        </td>
                        <td className="py-3 pr-3 max-w-[210px]">
                          {job.status === 'PUBLISHED' && job.externalPostId ? (
                            <span className="font-mono text-[11px] text-emerald-700 truncate block">
                              ID: {job.externalPostId}
                            </span>
                          ) : job.humanErrorMessage ? (
                            <span className="text-[11px] text-red-700 line-clamp-2">
                              {job.humanErrorMessage}
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              Waiting in queue
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedJobDetail({
                                  masterTitle: masterPost.internalTitle,
                                  job,
                                })
                              }
                              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 rounded hover:bg-slate-200"
                            >
                              Inspect Job
                            </button>

                            {job.status === 'FAILED' && (
                              <>
                                {account && account.status !== 'ACTIVE' && (
                                  <button
                                    type="button"
                                    onClick={() => onReconnectAccount(account.id)}
                                    className="px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded hover:bg-indigo-100"
                                  >
                                    Reconnect
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={isRunningWorker}
                                  onClick={() =>
                                    onExecuteMasterPostWorker(masterPost.id)
                                  }
                                  className="px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 rounded hover:bg-indigo-700"
                                >
                                  Retry
                                </button>
                              </>
                            )}

                            {job.status === 'RECONCILIATION_REQUIRED' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onReconcileTimedOutJob(masterPost.id, job.id)
                                }
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-amber-600 rounded hover:bg-amber-700"
                              >
                                Reconcile Status
                              </button>
                            )}

                            {job.status === 'SCHEDULED' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onSimulateAmbiguousTimeout(masterPost.id, job.id)
                                }
                                className="px-2 py-1 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded hover:bg-amber-100"
                              >
                                Test Timeout
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column: Job & Attempt Inspector (Section 9 & 10) */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">
                PublishingJob & Attempt Inspector
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Menampilkan idempotency key, riwayat percobaan, dan respons provider yang telah disanitasi.
              </p>
            </div>

            {!selectedJobDetail ? (
              <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                <p>
                  Klik tombol <strong>Inspect Job</strong> pada salah satu baris di tabel untuk menginspeksi metadata <code className="font-mono">PublishingJob</code> dan <code className="font-mono">PublishingAttempt</code>.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                  <p className="font-bold text-slate-900">
                    {selectedJobDetail.masterTitle}
                  </p>
                  <p className="font-mono text-[11px] text-slate-600">
                    Job ID: {selectedJobDetail.job.id} · Status:{' '}
                    <strong>{selectedJobDetail.job.status}</strong>
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 break-all">
                    Idempotency Key: {selectedJobDetail.job.idempotencyKey}
                  </p>
                  {selectedJobDetail.job.publishedUrl && (
                    <p className="font-mono text-[11px] text-emerald-700 break-all">
                      External URL: {selectedJobDetail.job.publishedUrl}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="font-semibold text-slate-900">
                    Riwayat PublishingAttempt ({selectedJobDetail.job.attempts.length})
                  </p>
                  {selectedJobDetail.job.attempts.length === 0 ? (
                    <p className="text-slate-500">
                      Belum ada percobaan eksekusi (Job masih berada di antrean SCHEDULED).
                    </p>
                  ) : (
                    selectedJobDetail.job.attempts.map((att) => (
                      <div
                        key={att.id}
                        className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] space-y-1"
                      >
                        <div className="flex items-center justify-between text-emerald-400">
                          <span>
                            Attempt #{att.attemptNumber} · {att.status}
                          </span>
                          <span>{att.durationMs}ms</span>
                        </div>
                        <div className="text-slate-400">
                          Request ID: {att.requestId} · Retryable:{' '}
                          {String(att.retryable)}
                        </div>
                        <pre className="text-slate-200 overflow-x-auto pt-1">
                          {JSON.stringify(att.sanitizedResponse, null, 2)}
                        </pre>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: CALENDAR (Month / Week / Day / List + Audited Reschedule & Cancel) */}
      {subView === 'calendar' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kalender Publikasi Tervalidasi ({calendarMode.toUpperCase()} View)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Setiap perubahan waktu melalui drag-and-drop atau tombol geser hari otomatis dicatat ke dalam Audit Log.
              </p>
            </div>
          </div>

          {calendarMode === 'list' ? (
            <div className="space-y-3">
              {filteredPosts.map((mp) => (
                <div
                  key={mp.id}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                      <span>{mp.originalLocalDatetime.replace('T', ' ')}</span>
                      <span>·</span>
                      <span>{mp.ianaTimezone}</span>
                      <span>·</span>
                      <span className="font-bold text-slate-800">
                        {mp.masterStatus}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {mp.internalTitle}
                    </h3>
                    <p className="text-xs text-slate-600">{mp.caption}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {onSharePost && (
                      <button
                        type="button"
                        onClick={() => onSharePost(mp)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 flex items-center gap-1"
                        title="Bagikan Tautan Bitly-Style"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Bagikan Link</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDuplicateMasterPost(mp.id)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
                    >
                      Duplicate
                    </button>
                    {mp.masterStatus === 'SCHEDULED' && (
                      <button
                        type="button"
                        onClick={() => onCancelMasterPost(mp.id)}
                        className="px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
                      >
                        Cancel Schedule
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              className={`grid gap-3 ${
                calendarMode === 'day'
                  ? 'grid-cols-1'
                  : 'grid-cols-2 sm:grid-cols-7'
              }`}
            >
              {daysInView.map((dayNum) => {
                const dayPosts = filteredPosts.filter((mp) => {
                  const d = new Date(mp.scheduledAtUtc).getUTCDate();
                  return d === dayNum;
                });
                return (
                  <div
                    key={dayNum}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedMasterId) {
                        onRescheduleMasterPost(draggedMasterId, dayNum);
                        setDraggedMasterId(null);
                      }
                    }}
                    className="min-h-[145px] p-3 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700 tabular-nums">
                      <span>{dayNum} Nov 2026</span>
                      <span>{dayPosts.length} post</span>
                    </div>

                    <div className="space-y-2 my-2">
                      {dayPosts.map((mp) => (
                        <div
                          key={mp.id}
                          draggable
                          onDragStart={() => setDraggedMasterId(mp.id)}
                          className="p-2.5 rounded bg-white border border-slate-200 shadow-2xs space-y-1 cursor-grab"
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                            <span>{mp.originalLocalDatetime.split('T')[1]}</span>
                            <span className="font-bold text-indigo-700">
                              {mp.masterStatus}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-900 line-clamp-2">
                            {mp.internalTitle}
                          </p>
                          <div className="flex items-center justify-between pt-1 gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                onRescheduleMasterPost(
                                  mp.id,
                                  Math.min(14, dayNum + 1)
                                )
                              }
                              className="text-[10px] font-semibold text-indigo-600 hover:underline"
                            >
                              +1 Hari
                            </button>
                            {onSharePost && (
                              <button
                                type="button"
                                onClick={() => onSharePost(mp)}
                                className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded hover:bg-indigo-100 flex items-center gap-0.5"
                                title="Bagikan Link Bitly"
                              >
                                <Share2 className="w-2.5 h-2.5" />
                                <span>Share</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onDuplicateMasterPost(mp.id)}
                              className="text-[10px] text-slate-500 hover:text-slate-800"
                            >
                              Duplikat
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <span className="text-[10px] text-slate-400">
                      Drop untuk reschedule
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

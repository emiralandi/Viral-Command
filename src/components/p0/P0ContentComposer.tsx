import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Send,
  Image as ImageIcon,
  Film,
  Globe,
  Eye,
  ShieldAlert,
  Link2,
} from 'lucide-react';
import {
  CoreProviderId,
  SocialAccountRecord,
  MediaAssetItem,
  PROVIDER_CAPABILITY_REGISTRY,
  validatePublishInputForProvider,
  convertLocalToCanonicalUtc,
  generateIdempotencyKey,
  P0Role,
  hasPermission,
} from '../../domain/p0Engine';
import { MasterScheduledPost, TargetPublishingJob } from '../../data/p0StoreData';

interface P0ContentComposerProps {
  accounts: SocialAccountRecord[];
  mediaLibrary: MediaAssetItem[];
  currentRole: P0Role;
  activeWorkspaceName: string;
  onScheduleMasterPost: (newPost: MasterScheduledPost, publishImmediately: boolean) => void;
}

const IANA_TIMEZONES = [
  { id: 'Asia/Jakarta', label: 'Asia/Jakarta (WIB · UTC+07:00)' },
  { id: 'Asia/Makassar', label: 'Asia/Makassar (WITA · UTC+08:00)' },
  { id: 'Asia/Singapore', label: 'Asia/Singapore (SGT · UTC+08:00)' },
  { id: 'UTC', label: 'UTC (Canonical Coordinated Universal Time)' },
  { id: 'America/New_York', label: 'America/New_York (ET · DST Aware)' },
  { id: 'Europe/London', label: 'Europe/London (GMT/BST · DST Aware)' },
];

export function P0ContentComposer({
  accounts,
  mediaLibrary,
  currentRole,
  activeWorkspaceName,
  onScheduleMasterPost,
}: P0ContentComposerProps) {
  const [internalTitle, setInternalTitle] = useState<string>(
    'Kampanye Multi-Platform: Rilis Kopi Arabika Gayo Wine'
  );
  const [caption, setCaption] = useState<string>(
    'Rilis terbatas Kopi Arabika Gayo Wine dengan proses fermentasi 72 jam. Rasakan aroma buah tropis dan coklat hitam yang seimbang di setiap seduhan.'
  );
  const [ctaUrl, setCtaUrl] = useState<string>(
    'https://store.nusantararoasters.id/gayo-wine'
  );
  const [hashtagsInput, setHashtagsInput] = useState<string>(
    '#KopiGayo #SpecialtyCoffee #NusantaraRoasters'
  );
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([
    'media-square-01',
  ]);
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([
    'acc-ig-01',
    'acc-fb-01',
    'acc-x-01',
    'acc-threads-01',
  ]);
  const [platformVariants, setPlatformVariants] = useState<
    Partial<Record<CoreProviderId, string>>
  >({});
  const [activePreviewProvider, setActivePreviewProvider] =
    useState<CoreProviderId>('instagram');

  const [localDateTime, setLocalDateTime] = useState<string>('2026-11-08T19:00');
  const [ianaTimezone, setIanaTimezone] = useState<string>('Asia/Jakarta');
  const [submitBanner, setSubmitBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const canCreateOrSchedule =
    hasPermission(currentRole, 'content.create') &&
    hasPermission(currentRole, 'content.schedule');

  const parsedHashtags = hashtagsInput
    .split(/\s+/)
    .map((h) => h.trim())
    .filter(Boolean);

  const selectedMediaAssets = mediaLibrary.filter((m) =>
    selectedMediaIds.includes(m.id)
  );
  const selectedAccounts = accounts.filter((a) =>
    selectedAccountIds.includes(a.id)
  );

  // Compute canonical UTC time
  let canonicalSchedule = {
    scheduledAtUtc: '2026-11-08T12:00:00.000Z',
    ianaTimezone,
    originalLocalDatetime: localDateTime,
    utcOffsetLabel: 'UTC+07:00',
  };
  try {
    canonicalSchedule = convertLocalToCanonicalUtc(localDateTime, ianaTimezone);
  } catch (_e) {
    // Fallback
  }

  // Run Pre-Schedule Validation per selected target account (Section 7)
  const validationByAccount = selectedAccounts.map((acc) => {
    const effectiveCaption =
      platformVariants[acc.provider]?.trim() || caption.trim();
    const res = validatePublishInputForProvider(
      {
        workspaceId: 'ws-nusantara',
        accountId: acc.id,
        provider: acc.provider,
        caption: effectiveCaption,
        hashtags: parsedHashtags,
        ctaUrl,
        mediaAssets: selectedMediaAssets,
        idempotencyKey: `preview_${acc.id}`,
      },
      acc
    );
    return {
      account: acc,
      capabilities: PROVIDER_CAPABILITY_REGISTRY[acc.provider],
      effectiveCaption,
      valid: res.valid,
      issues: res.issues,
    };
  });

  const allTargetsValid =
    selectedAccounts.length > 0 && validationByAccount.every((v) => v.valid);
  const totalErrors = validationByAccount.reduce(
    (sum, v) => sum + v.issues.filter((i) => i.severity === 'ERROR').length,
    0
  );
  const totalWarnings = validationByAccount.reduce(
    (sum, v) => sum + v.issues.filter((i) => i.severity === 'WARNING').length,
    0
  );

  const handleToggleAccount = (accId: string, provider: CoreProviderId) => {
    setSelectedAccountIds((prev) =>
      prev.includes(accId) ? prev.filter((id) => id !== accId) : [...prev, accId]
    );
    setActivePreviewProvider(provider);
  };

  const handleToggleMedia = (mediaId: string) => {
    setSelectedMediaIds((prev) =>
      prev.includes(mediaId)
        ? prev.filter((id) => id !== mediaId)
        : [...prev, mediaId]
    );
  };

  const handleSubmitMasterPost = (publishImmediately: boolean) => {
    if (!canCreateOrSchedule) {
      setSubmitBanner({
        type: 'error',
        message: `Permission denied: Role "${currentRole}" tidak memiliki izin 'content.schedule'.`,
      });
      return;
    }

    if (selectedAccounts.length === 0) {
      setSubmitBanner({
        type: 'error',
        message: 'Pilih minimal satu akun sosial tujuan sebelum menjadwalkan.',
      });
      return;
    }

    if (!allTargetsValid) {
      setSubmitBanner({
        type: 'error',
        message: `Pre-schedule validation menolak jadwal: terdapat ${totalErrors} error format/akun yang wajib diperbaiki terlebih dahulu.`,
      });
      return;
    }

    const masterId = `mpost-${Date.now().toString().slice(-5)}`;
    const targetJobs: TargetPublishingJob[] = selectedAccounts.map((acc) => ({
      id: `job-${masterId}-${acc.provider}`,
      masterPostId: masterId,
      workspaceId: 'ws-nusantara',
      socialAccountId: acc.id,
      provider: acc.provider,
      accountUsername: acc.username,
      status: 'SCHEDULED',
      idempotencyKey: generateIdempotencyKey(
        'ws-nusantara',
        masterId,
        acc.id,
        canonicalSchedule.scheduledAtUtc
      ),
      attemptCount: 0,
      maxAttempts: 4,
      scheduledAtUtc: canonicalSchedule.scheduledAtUtc,
      attempts: [],
    }));

    const formattedVariants: Partial<
      Record<CoreProviderId, { customCaption?: string }>
    > = {};
    for (const [k, v] of Object.entries(platformVariants)) {
      if (v && v.trim()) {
        formattedVariants[k as CoreProviderId] = { customCaption: v.trim() };
      }
    }

    const newMasterPost: MasterScheduledPost = {
      id: masterId,
      workspaceId: 'ws-nusantara',
      brandName: activeWorkspaceName,
      internalTitle: internalTitle.trim() || 'Untitled Campaign Post',
      caption: caption.trim(),
      ctaUrl: ctaUrl.trim() || undefined,
      hashtags: parsedHashtags,
      mediaAssetIds: selectedMediaIds,
      platformVariants: formattedVariants,
      scheduledAtUtc: canonicalSchedule.scheduledAtUtc,
      ianaTimezone: canonicalSchedule.ianaTimezone,
      originalLocalDatetime: canonicalSchedule.originalLocalDatetime,
      utcOffsetLabel: canonicalSchedule.utcOffsetLabel,
      masterStatus: 'SCHEDULED',
      createdBy: `${currentRole} User`,
      createdAt: new Date().toISOString(),
      targetJobs,
    };

    onScheduleMasterPost(newMasterPost, publishImmediately);
    setSubmitBanner({
      type: 'success',
      message: publishImmediately
        ? `Master Post "${newMasterPost.internalTitle}" dikirim ke Backend Worker untuk dipublikasikan ke ${selectedAccounts.length} platform!`
        : `Master Post "${newMasterPost.internalTitle}" berhasil dijadwalkan pada ${canonicalSchedule.scheduledAtUtc} (${canonicalSchedule.ianaTimezone}) untuk ${selectedAccounts.length} target platform.`,
    });
  };

  const activePreviewValidation =
    validationByAccount.find((v) => v.account.provider === activePreviewProvider) ||
    validationByAccount[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            Section 7 & 8 · Master Content Editor, Pre-Schedule Validation & Timezone Engine
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Create Once. Schedule Once. Publish Everywhere.
          </h1>
        </div>
        <span className="text-xs font-mono text-slate-600 tabular-nums">
          Canonical UTC: {canonicalSchedule.scheduledAtUtc}
        </span>
      </div>

      {submitBanner && (
        <div
          role="alert"
          className={`p-4 rounded-xl border text-xs font-medium flex items-center justify-between ${
            submitBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <span>{submitBanner.message}</span>
          <button
            type="button"
            onClick={() => setSubmitBanner(null)}
            className="underline ml-4"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Step 1-4 Composer & Media & Timezone (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          {/* Step 1: Select Target Social Accounts */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900">
                1. Pilih Akun / Platform Sosial Tujuan ({selectedAccounts.length} Dipilih)
              </label>
              <span className="text-[11px] text-slate-500">
                Hanya menampilkan capability resmi per provider
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {accounts.map((acc) => {
                const caps = PROVIDER_CAPABILITY_REGISTRY[acc.provider];
                const isSelected = selectedAccountIds.includes(acc.id);
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleToggleAccount(acc.id, acc.provider)}
                    className={`p-2.5 rounded-lg border text-left transition-colors ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/40'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-900">
                        {caps.displayName}
                      </span>
                      <span
                        className={`font-mono ${
                          acc.status === 'ACTIVE'
                            ? 'text-emerald-700'
                            : 'text-red-600'
                        }`}
                      >
                        {acc.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {acc.username}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Master Content Fields */}
          <div className="space-y-3 pt-3 border-t border-slate-200">
            <div>
              <label
                htmlFor="p0-internal-title"
                className="block text-xs font-bold text-slate-900 mb-1"
              >
                2. Judul Internal Kampanye
              </label>
              <input
                id="p0-internal-title"
                type="text"
                value={internalTitle}
                onChange={(e) => setInternalTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="p0-master-caption"
                  className="text-xs font-bold text-slate-900"
                >
                  Master Caption / Body
                </label>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {caption.length} karakter (Batas X: 280 · Threads: 500 · IG: 2200)
                </span>
              </div>
              <textarea
                id="p0-master-caption"
                rows={4}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full p-3 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="p0-cta-url"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Call-To-Action URL (Opsional)
                  </label>
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded flex items-center gap-1">
                    <Link2 className="w-3 h-3 text-indigo-600" />
                    Bitly Short Link
                  </span>
                </div>
                <input
                  id="p0-cta-url"
                  type="url"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  placeholder="https://store.brand.id/promo"
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Otomatis terhubung ke ViralLinks untuk tracking klik &amp; share multi-platform.
                </p>
              </div>
              <div>
                <label
                  htmlFor="p0-hashtags"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Hashtags ({parsedHashtags.length} tagar)
                </label>
                <input
                  id="p0-hashtags"
                  type="text"
                  value={hashtagsInput}
                  onChange={(e) => setHashtagsInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Step 3: Media Library Attachment */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                3. Lampirkan Aset dari Media Library ({selectedMediaAssets.length} Dipilih)
              </span>
              <span className="text-[11px] text-slate-500">
                Validasi otomatis MIME, rasio, dan durasi video per provider
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {mediaLibrary.map((media) => {
                const isSelected = selectedMediaIds.includes(media.id);
                return (
                  <button
                    key={media.id}
                    type="button"
                    onClick={() => handleToggleMedia(media.id)}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/40'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-mono uppercase">{media.mediaType}</span>
                      <span className="font-mono tabular-nums">{media.aspectRatio}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-900 truncate mt-1">
                      {media.filename}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                      {media.width}×{media.height}
                      {media.durationSec ? ` · ${media.durationSec}s` : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Date, Time & IANA Timezone */}
          <div className="space-y-3 pt-3 border-t border-slate-200">
            <span className="block text-xs font-bold text-slate-900">
              4. Waktu Penjadwalan & Zona Waktu IANA (Canonical UTC Storage)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="p0-local-datetime"
                  className="block text-xs text-slate-600 mb-1"
                >
                  Tanggal & Waktu Lokal
                </label>
                <input
                  id="p0-local-datetime"
                  type="datetime-local"
                  value={localDateTime}
                  onChange={(e) => setLocalDateTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label
                  htmlFor="p0-iana-timezone"
                  className="block text-xs text-slate-600 mb-1"
                >
                  Zona Waktu IANA Workspace/User
                </label>
                <select
                  id="p0-iana-timezone"
                  value={ianaTimezone}
                  onChange={(e) => setIanaTimezone(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                >
                  {IANA_TIMEZONES.map((tz) => (
                    <option key={tz.id} value={tz.id}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Per-Platform Preview Tabs, Variant Override & Pre-Schedule Validation Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Platform Preview & Variant Box */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="pb-3 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                Per-Platform Preview & Variant Override
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Periksa tampilan per platform dan sesuaikan caption khusus jika diperlukan.
              </p>
            </div>

            {selectedAccounts.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                Pilih minimal satu akun sosial di sebelah kiri untuk melihat preview.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  {validationByAccount.map((item) => (
                    <button
                      key={item.account.id}
                      type="button"
                      onClick={() => setActivePreviewProvider(item.account.provider)}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                        activePreviewValidation?.account.id === item.account.id
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.capabilities.displayName.split(' ')[0]}{' '}
                      {!item.valid ? '(!)' : '✓'}
                    </button>
                  ))}
                </div>

                {activePreviewValidation && (
                  <div className="space-y-3">
                    <div className="p-4 rounded-xl bg-slate-900 text-slate-100 space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="font-semibold text-white">
                          {activePreviewValidation.capabilities.displayName} ·{' '}
                          {activePreviewValidation.account.username}
                        </span>
                        <span className="font-mono">MOCK PREVIEW</span>
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                        {activePreviewValidation.effectiveCaption}
                      </p>

                      {ctaUrl && (
                        <p className="text-xs font-mono text-indigo-300 truncate">
                          {ctaUrl}
                        </p>
                      )}

                      {parsedHashtags.length > 0 && (
                        <p className="text-xs font-mono text-emerald-400">
                          {parsedHashtags.join(' ')}
                        </p>
                      )}

                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                        <span>
                          Media:{' '}
                          {selectedMediaAssets.length > 0
                            ? selectedMediaAssets
                                .map((m) => `${m.filename} (${m.aspectRatio})`)
                                .join(', ')
                            : 'Tanpa Media (Text Only)'}
                        </span>
                        <span>
                          Limit:{' '}
                          {
                            [
                              activePreviewValidation.effectiveCaption,
                              parsedHashtags.join(' '),
                              ctaUrl,
                            ]
                              .filter(Boolean)
                              .join(' ').length
                          }
                          /{activePreviewValidation.capabilities.maxCaptionLength}
                        </span>
                      </div>
                    </div>

                    {/* Optional Platform-Specific Variant Caption */}
                    <div>
                      <label
                        htmlFor="variant-caption-override"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Custom Variant Caption khusus{' '}
                        {activePreviewValidation.capabilities.displayName} (Opsional)
                      </label>
                      <input
                        id="variant-caption-override"
                        type="text"
                        placeholder="Kosongkan untuk menggunakan Master Caption..."
                        value={
                          platformVariants[activePreviewValidation.account.provider] ||
                          ''
                        }
                        onChange={(e) =>
                          setPlatformVariants((prev) => ({
                            ...prev,
                            [activePreviewValidation.account.provider]:
                              e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Pre-Schedule Validation & Confirmation Summary Box */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                Pre-Schedule Validation & Confirmation Summary
              </h3>
              <span
                className={`text-xs font-mono font-semibold ${
                  allTargetsValid ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {allTargetsValid
                  ? 'READY TO SCHEDULE'
                  : `${totalErrors} ERRORS · ${totalWarnings} WARNINGS`}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {validationByAccount.map((v) => (
                <div
                  key={v.account.id}
                  className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">
                      {v.capabilities.displayName} ({v.account.username})
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        v.valid ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {v.valid ? 'VALID' : 'BLOCKED'}
                    </span>
                  </div>
                  {v.issues.map((iss, idx) => (
                    <p
                      key={idx}
                      className={`text-[11px] ${
                        iss.severity === 'ERROR'
                          ? 'text-red-700 font-medium'
                          : 'text-amber-700'
                      }`}
                    >
                      · [{iss.severity}] {iss.message}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={!allTargetsValid}
                onClick={() => handleSubmitMasterPost(false)}
                className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                Schedule Master Post ({selectedAccounts.length} Targets)
              </button>
              <button
                type="button"
                disabled={!allTargetsValid}
                onClick={() => handleSubmitMasterPost(true)}
                className="py-2.5 px-4 text-xs font-semibold text-slate-900 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                Publish Now via Worker
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

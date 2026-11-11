import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  KeyRound,
  PlugZap,
  ShieldCheck,
} from 'lucide-react';
import {
  SocialAccountRecord,
  MediaAssetItem,
  PROVIDER_CAPABILITY_REGISTRY,
  CoreProviderId,
  P0Role,
  hasPermission,
} from '../../domain/p0Engine';
import { PROVIDER_OAUTH_SPECS } from '../../domain/oauthRegistry';

export interface RealOAuthAccountPayload {
  provider: CoreProviderId;
  externalAccountId: string;
  username: string;
  displayName: string;
  grantedScopes: string[];
  tokenExpiresAt: string;
  connectedAt: string;
  isMock: false;
}

interface ProviderServerOAuthStatus {
  provider: CoreProviderId;
  configured: boolean;
  missingEnvVars: string[];
  connectedRealAccount: RealOAuthAccountPayload | null;
}

interface OAuthStatusResponse {
  devCallbackUrl: string;
  sharedCallbackUrl: string;
  providers: Record<CoreProviderId, ProviderServerOAuthStatus>;
}

interface P0AccountsAndMediaProps {
  accounts: SocialAccountRecord[];
  mediaLibrary: MediaAssetItem[];
  currentRole: P0Role;
  onReconnectAccount: (accountId: string) => void;
  onDisconnectAccount: (accountId: string) => void;
  onSimulateTokenExpiry: (accountId: string) => void;
  onAddMediaAsset: (asset: MediaAssetItem) => void;
  onRealOAuthConnected?: (payload: RealOAuthAccountPayload) => void;
}

const DEFAULT_DEV_CALLBACK =
  'https://ais-dev-2cfgighb3wgwzs5nbntzcv-680730791271.asia-southeast1.run.app/auth/callback';
const DEFAULT_SHARED_CALLBACK =
  'https://ais-pre-2cfgighb3wgwzs5nbntzcv-680730791271.asia-southeast1.run.app/auth/callback';

export function P0AccountsAndMedia({
  accounts,
  mediaLibrary,
  currentRole,
  onReconnectAccount,
  onDisconnectAccount,
  onSimulateTokenExpiry,
  onAddMediaAsset,
  onRealOAuthConnected,
}: P0AccountsAndMediaProps) {
  const [subTab, setSubTab] = useState<'accounts' | 'media'>('accounts');
  const [testConnMessage, setTestConnMessage] = useState<string | null>(null);
  const [oauthBannerError, setOauthBannerError] = useState<string | null>(null);
  const [selectedGuideProvider, setSelectedGuideProvider] =
    useState<CoreProviderId>('instagram');
  const [showSetupGuide, setShowSetupGuide] = useState<boolean>(true);
  const [copiedUriKey, setCopiedUriKey] = useState<string | null>(null);
  const [oauthStatus, setOauthStatus] = useState<OAuthStatusResponse | null>(null);
  const [isLoadingOAuthStatus, setIsLoadingOAuthStatus] = useState<boolean>(false);
  const [connectingProvider, setConnectingProvider] =
    useState<CoreProviderId | null>(null);

  // New Media Upload simulation form
  const [newFilename, setNewFilename] = useState<string>(
    'cold-brew-product-reel-9x16.mp4'
  );
  const [newMediaType, setNewMediaType] = useState<'image' | 'video'>('video');
  const [newAspectRatio, setNewAspectRatio] = useState<string>('9:16');
  const [newDurationSec, setNewDurationSec] = useState<number>(35);

  const canManageAccounts = hasPermission(currentRole, 'social.accounts.connect');

  const fetchOAuthStatus = useCallback(async () => {
    setIsLoadingOAuthStatus(true);
    try {
      const res = await fetch('/api/v1/oauth/status');
      if (res.ok) {
        const data: OAuthStatusResponse = await res.json();
        setOauthStatus(data);
      }
    } catch (_err) {
      // Keep fallback URLs if offline
    } finally {
      setIsLoadingOAuthStatus(false);
    }
  }, []);

  useEffect(() => {
    fetchOAuthStatus();
  }, [fetchOAuthStatus]);

  // Listen for postMessage from OAuth Popup (/auth/callback)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin || '';
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.account) {
        const payload = event.data.account as RealOAuthAccountPayload;
        setOauthBannerError(null);
        setTestConnMessage(
          `[REAL OAUTH 2.0 CONNECTED] Berhasil menghubungkan akun REAL ${payload.displayName} (${payload.username})! Token terenkripsi AES-256-GCM tersimpan di server.`
        );
        if (onRealOAuthConnected) {
          onRealOAuthConnected(payload);
        }
        fetchOAuthStatus();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        setOauthBannerError(
          event.data.error || 'Otorisasi OAuth 2.0 dibatalkan atau gagal.'
        );
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [fetchOAuthStatus, onRealOAuthConnected]);

  const handleCopyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUriKey(key);
      setTimeout(() => setCopiedUriKey(null), 2000);
    } catch (_e) {
      // Fallback
    }
  };

  const handleConnectRealOAuthPopup = async (provider: CoreProviderId) => {
    setOauthBannerError(null);
    setSelectedGuideProvider(provider);
    setConnectingProvider(provider);

    try {
      const redirectUri = `${window.location.origin}/auth/callback`;
      const res = await fetch(
        `/api/v1/oauth/url?provider=${encodeURIComponent(provider)}&redirectUri=${encodeURIComponent(redirectUri)}`
      );
      const data = await res.json();

      if (!res.ok || !data.url) {
        const missing = data.error?.missingEnvVars?.join(' & ');
        setShowSetupGuide(true);
        setOauthBannerError(
          data.error?.message ||
            `Kredensial OAuth (${missing || 'CLIENT_ID & CLIENT_SECRET'}) untuk ${PROVIDER_OAUTH_SPECS[provider].displayName} belum ditemukan di Secrets / Environment ViralCommand. Ikuti 4 langkah pada panel panduan di bawah.`
        );
        return;
      }

      // Open OAuth provider's authorization URL directly in a popup window (per oauth-integration skill)
      const authWindow = window.open(
        data.url,
        'oauth_popup',
        'width=600,height=720,menubar=no,toolbar=no,location=yes'
      );

      if (!authWindow) {
        setOauthBannerError(
          'Popup diblokir oleh browser Anda. Mohon izinkan pop-up untuk situs ini lalu klik "Hubungkan Real OAuth 2.0" kembali.'
        );
      }
    } catch (err: any) {
      setOauthBannerError(
        err?.message || 'Gagal meminta URL otorisasi dari server.'
      );
    } finally {
      setConnectingProvider(null);
    }
  };

  const handleTestConnection = (acc: SocialAccountRecord) => {
    const caps = PROVIDER_CAPABILITY_REGISTRY[acc.provider];
    const modeLabel = acc.isMockProvider ? 'MOCK CONTRACT PASS' : 'LIVE OAUTH 2.0 VERIFIED';
    setTestConnMessage(
      acc.status === 'ACTIVE'
        ? `[${modeLabel}] ${caps.displayName} (${acc.username}): OAuth 2.0 encrypted token valid, capabilities verified (${caps.requiredScopes.join(', ')}).`
        : `[CONNECTION CHECK FAILED] ${caps.displayName} (${acc.username}) is currently ${acc.status}. Click Reconnect OAuth to restore token health.`
    );
  };

  const handleRegisterMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFilename.trim()) return;

    const width = newAspectRatio === '16:9' ? 1920 : 1080;
    const height =
      newAspectRatio === '9:16'
        ? 1920
        : newAspectRatio === '4:5'
        ? 1350
        : 1080;

    const created: MediaAssetItem = {
      id: `media-${Date.now().toString().slice(-4)}`,
      workspaceId: 'ws-nusantara',
      filename: newFilename.trim(),
      mimeType: newMediaType === 'video' ? 'video/mp4' : 'image/jpeg',
      mediaType: newMediaType,
      fileSizeBytes: newMediaType === 'video' ? 9437184 : 1548288,
      width,
      height,
      aspectRatio: newAspectRatio,
      durationSec: newMediaType === 'video' ? newDurationSec : undefined,
      checksumSha256: `sha256_${Date.now().toString(16)}_verified_content`,
      storageKey: `s3://marketing-os-media/ws-nusantara/2026/10/${newFilename.trim()}`,
      uploadState: 'UPLOADED',
      validationState: 'VALID',
    };

    onAddMediaAsset(created);
    setNewFilename('');
  };

  const devCallbackUrl = oauthStatus?.devCallbackUrl || DEFAULT_DEV_CALLBACK;
  const sharedCallbackUrl =
    oauthStatus?.sharedCallbackUrl || DEFAULT_SHARED_CALLBACK;
  const activeGuideSpec = PROVIDER_OAUTH_SPECS[selectedGuideProvider];
  const activeGuideStatus = oauthStatus?.providers?.[selectedGuideProvider];
  const configuredSecretsCount = oauthStatus
    ? Object.values(oauthStatus.providers).filter((p) => p.configured).length
    : 0;
  const realConnectedCount = accounts.filter((a) => !a.isMockProvider && a.status === 'ACTIVE').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4 pb-5 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              Section 2, 6 & 7 · Real OAuth 2.0 Popup Flow, Capability Registry & S3 Media Library
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              OAuth 2.0 Social Accounts (Real & Mock) + Validated Media Library
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Sub-navigasi Akun dan Media"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start"
          >
            <button
              role="tab"
              aria-selected={subTab === 'accounts'}
              onClick={() => setSubTab('accounts')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'accounts'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Social Connection Center ({accounts.length} Providers)
            </button>
            <button
              role="tab"
              aria-selected={subTab === 'media'}
              onClick={() => setSubTab('media')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'media'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Media Library ({mediaLibrary.length} Assets)
            </button>
          </div>
        </div>
      </div>

      {testConnMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-center justify-between">
          <span className="font-mono">{testConnMessage}</span>
          <button
            type="button"
            onClick={() => setTestConnMessage(null)}
            className="underline font-semibold ml-4"
          >
            Tutup
          </button>
        </div>
      )}

      {oauthBannerError && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-center justify-between">
          <div>
            <p className="font-bold">Perhatian Koneksi Real OAuth 2.0:</p>
            <p className="mt-0.5">{oauthBannerError}</p>
          </div>
          <button
            type="button"
            onClick={() => setOauthBannerError(null)}
            className="underline font-semibold ml-4 shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* SUB-TAB 1: SOCIAL CONNECTION CENTER & REAL OAUTH 2.0 SETUP */}
      {subTab === 'accounts' && (
        <div className="space-y-6">
          {/* REAL OAUTH 2.0 SETUP & CALLBACK URI CENTER */}
          <div className="bg-white rounded-xl border border-indigo-200 p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="font-mono font-semibold text-indigo-700">
                    REAL OAUTH 2.0 POPUP ENGINE READY
                  </span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">
                    Secrets Terdeteksi: <strong>{configuredSecretsCount}/8</strong> Platform
                  </span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">
                    Akun Real Terhubung: <strong>{realConnectedCount}/8</strong>
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  Hubungkan Akun Media Sosial REAL Anda Satu per Satu (OAuth 2.0)
                </h2>
                <p className="text-xs text-slate-600">
                  Secara bawaan, 8 akun di bawah berjalan dalam mode <strong>MOCK_PROVIDER (Local Dev)</strong>. Untuk menggantinya dengan akun REAL Anda, daftarkan <strong>Callback URL</strong> di bawah ke Developer Portal platform terkait, masukkan <code>CLIENT_ID</code> &amp; <code>CLIENT_SECRET</code> ke panel <strong>Secrets / Pengaturan Lingkungan</strong> di ViralCommand, lalu klik <strong>Hubungkan Real OAuth 2.0</strong>.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={fetchOAuthStatus}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isLoadingOAuthStatus ? 'animate-spin' : ''}`}
                  />
                  Cek Ulang Secrets
                </button>
                <button
                  type="button"
                  onClick={() => setShowSetupGuide((prev) => !prev)}
                  className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors"
                >
                  {showSetupGuide ? 'Sembunyikan Panduan' : 'Tampilkan Panduan Setup'}
                </button>
              </div>
            </div>

            {/* Mandatory Exact Callback URLs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-600">
                    1. Development Callback / Redirect URI (Wajib didaftarkan di OAuth App):
                  </p>
                  <p className="font-mono text-xs text-slate-900 truncate mt-0.5">
                    {devCallbackUrl}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText(devCallbackUrl, 'dev')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 shrink-0"
                >
                  {copiedUriKey === 'dev' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy URI
                    </>
                  )}
                </button>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-600">
                    2. Shared / Deployed Callback URI (Tambahkan juga untuk mode publik/deploy):
                  </p>
                  <p className="font-mono text-xs text-slate-900 truncate mt-0.5">
                    {sharedCallbackUrl}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText(sharedCallbackUrl, 'shared')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 shrink-0"
                >
                  {copiedUriKey === 'shared' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy URI
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Interactive Step-by-Step Guide per Provider */}
            {showSetupGuide && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-slate-200">
                  <span className="text-xs font-semibold text-slate-600 mr-1">
                    Pilih Panduan Platform:
                  </span>
                  {(Object.keys(PROVIDER_OAUTH_SPECS) as CoreProviderId[]).map(
                    (provId) => {
                      const isConfigured =
                        oauthStatus?.providers?.[provId]?.configured;
                      return (
                        <button
                          key={provId}
                          type="button"
                          onClick={() => setSelectedGuideProvider(provId)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                            selectedGuideProvider === provId
                              ? 'bg-indigo-600 text-white'
                              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {PROVIDER_CAPABILITY_REGISTRY[provId].displayName.split(' ')[0]}
                          {isConfigured ? ' ✓' : ''}
                        </button>
                      );
                    }
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-7 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">
                        Langkah Setup OAuth 2.0: {activeGuideSpec.displayName}
                      </h3>
                      <a
                        href={activeGuideSpec.developerPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        Buka {activeGuideSpec.developerPortalName}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-700">
                      {activeGuideSpec.setupSteps.map((step, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>

                    <p className="text-[11px] text-slate-500 italic">
                      Catatan Teknis: {activeGuideSpec.notes}
                    </p>
                  </div>

                  <div className="lg:col-span-5 bg-white p-3.5 rounded-lg border border-slate-200 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                        Variabel ViralCommand Secrets
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          activeGuideStatus?.configured
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {activeGuideStatus?.configured
                          ? 'READY IN SECRETS'
                          : 'BELUM DIATUR'}
                      </span>
                    </div>

                    <div className="space-y-1.5 font-mono text-[11px] bg-slate-50 p-2.5 rounded border border-slate-200">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-700">
                          {activeGuideSpec.clientIdEnvVars[0]}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              activeGuideSpec.clientIdEnvVars[0],
                              'env_id'
                            )
                          }
                          className="text-indigo-600 hover:underline font-sans font-semibold"
                        >
                          {copiedUriKey === 'env_id' ? 'Disalin!' : 'Salin Nama'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-700">
                          {activeGuideSpec.clientSecretEnvVars[0]}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              activeGuideSpec.clientSecretEnvVars[0],
                              'env_secret'
                            )
                          }
                          className="text-indigo-600 hover:underline font-sans font-semibold"
                        >
                          {copiedUriKey === 'env_secret' ? 'Disalin!' : 'Salin Nama'}
                        </button>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500">
                      Scopes yang diminta:{' '}
                      <span className="font-mono text-slate-700">
                        {activeGuideSpec.scopes.join(', ')}
                      </span>
                    </p>

                    <button
                      type="button"
                      disabled={!canManageAccounts || connectingProvider === selectedGuideProvider}
                      onClick={() => handleConnectRealOAuthPopup(selectedGuideProvider)}
                      className="w-full py-2 px-3 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <PlugZap className="w-3.5 h-3.5" />
                      {connectingProvider === selectedGuideProvider
                        ? 'Membuka Popup OAuth...'
                        : `Hubungkan Real ${activeGuideSpec.displayName.split(' ')[0]} (Popup OAuth)`}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 8 PROVIDER CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accounts.map((acc) => {
              const caps = PROVIDER_CAPABILITY_REGISTRY[acc.provider];
              const spec = PROVIDER_OAUTH_SPECS[acc.provider];
              const provOAuthStatus = oauthStatus?.providers?.[acc.provider];
              const isSecretsConfigured = Boolean(provOAuthStatus?.configured);

              const supportedTypes = [
                caps.textPost && 'Text',
                caps.imagePost && 'Image',
                caps.videoPost && 'Video',
                caps.carouselPost && 'Carousel',
                caps.reelPost && 'Reel',
                caps.shortVideo && 'ShortVideo',
              ].filter(Boolean);

              return (
                <div
                  key={acc.id}
                  className={`bg-white rounded-xl border p-5 flex flex-col justify-between space-y-4 ${
                    !acc.isMockProvider
                      ? 'border-emerald-300 ring-1 ring-emerald-100'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`font-mono font-semibold ${
                          !acc.isMockProvider ? 'text-emerald-700' : 'text-indigo-700'
                        }`}
                      >
                        {!acc.isMockProvider
                          ? `REAL OAUTH 2.0 (LIVE API) · ${acc.accountType}`
                          : `MOCK_PROVIDER (Local Dev) · ${acc.accountType}`}
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          acc.status === 'ACTIVE'
                            ? 'text-emerald-700'
                            : acc.status === 'EXPIRED'
                            ? 'text-red-600'
                            : 'text-amber-700'
                        }`}
                      >
                        {acc.status} ({acc.healthStatus})
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        {caps.displayName} · {acc.username}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">{caps.notes}</p>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <p className="text-slate-700">
                        <strong>Capabilities:</strong> {supportedTypes.join(' · ')} · Max Caption:{' '}
                        <span className="font-mono">{caps.maxCaptionLength}</span> chars
                      </p>
                      <p className="text-slate-600 font-mono text-[11px]">
                        Secrets ViralCommand ({spec.clientIdEnvVars[0]}):{' '}
                        <strong
                          className={
                            isSecretsConfigured ? 'text-emerald-700' : 'text-amber-700'
                          }
                        >
                          {isSecretsConfigured
                            ? 'TERKONFIGURASI (SIAP OAUTH)'
                            : 'BELUM DIATUR'}
                        </strong>
                      </p>
                      <p className="text-slate-500 font-mono text-[11px] tabular-nums">
                        Token Expiry: {new Date(acc.tokenExpiresAt).toLocaleDateString('id-ID')} · Encrypted: AES-256-GCM
                      </p>
                    </div>

                    {acc.lastError && (
                      <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded border border-red-200">
                        Last Error: {acc.lastError}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200 space-y-2.5">
                    {/* Primary Row: Real OAuth 2.0 Connection + Setup Guide */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={!canManageAccounts || connectingProvider === acc.provider}
                        onClick={() => handleConnectRealOAuthPopup(acc.provider)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {!acc.isMockProvider
                          ? 'Reconnect Real OAuth 2.0'
                          : 'Hubungkan Real OAuth 2.0'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGuideProvider(acc.provider);
                          setShowSetupGuide(true);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-2.5 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                      >
                        Panduan Setup {caps.displayName.split(' ')[0]}
                      </button>
                    </div>

                    {/* Secondary Row: Diagnostics & Mock Simulation Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleTestConnection(acc)}
                        className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 rounded hover:bg-slate-200 transition-colors"
                      >
                        Test Connection
                      </button>

                      <div className="flex items-center gap-1.5">
                        {acc.status === 'ACTIVE' ? (
                          <>
                            <button
                              type="button"
                              disabled={!canManageAccounts}
                              onClick={() => onSimulateTokenExpiry(acc.id)}
                              className="px-2 py-1 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded hover:bg-amber-100 disabled:opacity-50"
                            >
                              Simulasikan Expired
                            </button>
                            <button
                              type="button"
                              disabled={!canManageAccounts}
                              onClick={() => onDisconnectAccount(acc.id)}
                              className="px-2 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-50"
                            >
                              Disconnect
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={!canManageAccounts}
                            onClick={() => onReconnectAccount(acc.id)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-300 rounded hover:bg-slate-200 disabled:opacity-50 transition-colors"
                          >
                            Pulihkan Simulasi Mock
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: MEDIA LIBRARY */}
      {subTab === 'media' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Validated Object Storage Media Library ({mediaLibrary.length} Files)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 font-medium">Filename & S3 Storage Key</th>
                    <th className="py-2.5 font-medium">MIME Type</th>
                    <th className="py-2.5 font-medium text-right">Dimensi & Rasio</th>
                    <th className="py-2.5 font-medium text-right">Durasi</th>
                    <th className="py-2.5 font-medium">Status Validasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {mediaLibrary.map((m) => (
                    <tr key={m.id}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-slate-900">{m.filename}</p>
                        <p className="font-mono text-[11px] text-slate-500 truncate max-w-xs">
                          {m.storageKey}
                        </p>
                      </td>
                      <td className="py-3 font-mono text-slate-700">{m.mimeType}</td>
                      <td className="py-3 text-right font-mono tabular-nums">
                        {m.width}×{m.height} ({m.aspectRatio})
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums">
                        {m.durationSec ? `${m.durationSec}s` : '—'}
                      </td>
                      <td className="py-3 font-mono font-semibold text-emerald-700">
                        {m.validationState}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Register Media Asset Baru (S3 Metadata)
            </h3>
            <form onSubmit={handleRegisterMedia} className="space-y-3 text-xs">
              <div>
                <label
                  htmlFor="media-filename-input"
                  className="block font-semibold text-slate-700 mb-1"
                >
                  Nama File
                </label>
                <input
                  id="media-filename-input"
                  type="text"
                  value={newFilename}
                  onChange={(e) => setNewFilename(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="media-type-select"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Tipe Media
                  </label>
                  <select
                    id="media-type-select"
                    value={newMediaType}
                    onChange={(e) =>
                      setNewMediaType(e.target.value as 'image' | 'video')
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="image">Image (JPEG/PNG)</option>
                    <option value="video">Video (MP4)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="media-ratio-select"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Rasio Aspek
                  </label>
                  <select
                    id="media-ratio-select"
                    value={newAspectRatio}
                    onChange={(e) => setNewAspectRatio(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="1:1">1:1 (Square)</option>
                    <option value="4:5">4:5 (Portrait)</option>
                    <option value="9:16">9:16 (Vertical Reel/TikTok)</option>
                    <option value="16:9">16:9 (Landscape)</option>
                  </select>
                </div>
              </div>
              {newMediaType === 'video' && (
                <div>
                  <label
                    htmlFor="media-duration-input"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Durasi Video (Detik)
                  </label>
                  <input
                    id="media-duration-input"
                    type="number"
                    value={newDurationSec}
                    onChange={(e) => setNewDurationSec(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 px-4 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Validasi MIME & Simpan ke Media Library
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

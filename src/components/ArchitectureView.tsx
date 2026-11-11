import React, { useState } from 'react';
import {
  Layers,
  Database,
  Cpu,
  Code2,
  ShieldCheck,
  Webhook,
  Copy,
  Check,
  Link2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import {
  PlatformConnection,
  POSTGRESQL_RELATIONAL_SCHEMA_SQL,
  BULK_SCHEDULER_BACKEND_CODE,
} from '../data/mockData';

interface ArchitectureViewProps {
  platforms: PlatformConnection[];
  setPlatforms: React.Dispatch<React.SetStateAction<PlatformConnection[]>>;
  activeWorkspaceName: string;
  setActiveWorkspaceName: (name: string) => void;
}

const WORKSPACES = [
  {
    name: 'Nusantara Roasters ID',
    clientType: 'Enterprise F&B & E-Commerce',
    connectedCount: 13,
    membersCount: 8,
    webhookUrl: 'https://crm.nusantararoasters.id/api/v1/webhooks/social',
  },
  {
    name: 'Mandala Boutique Hotels Bali',
    clientType: 'Hospitality & Luxury Resort',
    connectedCount: 10,
    membersCount: 5,
    webhookUrl: 'https://pms.mandalahotels.com/webhooks/viralcommand',
  },
  {
    name: 'Velox Electric Mobility',
    clientType: 'Automotive & Retail Dealer Network',
    connectedCount: 14,
    membersCount: 12,
    webhookUrl: 'https://salesforce-bridge.velox.id/hooks/publish-events',
  },
];

const RBAC_ROLES = [
  {
    role: 'Agency Owner / Super Admin',
    oauthAccess: 'Penuh (Tambah/Cabut Token KMS)',
    publishAccess: 'Langsung Publikasi & Bulk CSV',
    inboxAccess: 'Semua Kanal + Konfigurasi SLA',
    reportAccess: 'White-Label & Billing',
  },
  {
    role: 'Brand Manager',
    oauthAccess: 'Refresh Token & Monitoring',
    publishAccess: 'Approve Jadwal & Antrean Evergreen',
    inboxAccess: 'Eskalasi Tiket & Edit Kontak CRM',
    reportAccess: 'Ekspor PDF White-Label',
  },
  {
    role: 'Content Creator',
    oauthAccess: 'Tidak Ada (Read-Only Handle)',
    publishAccess: 'Buat Draf & Gunakan AI Creative Studio',
    inboxAccess: 'Balas Komentar & Catatan Internal',
    reportAccess: 'Lihat Metrik Kanal',
  },
  {
    role: 'Client Approver (Eksternal)',
    oauthAccess: 'Otorisasi Akun Klien (<60 dtk)',
    publishAccess: 'Setujui / Revisi Kalender Konten',
    inboxAccess: 'Lihat Riwayat Eskalasi',
    reportAccess: 'Unduh Laporan Bulanan',
  },
];

const TECH_STACK_RECOMMENDATIONS = [
  {
    layer: 'Frontend & Visual Editor',
    stack: 'React 19 + TypeScript + Next.js App Router / Vite + Tailwind CSS v4 + TanStack Query',
    rationale:
      'Menjamin interaktivitas tinggi untuk kalender Drag-and-Drop, pembaruan real-time WebSocket pada Unified Inbox (Collision Detection), dan kanvas desain HTML5/WebGL di AI Creative Studio.',
  },
  {
    layer: 'Backend & API Aggregation',
    stack: 'Node.js 22 (TypeScript) + Express / Fastify + BullMQ (Redis 7 Streams & Pub/Sub)',
    rationale:
      'Arsitektur event-driven non-blocking untuk menangani ribuan webhook masuk dari 16 platform secara paralel, rate-limit throttling per kuota platform, serta eksekusi penjadwalan massal (Bulk CSV) tepat waktu.',
  },
  {
    layer: 'Database & Vector Store',
    stack: 'PostgreSQL 16 (Primary Relational) + pgvector + Redis 7 (Cache & Presence Lock)',
    rationale:
      'PostgreSQL menjamin integritas transaksi ACID untuk multi-tenant Workspace, RBAC, dan Contact CRM. Ekstensi pgvector menyimpan embedding Brand Voice untuk generasi caption & Smart Replies kontekstual.',
  },
  {
    layer: 'Model AI / LLM & Multimodal',
    stack: 'Google Gemini API (@google/genai SDK) · gemini-3.8-flash & gemini-4-argon',
    rationale:
      'gemini-3.8-flash memberikan latensi sub-detik untuk triase sentimen pesan masuk, AI Smart Replies, dan pembuatan caption 50+ bahasa; gemini-4-argon untuk penalaran analitik kompetitor & perhitungan Best-Time Scheduling.',
  },
  {
    layer: 'Keamanan OAuth 2.0 & Webhook',
    stack: 'OAuth 2.0 PKCE + AES-256-GCM Token Vault (Cloud KMS) + Outbound HMAC-SHA256',
    rationale:
      'Token akses dan refresh token dari 16 platform dienkripsi di level kolom (envelope encryption) dengan worker rotasi token proaktif sebelum kedaluwarsa.',
  },
];

export function ArchitectureView({
  platforms,
  setPlatforms,
  activeWorkspaceName,
  setActiveWorkspaceName,
}: ArchitectureViewProps) {
  const [activeDeliverableTab, setActiveDeliverableTab] = useState<
    'oauth_infra' | 'tech_stack' | 'db_schema' | 'inbox_arch' | 'bulk_code'
  >('oauth_infra');

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [oauthFeedback, setOauthFeedback] = useState<string | null>(null);
  const [webhookTestResult, setWebhookTestResult] = useState<any | null>(null);
  const [isTestingWebhook, setIsTestingWebhook] = useState<boolean>(false);

  const handleToggleOauthConnection = (platformName: string) => {
    setPlatforms((prev) =>
      prev.map((p) => {
        if (p.platform !== platformName) return p;
        const nextConnected = !p.connected;
        setOauthFeedback(
          nextConnected
            ? `OAuth 2.0 PKCE Handshake selesai dalam ${p.oauthLatencySec} detik (<60 dtk): Akun ${p.platform} (${p.handle}) kini terhubung & terenkripsi AES-256-GCM.`
            : `Koneksi OAuth 2.0 untuk ${p.platform} telah dicabut dari Workspace ${activeWorkspaceName}.`
        );
        return {
          ...p,
          connected: nextConnected,
          tokenExpiresInDays: nextConnected ? 60 : 0,
        };
      })
    );
  };

  const handleTriggerWebhookTest = async (
    eventType: 'post.published' | 'post.failed'
  ) => {
    setIsTestingWebhook(true);
    try {
      const response = await fetch('/api/webhooks/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType,
          workspaceName: activeWorkspaceName,
          targetUrl: 'https://crm.nusantararoasters.id/api/v1/webhooks/social',
        }),
      });
      const data = await response.json();
      setWebhookTestResult(data);
    } catch (_err) {
      // Fallback
    } finally {
      setIsTestingWebhook(false);
    }
  };

  const handleCopyBlock = (key: string, content: string) => {
    navigator.clipboard?.writeText(content);
    setCopiedCode(key);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header & Deliverables Sub-Navigation */}
      <div className="space-y-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            Pilar 1 & Cetak Biru Arsitektur Sistem · Setara ViralDashboard Enterprise
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Infrastruktur Multi-Platform (16 Kanal) & 4 Deliverables Arsitektur SaaS
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Navigasi Deliverables Arsitektur"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
        >
          <button
            role="tab"
            aria-selected={activeDeliverableTab === 'oauth_infra'}
            onClick={() => setActiveDeliverableTab('oauth_infra')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeDeliverableTab === 'oauth_infra'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            OAuth 16 Platform & Workspace
          </button>
          <button
            role="tab"
            aria-selected={activeDeliverableTab === 'tech_stack'}
            onClick={() => setActiveDeliverableTab('tech_stack')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeDeliverableTab === 'tech_stack'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Rekomendasi Tech Stack
          </button>
          <button
            role="tab"
            aria-selected={activeDeliverableTab === 'db_schema'}
            onClick={() => setActiveDeliverableTab('db_schema')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeDeliverableTab === 'db_schema'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Skema Database (PostgreSQL)
          </button>
          <button
            role="tab"
            aria-selected={activeDeliverableTab === 'inbox_arch'}
            onClick={() => setActiveDeliverableTab('inbox_arch')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeDeliverableTab === 'inbox_arch'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            3. Arsitektur Unified Inbox
          </button>
          <button
            role="tab"
            aria-selected={activeDeliverableTab === 'bulk_code'}
            onClick={() => setActiveDeliverableTab('bulk_code')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeDeliverableTab === 'bulk_code'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            4. Kode Backend Bulk Scheduling
          </button>
        </div>
      </div>

      {/* SUB-TAB 0: PILAR 1 - OAUTH 2.0 16 PLATFORMS (<60s), WORKSPACE RBAC & OUTBOUND WEBHOOKS */}
      {activeDeliverableTab === 'oauth_infra' && (
        <div className="space-y-6">
          {oauthFeedback && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
              <span>{oauthFeedback}</span>
              <button
                type="button"
                onClick={() => setOauthFeedback(null)}
                className="font-semibold underline ml-4"
              >
                Tutup
              </button>
            </div>
          )}

          {/* 16-Platform OAuth 2.0 Quick-Connect Matrix */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Modul Autentikasi OAuth 2.0 Instan (&lt;60 Detik) — 16 Platform Terintegrasi
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  12 Platform Sosial (Facebook, Instagram, X/Twitter, LinkedIn, TikTok, YouTube, Pinterest, Threads, Bluesky, Reddit, Mastodon, Vimeo) + 4 Portal Blog/Commerce (Google Business, Telegram, WordPress, WooCommerce).
                </p>
              </div>
              <span className="text-xs font-semibold text-indigo-700 tabular-nums whitespace-nowrap">
                {platforms.filter((p) => p.connected).length} / 16 Platform Aktif
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {platforms.map((item) => (
                <div
                  key={item.platform}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{item.category}</span>
                      <span className="tabular-nums">OAuth ~{item.oauthLatencySec}d</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                      {item.platform}
                    </h3>
                    <p className="text-xs text-slate-600 truncate mt-0.5">
                      {item.handle}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                      Audiens: {item.followers}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold ${
                        item.connected ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {item.connected
                        ? `Aktif (${item.tokenExpiresInDays}h)`
                        : 'Belum Terhubung'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleOauthConnection(item.platform)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                        item.connected
                          ? 'text-slate-700 bg-white border border-slate-300 hover:bg-slate-100'
                          : 'text-white bg-indigo-600 hover:bg-indigo-700'
                      }`}
                    >
                      {item.connected ? 'Putuskan' : 'Hubungkan OAuth'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Multi-Workspace Switcher & RBAC + Outbound Webhook Tester */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div className="pb-3 border-b border-slate-200">
                <h2 className="text-base font-bold text-slate-900">
                  Isolasi Multi-Workspace Klien & Matriks Izin RBAC Tim
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilih ruang kerja merek klien untuk mengisolasi token OAuth, kalender konten, dan kontak CRM.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {WORKSPACES.map((ws) => {
                  const isCurrent = activeWorkspaceName === ws.name;
                  return (
                    <button
                      key={ws.name}
                      type="button"
                      onClick={() => setActiveWorkspaceName(ws.name)}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        isCurrent
                          ? 'border-indigo-600 bg-indigo-50/40'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">
                        {ws.name}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {ws.clientType}
                      </p>
                      <p className="text-[11px] font-semibold text-indigo-700 mt-1.5 tabular-nums">
                        {ws.connectedCount} Akun · {ws.membersCount} Anggota
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2 font-medium">Peran (RBAC Role)</th>
                      <th className="py-2 font-medium">Hak OAuth Vault</th>
                      <th className="py-2 font-medium">Hak Publikasi</th>
                      <th className="py-2 font-medium">Hak Unified Inbox</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {RBAC_ROLES.map((r) => (
                      <tr key={r.role}>
                        <td className="py-2.5 font-semibold text-slate-900">{r.role}</td>
                        <td className="py-2.5 text-slate-600">{r.oauthAccess}</td>
                        <td className="py-2.5 text-slate-600">{r.publishAccess}</td>
                        <td className="py-2.5 text-slate-600">{r.inboxAccess}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Outbound CRM Webhook Simulator */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="pb-3 border-b border-slate-200">
                  <h2 className="text-base font-bold text-slate-900">
                    REST API & Outbound CRM Webhooks
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mengalirkan status keberhasilan (<code className="font-mono">post.published</code>) atau kegagalan (<code className="font-mono">post.failed</code>) secara real-time ke CRM eksternal dengan tanda tangan HMAC-SHA256.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isTestingWebhook}
                    onClick={() => handleTriggerWebhookTest('post.published')}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Uji Webhook: post.published
                  </button>
                  <button
                    type="button"
                    disabled={isTestingWebhook}
                    onClick={() => handleTriggerWebhookTest('post.failed')}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    Uji Webhook: post.failed
                  </button>
                </div>

                {webhookTestResult && (
                  <div className="p-3.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] space-y-1.5 overflow-x-auto">
                    <div className="text-emerald-400 font-semibold">
                      HTTP {webhookTestResult.httpStatus} OK · Latensi {webhookTestResult.latencyMs}ms
                    </div>
                    <div className="text-slate-400 truncate">
                      X-ViralCommand-Signature-256: {webhookTestResult.headers?.['X-ViralCommand-Signature-256']}
                    </div>
                    <pre className="text-[11px] text-slate-200 leading-relaxed">
                      {JSON.stringify(webhookTestResult.payload, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 text-xs text-slate-500">
                Retry Policy: 5x Exponential Backoff (5d, 30d, 2m, 10m, 1j) + Dead-Letter Queue (DLQ).
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELIVERABLE 1: REKOMENDASI TECH STACK */}
      {activeDeliverableTab === 'tech_stack' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="pb-4 border-b border-slate-200">
            <p className="text-xs font-semibold text-indigo-700">
              Deliverable 1 · Arsitektur Teknologi Enterprise Setara ViralDashboard
            </p>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              Rekomendasi Tech Stack Lengkap (Frontend, Backend, Database, Queue & Model AI/LLM)
            </h2>
          </div>

          <div className="divide-y divide-slate-200">
            {TECH_STACK_RECOMMENDATIONS.map((item, idx) => (
              <div
                key={item.layer}
                className="py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-3">
                  <p className="text-xs font-semibold text-slate-500 tabular-nums">
                    0{idx + 1}. Lapisan Infrastruktur
                  </p>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                    {item.layer}
                  </h3>
                </div>
                <div className="lg:col-span-4">
                  <p className="text-xs font-mono font-semibold text-indigo-700 bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-200/70">
                    {item.stack}
                  </p>
                </div>
                <div className="lg:col-span-5 text-xs text-slate-600 leading-relaxed">
                  {item.rationale}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DELIVERABLE 2: SKEMA DATABASE RELASIONAL (POSTGRESQL) */}
      {activeDeliverableTab === 'db_schema' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-indigo-700">
                Deliverable 2 · Skema Database Relasional PostgreSQL 16 + pgvector
              </p>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                DDL Lengkap: Users, Workspaces, ConnectedAccounts, EvergreenQueues, Posts, ContactsCRM, InboxMessages & Analytics
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopyBlock('schema', POSTGRESQL_RELATIONAL_SCHEMA_SQL)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors self-start"
            >
              {copiedCode === 'schema' ? (
                <>
                  <Check className="w-3.5 h-3.5" /> SQL Tersalin
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Salin Skema SQL
                </>
              )}
            </button>
          </div>

          <pre className="p-5 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed max-h-[560px]">
            {POSTGRESQL_RELATIONAL_SCHEMA_SQL}
          </pre>
        </div>
      )}

      {/* DELIVERABLE 3: ARSITEKTUR BACKEND AGREGASI UNIFIED INBOX */}
      {activeDeliverableTab === 'inbox_arch' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
          <div className="pb-4 border-b border-slate-200">
            <p className="text-xs font-semibold text-indigo-700">
              Deliverable 3 · Arsitektur Backend Agregasi API Terpusat (Unified Inbox & CRM)
            </p>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              Diagram Alur & Spesifikasi Teknis: Hybrid Webhook + Polling Ingestion, Normalisasi Skema & Deteksi Kolisi
            </h2>
          </div>

          {/* Visual Architecture Flow Diagram */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs font-mono font-bold text-indigo-700">
                TAHAP 1 · INGESTION LAYER
              </p>
              <h3 className="text-sm font-bold text-slate-900">
                Hybrid Webhook & Adaptive Poller
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Push Webhooks</strong> (Meta Graph, X Account Activity, TikTok, WooCommerce, Telegram) masuk ke API Gateway <code className="font-mono">/webhooks/:platform</code>. Untuk kanal tanpa push penuh (Google Business Reviews, LinkedIn Mentions, Reddit), <strong>Adaptive BullMQ Poller</strong> menarik delta setiap 30–120 detik.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs font-mono font-bold text-indigo-700">
                TAHAP 2 · NORMALIZATION BUS
              </p>
              <h3 className="text-sm font-bold text-slate-900">
                Canonical Message Transformer
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Payload mentah dari 16 platform dinormalisasi ke skema kanonik tunggal (<code className="font-mono">NormalizedInboundEvent</code>) dan dilakukan deduplikasi idempoten via Redis key <code className="font-mono">dedup:platform:external_id</code>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs font-mono font-bold text-indigo-700">
                TAHAP 3 · IDENTITY & CRM LINKER
              </p>
              <h3 className="text-sm font-bold text-slate-900">
                Unified Contact CRM Resolution
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mencocokkan handle pengirim atau email dengan tabel <code className="font-mono">contacts_crm.platform_identities</code> (JSONB GIN Index) dan memperkaya tiket dengan Lifetime Value (LTV) dari WooCommerce.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs font-mono font-bold text-indigo-700">
                TAHAP 4 · AI TRIAGE ENGINE
              </p>
              <h3 className="text-sm font-bold text-slate-900">
                Gemini 3.8 Flash Sentiment & Routing
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Worker memanggil <code className="font-mono">gemini-3.8-flash</code> secara asinkron untuk menetapkan sentimen, menghitung <code className="font-mono">priority_score (1-100)</code>, dan membuat 3 draf <strong>AI Smart Replies</strong> sesuai Brand Voice workspace.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs font-mono font-bold text-indigo-700">
                TAHAP 5 · REALTIME & COLLISION
              </p>
              <h3 className="text-sm font-bold text-slate-900">
                WebSocket & Presence Lock
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Saat agen membuka tiket atau mengetik, state disimpan di Redis (<code className="font-mono">SETEX inbox:lock:msgId 30 agentId</code>) dan disiarkan via WebSocket untuk mencegah 2 agen membalas pesan yang sama.
              </p>
            </div>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed">
{`[16 Platform APIs: IG, TikTok, X, LinkedIn, WooCommerce, Google Business, dll.]
       │                                      │
 (Push Webhooks)                     (Adaptive Cron Poller)
       ▼                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. API Gateway & Signature Verifier (HMAC-SHA256 / OAuth Token Check)   │
└────────────────────────────────────┬────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 2. Redis Streams / BullMQ Ingestion Queue ("inbox-raw-events")          │
│    • Idempotency Deduplication (SETNX external_message_id)              │
│    • Canonical Schema Adapter -> NormalizedMessagePayload               │
└────────────────────────────────────┬────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 3. Contact CRM Identity Resolver + Gemini 3.8 Flash AI Triage Worker    │
│    • Upsert contacts_crm (Bind IG Handle + LinkedIn + WooCommerce LTV)  │
│    • Analisis Sentimen (urgent/negative/neutral/positive) & Skor 1-100  │
│    • Pre-generate 3 AI Smart Replies sesuai Brand Voice Workspace       │
└────────────────────────────────────┬────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 4. PostgreSQL 16 (inbox_messages) + Redis Pub/Sub WebSocket Broadcast   │
│    • Push real-time ke UI Agen + Collision Detection Presence Heartbeat │
└─────────────────────────────────────────────────────────────────────────┘`}
          </pre>
        </div>
      )}

      {/* DELIVERABLE 4: CONTOH KODE BACKEND MODUL BULK SCHEDULING */}
      {activeDeliverableTab === 'bulk_code' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-indigo-700">
                Deliverable 4 · Contoh Kode Backend Production-Ready (Node.js / TypeScript)
              </p>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Modul Penjadwalan Publikasi Massal (CSV Streaming, Transaksi PostgreSQL, BullMQ & Outbound Webhook)
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopyBlock('bulk_code', BULK_SCHEDULER_BACKEND_CODE)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors self-start"
            >
              {copiedCode === 'bulk_code' ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Kode Tersalin
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Salin Kode Node.js
                </>
              )}
            </button>
          </div>

          <pre className="p-5 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed max-h-[560px]">
            {BULK_SCHEDULER_BACKEND_CODE}
          </pre>
        </div>
      )}
    </div>
  );
}

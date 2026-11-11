import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  FileText,
  Printer,
  Sparkles,
  CheckCircle2,
  Award,
} from 'lucide-react';

interface AnalyseViewProps {
  activeWorkspaceName: string;
}

const CHANNEL_METRICS = [
  {
    platform: 'Instagram',
    followers: '148,200',
    growth30d: '+6.4%',
    impressions: '1,240,800',
    engagementRate: '6.12%',
    clicks: '18,420',
    conversions: '842',
  },
  {
    platform: 'TikTok',
    followers: '312,500',
    growth30d: '+11.8%',
    impressions: '2,890,400',
    engagementRate: '7.45%',
    clicks: '31,190',
    conversions: '1,120',
  },
  {
    platform: 'LinkedIn',
    followers: '39,400',
    growth30d: '+4.9%',
    impressions: '382,100',
    engagementRate: '5.38%',
    clicks: '9,840',
    conversions: '215 (Leads B2B)',
  },
  {
    platform: 'WooCommerce + Google Business',
    followers: '18,400 Aktif',
    growth30d: '+8.2%',
    impressions: '412,900',
    engagementRate: '8.90%',
    clicks: '24,600',
    conversions: '1,640',
  },
  {
    platform: 'X/Twitter + Threads + Bluesky',
    followers: '121,400',
    growth30d: '+5.1%',
    impressions: '694,200',
    engagementRate: '4.82%',
    clicks: '11,280',
    conversions: '390',
  },
];

const COMPETITOR_BENCHMARKS = [
  {
    brand: 'Nusantara Roasters ID (Anda)',
    shareOfVoice: '38.4%',
    avgEngagementRate: '6.48%',
    postsPerWeek: '28',
    sentimentPositive: '91%',
    responseSla: '11 Menit',
    isSelf: true,
  },
  {
    brand: 'Kopi Kenangan Roastery',
    shareOfVoice: '31.2%',
    avgEngagementRate: '4.92%',
    postsPerWeek: '21',
    sentimentPositive: '84%',
    responseSla: '48 Menit',
    isSelf: false,
  },
  {
    brand: 'Anomali Coffee Artisan',
    shareOfVoice: '18.9%',
    avgEngagementRate: '4.15%',
    postsPerWeek: '14',
    sentimentPositive: '86%',
    responseSla: '65 Menit',
    isSelf: false,
  },
  {
    brand: 'Tanamera Coffee Indonesia',
    shareOfVoice: '11.5%',
    avgEngagementRate: '3.88%',
    postsPerWeek: '12',
    sentimentPositive: '82%',
    responseSla: '90 Menit',
    isSelf: false,
  },
];

export function AnalyseView({ activeWorkspaceName }: AnalyseViewProps) {
  const [agencyName, setAgencyName] = useState<string>(
    'Akselerasi Digital Agency Jakarta'
  );
  const [reportPeriod, setReportPeriod] = useState<string>(
    'Kuartal IV · Oktober – November 2026'
  );
  const [executiveNote, setExecutiveNote] = useState<string>(
    'Distribusi konten video pendek di TikTok & Reels yang dipadukan dengan penjadwalan prime-time AI mendorong kenaikan konversi WooCommerce sebesar +34.2% MoM.'
  );
  const [showReportPreview, setShowReportPreview] = useState<boolean>(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            Pilar 5 · Analitik Lintas Platform, Benchmarking Kompetitor & White-Label Report · {activeWorkspaceName}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Intelijen Performa Omnichannel & Pembuat Laporan PDF White-Label
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowReportPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            {showReportPreview
              ? 'Tutup Pratinjau Laporan White-Label'
              : 'Buat Laporan PDF White-Label (1-Klik)'}
          </button>
        </div>
      </div>

      {/* Executive KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Total Impresi Lintas Platform (30H)</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            5,620,400
          </p>
          <p className="text-xs text-emerald-700 tabular-nums mt-1">
            +24.8% dibandingkan periode 30 hari sebelumnya
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Rata-rata Tingkat Interaksi (ER)</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            6.48%
          </p>
          <p className="text-xs text-emerald-700 tabular-nums mt-1">
            +2.10% di atas rata-rata industri F&B/Kopi (4.38%)
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Total Klik & Trafik Toko</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            95,330
          </p>
          <p className="text-xs text-slate-500 tabular-nums mt-1">
            4,207 konversi atribusi langsung WooCommerce
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">Share of Voice vs Kompetitor</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            38.4% (#1)
          </p>
          <p className="text-xs text-emerald-700 tabular-nums mt-1">
            SLA Balasan Kotak Masuk Terpadu: 11 Menit
          </p>
        </div>
      </div>

      {/* 1-Click White-Label PDF Report Builder & Live Preview */}
      {showReportPreview && (
        <div className="bg-white rounded-xl border border-indigo-300 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-indigo-700">
                Modul Report Builder White-Label · Siap Cetak / Unduh PDF
              </p>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Laporan Eksekutif Performa Sosial: {activeWorkspaceName}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Diterbitkan oleh: <strong>{agencyName}</strong> · Periode: {reportPeriod}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors self-start"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak / Simpan sebagai PDF
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 no-print">
            <div>
              <label
                htmlFor="wl-agency-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Agensi (White-Label Header)
              </label>
              <input
                id="wl-agency-input"
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="wl-period-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Periode Laporan Klien
              </label>
              <input
                id="wl-period-input"
                type="text"
                value={reportPeriod}
                onChange={(e) => setReportPeriod(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="wl-note-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Ringkasan Eksekutif Klien
              </label>
              <input
                id="wl-note-input"
                type="text"
                value={executiveNote}
                onChange={(e) => setExecutiveNote(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
            <strong className="text-slate-900">Catatan Strategis Agensi ({agencyName}):</strong>{' '}
            {executiveNote}
          </div>
        </div>
      )}

      {/* Cross-Platform Breakdown & AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">
              Matriks Performa Lintas Platform
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Metrik agregasi otomatis dari Graph API, TikTok v2, LinkedIn Marketing, dan WooCommerce REST.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 font-medium">Kanal / Platform</th>
                  <th className="py-2.5 font-medium text-right">Pengikut</th>
                  <th className="py-2.5 font-medium text-right">Pertumbuhan</th>
                  <th className="py-2.5 font-medium text-right">Impresi</th>
                  <th className="py-2.5 font-medium text-right">ER (%)</th>
                  <th className="py-2.5 font-medium text-right">Konversi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {CHANNEL_METRICS.map((row) => (
                  <tr key={row.platform} className="hover:bg-slate-50">
                    <td className="py-3 font-semibold text-slate-900">{row.platform}</td>
                    <td className="py-3 text-right text-slate-700 tabular-nums">
                      {row.followers}
                    </td>
                    <td className="py-3 text-right text-emerald-700 font-medium tabular-nums">
                      {row.growth30d}
                    </td>
                    <td className="py-3 text-right text-slate-700 tabular-nums">
                      {row.impressions}
                    </td>
                    <td className="py-3 text-right font-semibold text-slate-900 tabular-nums">
                      {row.engagementRate}
                    </td>
                    <td className="py-3 text-right text-indigo-700 font-medium tabular-nums">
                      {row.conversions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Strategic Insights */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Wawasan Strategis AI (Insights)
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-semibold text-slate-900">
                1. Anomali Positif: Karusel Edukasi B2B LinkedIn
              </p>
              <p className="text-slate-600 leading-relaxed">
                Unggahan studi kasus kalibrasi mesin espresso pada Selasa 09:30 WIB menghasilkan rasio klik ke halaman kemitraan 3.4x lebih tinggi dibanding rata-rata bulan lalu.
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-semibold text-slate-900">
                2. Korelasi SLA Kotak Masuk Terpadu & Retensi CRM
              </p>
              <p className="text-slate-600 leading-relaxed">
                Penurunan waktu respons rata-rata dari 42 menit menjadi 11 menit menggunakan AI Smart Replies meningkatkan penyelesaian pesanan B2B sebesar +19%.
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-semibold text-slate-900">
                3. Rekomendasi Alokasi Konten Minggu Depan
              </p>
              <p className="text-slate-600 leading-relaxed">
                Aktifkan kembali 2 antrean Evergreen kategori "Edukasi Seduh" dengan variasi visual baru dari AI Creative Studio untuk menjaga Share of Voice di atas 38%.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Competitor Benchmarking Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">
            Benchmarking Kompetitor Industri (Specialty Coffee & Roastery)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Perbandingan langsung Share of Voice, tingkat interaksi, frekuensi publikasi mingguan, dan kecepatan respons pelanggan.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 font-medium">Merek / Kompetitor</th>
                <th className="py-2.5 font-medium text-right">Share of Voice</th>
                <th className="py-2.5 font-medium text-right">Rata-rata ER</th>
                <th className="py-2.5 font-medium text-right">Frekuensi / Minggu</th>
                <th className="py-2.5 font-medium text-right">Sentimen Positif</th>
                <th className="py-2.5 font-medium text-right">Rata-rata SLA Balasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {COMPETITOR_BENCHMARKS.map((comp) => (
                <tr
                  key={comp.brand}
                  className={
                    comp.isSelf ? 'bg-indigo-50/50 font-semibold' : 'hover:bg-slate-50'
                  }
                >
                  <td className="py-3 text-slate-900">{comp.brand}</td>
                  <td className="py-3 text-right text-slate-900 tabular-nums">
                    {comp.shareOfVoice}
                  </td>
                  <td className="py-3 text-right text-emerald-700 tabular-nums">
                    {comp.avgEngagementRate}
                  </td>
                  <td className="py-3 text-right text-slate-700 tabular-nums">
                    {comp.postsPerWeek} post
                  </td>
                  <td className="py-3 text-right text-slate-700 tabular-nums">
                    {comp.sentimentPositive}
                  </td>
                  <td className="py-3 text-right text-slate-900 tabular-nums">
                    {comp.responseSla}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

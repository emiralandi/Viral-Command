/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Trophy,
  Medal,
  Award,
  TrendingUp,
  Share2,
  MousePointerClick,
  MessageSquare,
  Sparkles,
  Search,
  Download,
  ExternalLink,
  ChevronRight,
  Filter,
  BarChart3,
  Layers,
  ArrowUpRight,
  CheckCircle2,
  UserCheck,
  FolderKanban,
  Tag,
  RefreshCw,
  Clock,
  Settings,
  ShieldCheck,
  Check,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import {
  ShortLink,
  UserShareRanking,
  computeUserShareRankings,
  getAllLinkCategories,
} from '../../domain/linkShortener';

interface ViralLinksUserRankingDashboardProps {
  links: ShortLink[];
  onSelectUserFilter?: (userEmail: string) => void;
  onOpenAnalyticsModal?: (link: ShortLink) => void;
  initialCategory?: string;
  isSuperAdmin?: boolean;
  onRefreshData?: () => Promise<void> | void;
}

type SortMetric = 'clicks' | 'shares' | 'comments' | 'virality';

export const ViralLinksUserRankingDashboard: React.FC<ViralLinksUserRankingDashboardProps> = ({
  links,
  onSelectUserFilter,
  onOpenAnalyticsModal,
  initialCategory,
  isSuperAdmin = true,
  onRefreshData,
}) => {
  const [sortMetric, setSortMetric] = useState<SortMetric>('clicks');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'ALL');
  const [selectedUserDetail, setSelectedUserDetail] = useState<string | null>(null);

  // Auto-refresh configuration (Persisted in localStorage)
  const [autoRefreshIntervalMinutes, setAutoRefreshIntervalMinutes] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('viralcommand_ranking_autorefresh_mins');
        if (saved !== null) {
          const parsed = parseFloat(saved);
          if (!isNaN(parsed) && parsed >= 0) return parsed;
        }
      } catch (_e) {}
    }
    return 2; // Default 2 minutes
  });

  const [isAutoRefreshModalOpen, setIsAutoRefreshModalOpen] = useState(false);
  const [customMinutesInput, setCustomMinutesInput] = useState<string>('3');
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState<number>(() =>
    autoRefreshIntervalMinutes > 0 ? Math.round(autoRefreshIntervalMinutes * 60) : 0
  );
  const [isRefreshingNow, setIsRefreshingNow] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // Trigger manual or scheduled data refresh
  const handleTriggerRefresh = async () => {
    setIsRefreshingNow(true);
    try {
      if (onRefreshData) {
        await onRefreshData();
      }
      setLastRefreshedAt(new Date());
    } finally {
      setTimeout(() => {
        setIsRefreshingNow(false);
      }, 700);
    }
  };

  // 1-second tick for countdown
  useEffect(() => {
    if (autoRefreshIntervalMinutes <= 0) {
      setSecondsUntilRefresh(0);
      return;
    }

    const timer = setInterval(() => {
      setSecondsUntilRefresh((prev) => {
        if (prev <= 1) {
          handleTriggerRefresh();
          return Math.round(autoRefreshIntervalMinutes * 60);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [autoRefreshIntervalMinutes, onRefreshData]);

  // Reset seconds countdown when setting changes
  const handleSaveInterval = (newMins: number) => {
    setAutoRefreshIntervalMinutes(newMins);
    try {
      localStorage.setItem('viralcommand_ranking_autorefresh_mins', String(newMins));
    } catch (_e) {}
    if (newMins > 0) {
      setSecondsUntilRefresh(Math.round(newMins * 60));
      setSaveNotice(`Auto refresh berhasil disetel setiap ${newMins} menit.`);
    } else {
      setSecondsUntilRefresh(0);
      setSaveNotice('Auto refresh dinonaktifkan (mode manual).');
    }
    setTimeout(() => setSaveNotice(null), 3000);
  };

  // Available categories extracted from current links + presets
  const availableCategories = useMemo(() => {
    return getAllLinkCategories(links);
  }, [links]);

  // Precompute link counts and total clicks per category
  const categoryStatsMap = useMemo(() => {
    const map: Record<string, { count: number; clicks: number }> = {};
    for (const cat of availableCategories) {
      map[cat] = { count: 0, clicks: 0 };
    }
    for (const l of links) {
      const cat = (l.category || '').trim() || 'Umum';
      if (!map[cat]) {
        map[cat] = { count: 0, clicks: 0 };
      }
      map[cat].count += 1;
      map[cat].clicks += (l.metrics?.totalClicks || 0);
    }
    return map;
  }, [availableCategories, links]);

  // Compute live user rankings based on active category filter
  const allRankings = useMemo(() => {
    return computeUserShareRankings(links, undefined, selectedCategory);
  }, [links, selectedCategory]);

  // Sort rankings based on selected metric
  const sortedRankings = useMemo(() => {
    const list = [...allRankings];
    switch (sortMetric) {
      case 'clicks':
        return list.sort((a, b) => b.totalClicks - a.totalClicks);
      case 'shares':
        return list.sort((a, b) => b.totalShares - a.totalShares);
      case 'comments':
        return list.sort((a, b) => b.totalComments - a.totalComments);
      case 'virality':
        return list.sort((a, b) => b.viralityScore - a.viralityScore);
      default:
        return list;
    }
  }, [allRankings, sortMetric]);

  // Filter by search query
  const filteredRankings = useMemo(() => {
    if (!searchQuery.trim()) return sortedRankings;
    const q = searchQuery.toLowerCase();
    return sortedRankings.filter(
      (u) =>
        u.userName.toLowerCase().includes(q) ||
        u.userEmail.toLowerCase().includes(q) ||
        u.topLinkTitle.toLowerCase().includes(q)
    );
  }, [sortedRankings, searchQuery]);

  // Total aggregates for benchmarking based on active category
  const grandTotalClicks = useMemo(() => {
    return allRankings.reduce((sum, u) => sum + u.totalClicks, 0);
  }, [allRankings]);

  const grandTotalShares = useMemo(() => {
    return allRankings.reduce((sum, u) => sum + u.totalShares, 0);
  }, [allRankings]);

  const grandTotalComments = useMemo(() => {
    return allRankings.reduce((sum, u) => sum + u.totalComments, 0);
  }, [allRankings]);

  const topPerformer = sortedRankings[0];

  // Recharts Data Transformation (shorten user name for clean axis)
  const chartData = useMemo(() => {
    return sortedRankings.map((user) => ({
      userName: user.userName.split(' ')[0],
      fullName: user.userName,
      email: user.userEmail,
      totalClicks: user.totalClicks,
      totalShares: user.totalShares,
      totalComments: user.totalComments,
      viralityScore: user.viralityScore,
      shareOfClicks: grandTotalClicks > 0 ? Math.round((user.totalClicks / grandTotalClicks) * 100) : 0,
    }));
  }, [sortedRankings, grandTotalClicks]);

  // CSV Export handler
  const handleExportCsv = () => {
    const headers = [
      'Peringkat',
      'Nama User',
      'Email',
      'Role',
      'Kategori Terpilih',
      'Total Link Dibuat',
      'Total Klik',
      'Total Shares',
      'Total Komentar',
      'Rasio Viralitas (Clicks/Share)',
      'Link Terbaik',
      'Status Performa',
    ];

    const rows = sortedRankings.map((u, idx) => [
      idx + 1,
      `"${u.userName}"`,
      `"${u.userEmail}"`,
      `"${u.role}"`,
      `"${selectedCategory === 'ALL' ? 'Semua Kategori' : selectedCategory}"`,
      u.totalLinksCount,
      u.totalClicks,
      u.totalShares,
      u.totalComments,
      u.viralityScore,
      `"${u.topLinkTitle} (${u.topLinkSlug})"`,
      `"${u.statusBadge}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const cleanCategorySlug = selectedCategory === 'ALL' ? 'semua' : selectedCategory.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    link.setAttribute(
      'download',
      `viralcommand_user_share_rankings_${cleanCategorySlug}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Selected user's links (filtered by selectedCategory if active)
  const userSpecificLinks = useMemo(() => {
    if (!selectedUserDetail) return [];
    return links.filter((l) => {
      const userMatch = (l.createdByEmail || 'emiralandi@gmail.com').toLowerCase() === selectedUserDetail.toLowerCase();
      if (!userMatch) return false;
      if (selectedCategory === 'ALL') return true;
      return (l.category || '').toLowerCase() === selectedCategory.toLowerCase();
    });
  }, [links, selectedUserDetail, selectedCategory]);

  const selectedUserObject = useMemo(() => {
    if (!selectedUserDetail) return null;
    return allRankings.find((u) => u.userEmail.toLowerCase() === selectedUserDetail.toLowerCase());
  }, [allRankings, selectedUserDetail]);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Top Ranking Overview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                <Trophy className="w-5 h-5 text-amber-600" />
              </span>
              <h2 className="text-xl font-bold text-slate-900 font-display">
                Dashboard Ranking Performa User Sharing
              </h2>
              <span className="px-2.5 py-0.5 text-xs bg-amber-100 text-amber-800 rounded-full font-mono font-bold">
                Leaderboard Tim
              </span>
            </div>
            <p className="text-xs text-slate-600 max-w-3xl">
              Pantau dan bandingkan efektivitas setiap anggota tim dalam menyebarkan tautan promosi sosial, jumlah klik audiens yang didatangkan, konversi share, dan keterlibatan komentar secara real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Live Auto-Refresh Countdown Status Pill */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
              {autoRefreshIntervalMinutes > 0 ? (
                <>
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">Auto-Refresh:</span>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">
                    {Math.floor(secondsUntilRefresh / 60)}m {secondsUntilRefresh % 60}s
                  </span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-slate-300"></span>
                  <span className="text-[11px] font-medium text-slate-500">Auto-Refresh: Nonaktif</span>
                </>
              )}
            </div>

            {/* Quick Refresh Button */}
            <button
              type="button"
              onClick={handleTriggerRefresh}
              disabled={isRefreshingNow}
              className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-2xs hover:border-indigo-300"
              title="Ambil data klik & performa terbaru sekarang"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${isRefreshingNow ? 'animate-spin' : ''}`} />
              <span>{isRefreshingNow ? 'Memperbarui...' : 'Refresh'}</span>
            </button>

            {/* Super Admin Auto-Refresh Config Button */}
            <button
              type="button"
              onClick={() => setIsAutoRefreshModalOpen(true)}
              className="px-3 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs"
              title="Konfigurasi waktu auto refresh per x menit (Super Admin)"
            >
              <Clock className="w-3.5 h-3.5 text-amber-700" />
              <span>Auto Refresh: {autoRefreshIntervalMinutes > 0 ? `${autoRefreshIntervalMinutes} Mnt` : 'Off'}</span>
              <span className="px-1.5 py-0.2 bg-amber-200 text-amber-900 text-[10px] rounded font-mono font-bold">
                Admin
              </span>
            </button>

            {/* Export CSV Button */}
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </button>
          </div>
        </div>

        {/* Category Filter Navigation Bar */}
        <div className="pt-4 pb-2 border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-1.5">
              <FolderKanban className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-bold text-slate-800">
                Filter Leaderboard Berdasarkan Kategori Link:
              </span>
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                (Pilih kategori lomba/event/kampanye untuk melihat ranking terpisah)
              </span>
            </div>
            {selectedCategory !== 'ALL' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                <span>&larr; Tampilkan Semua Kategori (Global)</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                selectedCategory === 'ALL'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <span>Semua Kategori</span>
              <span className={`px-1.5 py-0.2 rounded text-[10px] ${
                selectedCategory === 'ALL' ? 'bg-amber-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {links.length} Link
              </span>
            </button>

            {availableCategories.map((cat) => {
              const stat = categoryStatsMap[cat] || { count: 0, clicks: 0 };
              const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 border ${
                    isSelected
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs ring-2 ring-amber-300'
                      : 'bg-amber-50/60 hover:bg-amber-100 text-amber-900 border-amber-200/80'
                  }`}
                >
                  <FolderKanban className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-amber-600'}`} />
                  <span>{cat}</span>
                  <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                    isSelected ? 'bg-amber-700 text-white' : 'bg-amber-200/80 text-amber-900 font-bold'
                  }`}>
                    {stat.count} link · {stat.clicks} klik
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Category Scope Notice Banner */}
          {selectedCategory !== 'ALL' && (
            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-amber-500 text-white rounded-lg shrink-0">
                  <Trophy className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-amber-950 flex items-center gap-1.5">
                    <span>Leaderboard Khusus Kategori:</span>
                    <span className="px-2 py-0.5 bg-amber-200 text-amber-900 rounded font-extrabold font-mono">
                      &ldquo;{selectedCategory}&rdquo;
                    </span>
                  </p>
                  <p className="text-[11px] text-amber-800">
                    Semua ranking, skor klik, total share, grafik bar, dan metrik di bawah dihitung <strong>hanya dari tautan dengan kategori ini</strong>.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-bold text-amber-900 bg-amber-200/70 px-2.5 py-1 rounded-lg">
                  {categoryStatsMap[selectedCategory]?.count || 0} Link Terkait · {categoryStatsMap[selectedCategory]?.clicks || 0} Total Klik
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 4 Summary Ranking KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
          {/* Top Performer Card */}
          <div className="p-4 bg-gradient-to-br from-amber-50/80 to-amber-100/40 rounded-xl border border-amber-200/80">
            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block mb-1 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              Top Sharer Teratas (#1)
            </span>
            {topPerformer && topPerformer.totalClicks > 0 ? (
              <div className="flex items-center gap-2.5 mt-1">
                {topPerformer?.avatarUrl ? (
                  <img
                    src={topPerformer.avatarUrl}
                    alt={topPerformer.userName}
                    className="w-8 h-8 rounded-full object-cover border border-amber-300 shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0">
                    {topPerformer?.userName.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {topPerformer?.userName}
                  </p>
                  <p className="text-[11px] font-mono text-amber-700 font-semibold tabular-nums">
                    {topPerformer?.totalClicks.toLocaleString('id-ID')} Klik · {topPerformer?.totalShares} Shares
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-amber-800 mt-2 italic">
                Belum ada klik tercatat di kategori ini
              </p>
            )}
          </div>

          {/* Total Clicks Across Team */}
          <div className="p-4 bg-indigo-50/60 rounded-xl border border-indigo-200">
            <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider block mb-1 flex items-center gap-1">
              <MousePointerClick className="w-3.5 h-3.5 text-indigo-600" />
              Total Klik Tim Dihasilkan
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-extrabold text-indigo-900 font-display tabular-nums">
                {grandTotalClicks.toLocaleString('id-ID')}
              </span>
              <span className="text-xs font-semibold text-emerald-600 flex items-center">
                <TrendingUp className="w-3 h-3 mr-0.5" /> 100% Tim
              </span>
            </div>
          </div>

          {/* Total Shares Executed */}
          <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block mb-1 flex items-center gap-1">
              <Share2 className="w-3.5 h-3.5 text-emerald-600" />
              Total Distribusi Shares
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-extrabold text-emerald-900 font-display tabular-nums">
                {grandTotalShares.toLocaleString('id-ID')}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                WA, X, TG, LinkedIn
              </span>
            </div>
          </div>

          {/* Average Virality Index */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Rata-Rata Rasio Viralitas
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-extrabold text-slate-900 font-display tabular-nums">
                {grandTotalShares > 0 ? (grandTotalClicks / grandTotalShares).toFixed(1) : '0'}x
              </span>
              <span className="text-xs font-semibold text-indigo-600">
                Klik per Share
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Visual Performance Comparison Recharts Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex flex-wrap items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <span>Grafik Komparasi Performa User Sharing</span>
              {selectedCategory !== 'ALL' ? (
                <span className="text-xs font-bold px-2.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-md flex items-center gap-1">
                  <FolderKanban className="w-3.5 h-3.5 text-amber-700" />
                  Kategori: &ldquo;{selectedCategory}&rdquo;
                </span>
              ) : (
                <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                  Semua Kategori (Global)
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedCategory !== 'ALL'
                ? `Visualisasi komparasi klik, share, dan respon khusus tautan kategori "${selectedCategory}".`
                : 'Visualisasi perbandingan total klik, shares, dan feedback komentar per anggota tim di seluruh tautan.'}
            </p>
          </div>

          {/* Sorting / Metric Filter Buttons */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setSortMetric('clicks')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                sortMetric === 'clicks'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Urutkan Klik
            </button>
            <button
              type="button"
              onClick={() => setSortMetric('shares')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                sortMetric === 'shares'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Urutkan Shares
            </button>
            <button
              type="button"
              onClick={() => setSortMetric('comments')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                sortMetric === 'comments'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Urutkan Komentar
            </button>
          </div>
        </div>

        {/* Recharts Bar Chart */}
        <div className="pt-4">
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="userName"
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickFormatter={(val) => `${val}`}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-xl text-xs space-y-2 border border-slate-800 min-w-[220px]">
                        <div className="border-b border-slate-800 pb-1.5">
                          <p className="font-bold text-white text-sm">{item.fullName}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{item.email}</p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-slate-300">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
                              Total Klik:
                            </span>
                            <span className="font-mono font-bold text-white tabular-nums">
                              {item.totalClicks} klik ({item.shareOfClicks}%)
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-slate-300">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500" />
                              Total Shares:
                            </span>
                            <span className="font-mono font-bold text-white tabular-nums">
                              {item.totalShares} shares
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-slate-300">
                            <span className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                              Komentar Masuk:
                            </span>
                            <span className="font-mono font-bold text-white tabular-nums">
                              {item.totalComments} komentar
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-slate-300 pt-1 border-t border-slate-800">
                            <span className="text-emerald-400 font-semibold">Skor Viralitas:</span>
                            <span className="font-mono font-bold text-emerald-400 tabular-nums">
                              {item.viralityScore}x klik/share
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ fontSize: '12px', paddingBottom: '10px' }}
                />
                <Bar
                  dataKey="totalClicks"
                  name="Total Klik"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
                <Bar
                  dataKey="totalShares"
                  name="Total Shares"
                  fill="#06b6d4"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
                <Bar
                  dataKey="totalComments"
                  name="Komentar Masuk"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Detailed Ranking Table & Leaderboard */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        {/* Table Filter Bar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama anggota tim atau email..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
            {selectedCategory !== 'ALL' && (
              <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-lg font-bold flex items-center gap-1.5">
                <FolderKanban className="w-3.5 h-3.5 text-amber-700" />
                <span>Kategori: {selectedCategory}</span>
              </span>
            )}
            <span className="font-semibold text-slate-700">Total Peserta:</span>
            <span>{filteredRankings.length} User Terdaftar</span>
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4 w-16 text-center">Rank</th>
                <th className="py-3.5 px-4">Anggota Tim / User</th>
                <th className="py-3.5 px-4 text-center">Total Link</th>
                <th className="py-3.5 px-4">Total Klik &amp; Kontribusi</th>
                <th className="py-3.5 px-4 text-center">Shares</th>
                <th className="py-3.5 px-4 text-center">Komentar</th>
                <th className="py-3.5 px-4">Rasio Viralitas</th>
                <th className="py-3.5 px-4">Tautan Berperforma Terbaik</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRankings.map((user, index) => {
                const rankNumber = index + 1;
                const isSelected = selectedUserDetail?.toLowerCase() === user.userEmail.toLowerCase();
                const shareOfTotal =
                  grandTotalClicks > 0
                    ? Math.round((user.totalClicks / grandTotalClicks) * 100)
                    : 0;

                // Rank Badges
                let rankBadge = (
                  <span className="font-bold text-slate-400 font-mono text-sm">
                    #{rankNumber}
                  </span>
                );
                if (rankNumber === 1) {
                  rankBadge = (
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-100 text-amber-800 font-bold text-xs shadow-xs border border-amber-300">
                      🥇 1
                    </span>
                  );
                } else if (rankNumber === 2) {
                  rankBadge = (
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-200 text-slate-800 font-bold text-xs shadow-xs border border-slate-300">
                      🥈 2
                    </span>
                  );
                } else if (rankNumber === 3) {
                  rankBadge = (
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-orange-100 text-orange-800 font-bold text-xs shadow-xs border border-orange-300">
                      🥉 3
                    </span>
                  );
                }

                return (
                  <tr
                    key={user.userEmail}
                    className={`transition-colors ${
                      isSelected ? 'bg-indigo-50/40' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    {/* Rank */}
                    <td className="py-3.5 px-4 text-center">{rankBadge}</td>

                    {/* User Identity */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {user.avatarUrl ? (
                          <img
                            src={user.avatarUrl}
                            alt={user.userName}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                            {user.userName.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900">
                              {user.userName}
                            </span>
                            {user.role === 'super_admin' && (
                              <span className="px-1.5 py-0.2 text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 rounded font-semibold font-mono">
                                Super Admin
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 font-mono">
                            {user.userEmail}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Total Links */}
                    <td className="py-3.5 px-4 text-center font-semibold text-slate-700 tabular-nums">
                      {user.totalLinksCount}
                    </td>

                    {/* Clicks & Contribution Bar */}
                    <td className="py-3.5 px-4 min-w-[160px]">
                      <div className="flex items-baseline justify-between mb-1">
                        <span className="font-extrabold text-slate-900 tabular-nums text-sm">
                          {user.totalClicks.toLocaleString('id-ID')}
                        </span>
                        <span className="text-[11px] font-semibold text-indigo-600 tabular-nums">
                          {shareOfTotal}% total
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(shareOfTotal, user.totalClicks > 0 ? 4 : 0)}%` }}
                        />
                      </div>
                    </td>

                    {/* Shares */}
                    <td className="py-3.5 px-4 text-center font-bold text-slate-800 tabular-nums">
                      {user.totalShares}
                    </td>

                    {/* Comments */}
                    <td className="py-3.5 px-4 text-center font-bold text-amber-700 tabular-nums">
                      {user.totalComments}
                    </td>

                    {/* Virality Ratio */}
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60 tabular-nums">
                        <TrendingUp className="w-3 h-3" />
                        {user.viralityScore}x klik/share
                      </span>
                    </td>

                    {/* Top Link */}
                    <td className="py-3.5 px-4 max-w-[220px]">
                      <p className="font-semibold text-slate-800 truncate" title={user.topLinkTitle}>
                        {user.topLinkTitle}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                        <span>vcmd.ly/s/{user.topLinkSlug}</span>
                        <span>·</span>
                        <span className="text-indigo-600 font-semibold">{user.topLinkClicks} klik</span>
                      </p>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedUserDetail === user.userEmail) {
                            setSelectedUserDetail(null);
                          } else {
                            setSelectedUserDetail(user.userEmail);
                          }
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        <span>{isSelected ? 'Tutup Detail' : 'Lihat Link'}</span>
                        <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 4. Expanded Drawer: Selected User's Links Breakdown */}
        {selectedUserDetail && selectedUserObject && (
          <div className="p-5 bg-indigo-50/30 border-t border-indigo-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-100">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
                  <UserCheck className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex flex-wrap items-center gap-2">
                    <span>Daftar Tautan Milik {selectedUserObject.userName} ({userSpecificLinks.length} Tautan)</span>
                    {selectedCategory !== 'ALL' && (
                      <span className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md flex items-center gap-1">
                        <FolderKanban className="w-3 h-3 text-amber-700" />
                        Kategori: {selectedCategory}
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Email: <span className="font-mono">{selectedUserObject.userEmail}</span> · Akumulasi: {selectedUserObject.totalClicks} klik &amp; {selectedUserObject.totalShares} shares
                  </p>
                </div>
              </div>

              {onSelectUserFilter && (
                <button
                  type="button"
                  onClick={() => onSelectUserFilter(selectedUserDetail)}
                  className="px-3 py-1.5 bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filter di Halaman Semua Tautan</span>
                </button>
              )}
            </div>

            {/* List of user's individual links */}
            {userSpecificLinks.length === 0 ? (
              <div className="p-6 bg-white rounded-xl border border-slate-200 text-center text-xs text-slate-500 space-y-1">
                <FolderKanban className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-700">
                  Tidak ada tautan di kategori &ldquo;{selectedCategory}&rdquo; untuk user ini.
                </p>
                <p className="text-[11px] text-slate-400">
                  User ini belum membagikan atau membuat tautan dengan kategori tersebut.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {userSpecificLinks.map((link) => (
                  <div
                    key={link.id}
                    className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2 hover:border-indigo-300 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h5 className="font-bold text-slate-900 text-xs line-clamp-1" title={link.title}>
                        {link.title}
                      </h5>
                      <span className="px-1.5 py-0.5 text-[10px] bg-indigo-50 text-indigo-700 rounded font-mono font-bold shrink-0">
                        vcmd.ly{link.shortUrl}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded font-semibold flex items-center gap-1">
                        <FolderKanban className="w-3 h-3 text-amber-600" />
                        {link.category || 'lomba bulan November 2026'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                      <span className="text-slate-500">
                        Klik: <strong className="text-indigo-900">{link.metrics.totalClicks}</strong>
                      </span>
                      <span className="text-slate-500">
                        Shares: <strong className="text-cyan-700">{link.metrics.totalShares}</strong>
                      </span>
                      <span className="text-slate-500">
                        Komentar: <strong className="text-amber-700">{link.metrics.totalComments}</strong>
                      </span>
                    </div>

                    {onOpenAnalyticsModal && (
                      <button
                        type="button"
                        onClick={() => onOpenAnalyticsModal(link)}
                        className="w-full mt-1 py-1.5 text-center text-xs font-semibold text-indigo-600 bg-indigo-50/60 hover:bg-indigo-100 rounded-lg transition-colors flex items-center justify-center gap-1"
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        <span>Buka Analitik Link</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 5. MODAL SETTING AUTO REFRESH (KHUSUS SUPER ADMIN) */}
      {isAutoRefreshModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-600 rounded-xl">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Pengaturan Auto Refresh</span>
                    <span className="px-2 py-0.5 text-[10px] bg-amber-400 text-slate-950 rounded-full font-bold uppercase tracking-wider font-mono">
                      Super Admin
                    </span>
                  </h3>
                  <p className="text-xs text-slate-300">
                    Atur interval pembaruan otomatis data ranking performa tim
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAutoRefreshModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
              {saveNotice && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {/* Status Box */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Status &amp; Countdown Pembaruan Saat Ini:
                </label>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      {autoRefreshIntervalMinutes > 0
                        ? `Aktif — Setiap ${autoRefreshIntervalMinutes} Menit (${Math.round(autoRefreshIntervalMinutes * 60)} Detik)`
                        : 'Nonaktif (Hanya Manual Refresh)'}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Pembaruan terakhir:{' '}
                      <span className="font-mono font-semibold text-slate-700">
                        {lastRefreshedAt.toLocaleTimeString('id-ID')} WIB
                      </span>
                    </p>
                  </div>
                  {autoRefreshIntervalMinutes > 0 && (
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg font-mono">
                      {Math.floor(secondsUntilRefresh / 60)}m {secondsUntilRefresh % 60}s
                    </span>
                  )}
                </div>
              </div>

              {/* Preset Interval Buttons */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700 block">
                  Pilih Preset Waktu Auto Refresh:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Nonaktif (Manual)', mins: 0, desc: 'Hanya jika tombol diklik' },
                    { label: 'Setiap 30 Detik', mins: 0.5, desc: 'Realtime saat event live' },
                    { label: 'Setiap 1 Menit', mins: 1, desc: 'Kompetisi aktif berlangsung' },
                    { label: 'Setiap 2 Menit', mins: 2, desc: 'Rekomendasi (Default)' },
                    { label: 'Setiap 5 Menit', mins: 5, desc: 'Pemantauan berkala' },
                    { label: 'Setiap 10 Menit', mins: 10, desc: 'Sangat hemat traffic' },
                  ].map((preset) => {
                    const isSelected = autoRefreshIntervalMinutes === preset.mins;
                    return (
                      <button
                        key={preset.mins}
                        type="button"
                        onClick={() => handleSaveInterval(preset.mins)}
                        className={`p-2.5 rounded-xl text-left border transition-all ${
                          isSelected
                            ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200 shadow-2xs'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-bold ${isSelected ? 'text-indigo-900' : 'text-slate-800'}`}>
                            {preset.label}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                        </div>
                        <span className="text-[10px] text-slate-500 block mt-0.5">
                          {preset.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Minutes Input */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <span className="text-xs font-bold text-slate-800 block">
                  Atur Menit Kustom (x Menit):
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center bg-white border border-slate-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500">
                    <input
                      type="number"
                      min="0.5"
                      max="120"
                      step="0.5"
                      value={customMinutesInput}
                      onChange={(e) => setCustomMinutesInput(e.target.value)}
                      placeholder="Contoh: 3"
                      className="w-full px-3 py-1.5 text-xs text-slate-900 focus:outline-none"
                    />
                    <span className="px-3 text-xs text-slate-500 font-semibold bg-slate-50 border-l border-slate-200 py-1.5">
                      Menit
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const parsed = parseFloat(customMinutesInput);
                      if (!isNaN(parsed) && parsed > 0) {
                        handleSaveInterval(parsed);
                      }
                    }}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shrink-0"
                  >
                    Terapkan
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Ketik angka menit bebas (misal: 3 untuk setiap 3 menit, 7 untuk 7 menit, 15 untuk 15 menit).
                </p>
              </div>

              {/* Admin Note */}
              <div className="flex items-start gap-2 p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed">
                  Konfigurasi auto refresh ini disimpan secara persisten di browser Super Admin. Data ranking akan disinkronkan secara background tanpa mengganggu kategori atau filter yang sedang dibuka.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAutoRefreshModalOpen(false)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

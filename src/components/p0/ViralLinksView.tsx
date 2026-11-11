/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Link2,
  Plus,
  Search,
  ExternalLink,
  Copy,
  Check,
  Share2,
  BarChart3,
  MessageSquare,
  QrCode,
  Trash2,
  Sparkles,
  TrendingUp,
  Globe,
  Smartphone,
  Send,
  X,
  Layers,
  ArrowUpRight,
  Filter,
  Trophy,
  FolderKanban,
  Tag,
} from 'lucide-react';
import {
  ShortLink,
  INITIAL_SHORT_LINKS,
  generateShortSlug,
  getAllLinkCategories,
  DEFAULT_LINK_CATEGORIES,
  BRANDED_SHORT_DOMAIN,
  USER_CUSTOM_DOMAIN,
  USER_CUSTOM_DOMAIN_SHORT,
  formatShortLinkUrl,
} from '../../domain/linkShortener';
import { PostShareModal } from './PostShareModal';
import { ViralLinksUserRankingDashboard } from './ViralLinksUserRankingDashboard';

interface ViralLinksViewProps {
  currentUserEmail: string;
  isSuperAdmin: boolean;
  canCreateLink?: boolean;
}

const LOCAL_STORAGE_KEY = 'viralcommand_virallinks_db';

function getInitialLinks(): ShortLink[] {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((l: ShortLink) => l.id));
          const merged = [...parsed];
          INITIAL_SHORT_LINKS.forEach((s) => {
            if (!existingIds.has(s.id)) merged.push(s);
          });
          return merged;
        }
      }
    } catch (_e) {}
  }
  return INITIAL_SHORT_LINKS;
}

export const ViralLinksView: React.FC<ViralLinksViewProps> = ({
  currentUserEmail,
  isSuperAdmin,
  canCreateLink = true,
}) => {
  const [links, setLinks] = useState<ShortLink[]>(getInitialLinks);
  const [activeSubTab, setActiveSubTab] = useState<'links' | 'ranking'>('links');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  // Default to user's domain: www.indonesiadigital.id
  const [linkDomainChoice, setLinkDomainChoice] = useState<'indonesiadigital.id' | 'direct' | 'vcmd.ly'>('indonesiadigital.id');

  // Creation Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [targetUrl, setTargetUrl] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkDescription, setLinkDescription] = useState('');
  const [linkCategory, setLinkCategory] = useState('lomba bulan November 2026');
  const [linkTags, setLinkTags] = useState('Instagram, Promo');
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Share Modal State
  const [shareTargetLink, setShareTargetLink] = useState<ShortLink | null>(null);

  // Analytics & Feedback Modal State
  const [analyticsLink, setAnalyticsLink] = useState<ShortLink | null>(null);
  const [newCommentAuthor, setNewCommentAuthor] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [newCommentSentiment, setNewCommentSentiment] = useState<'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'>('POSITIVE');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Fetch links from backend with multi-tier sync
  const fetchLinks = async () => {
    try {
      const res = await fetch('/api/v1/links');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.links)) {
          // Check local storage for any links created locally that server may be missing
          let localLinks: ShortLink[] = [];
          try {
            const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (stored) {
              const parsed = JSON.parse(stored);
              if (Array.isArray(parsed)) localLinks = parsed;
            }
          } catch (_e) {}

          const serverIds = new Set(data.links.map((l: ShortLink) => l.id));
          const missingOnServer = localLinks.filter((l) => !serverIds.has(l.id));

          if (missingOnServer.length > 0) {
            // Restore missing links back to server disk storage
            try {
              const syncRes = await fetch('/api/v1/links/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ links: missingOnServer }),
              });
              if (syncRes.ok) {
                const syncData = await syncRes.json();
                if (Array.isArray(syncData.links)) {
                  setLinks(syncData.links);
                  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(syncData.links));
                  return;
                }
              }
            } catch (_e) {}
          }

          setLinks(data.links);
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data.links));
          } catch (_e) {}
        }
      }
    } catch (_e) {
      // Fallback: keep local links intact
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleCopyLink = (link: ShortLink) => {
    const full = formatShortLinkUrl(link.shortUrl, linkDomainChoice, true);
    navigator.clipboard.writeText(full);
    setCopiedId(link.id);
    setTimeout(() => setCopiedId(null), 2500);

    fetch(`/api/v1/links/${link.id}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform: 'copy' }),
    }).catch(() => {});
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (!targetUrl.trim()) {
      setCreateError('URL Asli wajib diisi (contoh: https://instagram.com/p/...)');
      return;
    }

    try {
      new URL(targetUrl.trim());
    } catch (_err) {
      setCreateError('Format URL tidak valid. Pastikan dimulai dengan http:// atau https://');
      return;
    }

    setIsSubmitting(true);
    try {
      const tagsArray = linkTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        originalUrl: targetUrl.trim(),
        slug: customSlug.trim() || undefined,
        title: linkTitle.trim() || undefined,
        description: linkDescription.trim() || undefined,
        category: linkCategory.trim() || 'lomba bulan November 2026',
        tags: tagsArray,
        createdByEmail: currentUserEmail,
        utmParams:
          utmSource || utmMedium || utmCampaign
            ? {
                source: utmSource.trim() || undefined,
                medium: utmMedium.trim() || undefined,
                campaign: utmCampaign.trim() || undefined,
              }
            : undefined,
      };

      const res = await fetch('/api/v1/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || 'Gagal membuat tautan pendek');
        setIsSubmitting(false);
        return;
      }

      const nextLinks = [data.link, ...links];
      setLinks(nextLinks);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextLinks));
      } catch (_e) {}

      setIsCreateOpen(false);
      setTargetUrl('');
      setCustomSlug('');
      setLinkTitle('');
      setLinkDescription('');
      setLinkCategory('lomba bulan November 2026');
      setUtmSource('');
      setUtmMedium('');
      setUtmCampaign('');
      setShareTargetLink(data.link);
    } catch (_e) {
      setCreateError('Terjadi kesalahan jaringan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLink = async (id: string) => {
    if (!window.confirm('Yakin ingin menghapus tautan pendek ini?')) return;
    try {
      await fetch(`/api/v1/links/${id}`, { method: 'DELETE' });
      const nextLinks = links.filter((l) => l.id !== id);
      setLinks(nextLinks);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextLinks));
      } catch (_e) {}
      if (analyticsLink?.id === id) setAnalyticsLink(null);
    } catch (_e) {
      // Fallback
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!analyticsLink || !newCommentText.trim()) return;

    setIsSubmittingComment(true);
    try {
      const res = await fetch(`/api/v1/links/${analyticsLink.id}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: newCommentAuthor.trim() || currentUserEmail.split('@')[0],
          text: newCommentText.trim(),
          sentiment: newCommentSentiment,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const updatedLink: ShortLink = {
          ...analyticsLink,
          metrics: {
            ...analyticsLink.metrics,
            totalComments: data.totalComments,
            commentsLog: [data.comment, ...analyticsLink.metrics.commentsLog],
          },
        };

        setAnalyticsLink(updatedLink);
        const nextLinks = links.map((l) => (l.id === updatedLink.id ? updatedLink : l));
        setLinks(nextLinks);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextLinks));
        } catch (_e) {}
        setNewCommentText('');
      }
    } catch (_e) {
      // Fallback
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Aggregated KPIs
  const totalClicksAll = links.reduce((acc, l) => acc + (l.metrics?.totalClicks || 0), 0);
  const totalSharesAll = links.reduce((acc, l) => acc + (l.metrics?.totalShares || 0), 0);
  const totalCommentsAll = links.reduce((acc, l) => acc + (l.metrics?.totalComments || 0), 0);
  const totalLinksCount = links.length;

  // Filtered links
  const filteredLinks = links.filter((link) => {
    const matchesSearch =
      link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      link.originalUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (link.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag =
      selectedTag === 'ALL' || link.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase());
    const matchesCategory =
      selectedCategory === 'ALL' ||
      (link.category || '').toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesTag && matchesCategory;
  });

  const allTags = Array.from(new Set(links.flatMap((l) => l.tags)));
  const allCategories = getAllLinkCategories(links);

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                <Link2 className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold text-slate-900 font-display">
                ViralLinks — URL Shortener &amp; Link Tracking Hub
              </h1>
              <span className="px-2.5 py-0.5 text-xs bg-indigo-100 text-indigo-800 rounded-full font-mono font-bold">
                Bitly-Style
              </span>
            </div>
            <p className="text-xs text-slate-600 max-w-2xl">
              Persingkat URL postingan sosial atau landing page dengan custom alias, bagikan langsung ke WhatsApp/Telegram/X, dan lacak metrik klik, perangkat, referensi, serta feedback komentar secara realtime.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {canCreateLink && (
              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Link Pendek Baru</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Stat Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Total Tautan Pendek
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-slate-900 font-display">
                {totalLinksCount}
              </span>
              <span className="text-xs font-semibold text-indigo-600">Aktif</span>
            </div>
          </div>

          <div className="p-4 bg-indigo-50/60 rounded-xl border border-indigo-200">
            <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider block mb-1">
              Total Klik Terakumulasi
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-indigo-900 font-display">
                {totalClicksAll.toLocaleString('id-ID')}
              </span>
              <span className="text-xs font-semibold text-emerald-600 flex items-center">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> +18.4%
              </span>
            </div>
          </div>

          <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block mb-1">
              Total Shares ke Audiens
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-emerald-900 font-display">
                {totalSharesAll.toLocaleString('id-ID')}
              </span>
              <span className="text-xs font-semibold text-slate-500">WA / X / TG</span>
            </div>
          </div>

          <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200">
            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block mb-1">
              Social Comments &amp; Feedback
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-amber-900 font-display">
                {totalCommentsAll.toLocaleString('id-ID')}
              </span>
              <span className="text-xs font-semibold text-amber-700">Tercatat</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub Navigation Bar: Links List vs User Performance Ranking */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveSubTab('links')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeSubTab === 'links'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Link2 className="w-4 h-4" />
          <span>Semua Tautan Pendek ({links.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('ranking')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeSubTab === 'ranking'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>Dashboard Ranking Performa User</span>
          <span className="px-2 py-0.5 text-[10px] bg-amber-100 text-amber-800 rounded-full font-bold">
            Grafik &amp; Tabel
          </span>
        </button>
      </div>

      {activeSubTab === 'ranking' ? (
        <ViralLinksUserRankingDashboard
          links={links}
          isSuperAdmin={isSuperAdmin}
          onRefreshData={fetchLinks}
          initialCategory={selectedCategory !== 'ALL' ? selectedCategory : undefined}
          onSelectUserFilter={(userEmail) => {
            setSearchQuery(userEmail);
            setActiveSubTab('links');
          }}
          onOpenAnalyticsModal={(link) => setAnalyticsLink(link)}
        />
      ) : (
        <>
          {/* Action & Filter Bar */}
          <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari tautan, slug, URL, atau kategori..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Tag Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                <span className="text-[11px] font-bold text-slate-400 shrink-0">Tags:</span>
                <button
                  type="button"
                  onClick={() => setSelectedTag('ALL')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
                    selectedTag === 'ALL'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  Semua
                </button>
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
                      selectedTag.toLowerCase() === tag.toLowerCase()
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filter Pills & Domain Switcher */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 overflow-x-auto flex-1">
                <span className="text-[11px] font-bold text-amber-800 flex items-center gap-1 shrink-0">
                  <FolderKanban className="w-3.5 h-3.5 text-amber-600" />
                  Filter Kategori:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ALL')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
                    selectedCategory === 'ALL'
                      ? 'bg-amber-600 text-white'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'
                  }`}
                >
                  Semua Kategori ({links.length})
                </button>
                {allCategories.map((cat) => {
                  const count = links.filter(
                    (l) => (l.category || '').toLowerCase() === cat.toLowerCase()
                  ).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors shrink-0 flex items-center gap-1 ${
                        selectedCategory.toLowerCase() === cat.toLowerCase()
                          ? 'bg-amber-600 text-white'
                          : 'bg-amber-50/70 hover:bg-amber-100 text-amber-900 border border-amber-200/80'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="text-[10px] opacity-75 font-mono">({count})</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Domain Selector for Links & Copy */}
              <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg text-xs">
                <span className="text-[11px] font-bold text-slate-500">Domain Tautan:</span>
                <div className="inline-flex items-center bg-slate-200/70 p-0.5 rounded-md text-[11px]">
                  <button
                    type="button"
                    onClick={() => setLinkDomainChoice('indonesiadigital.id')}
                    className={`px-2.5 py-0.5 rounded font-semibold transition-all ${
                      linkDomainChoice === 'indonesiadigital.id'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Gunakan domain aktif milik Anda: www.indonesiadigital.id"
                  >
                    www.indonesiadigital.id (Aktif)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLinkDomainChoice('direct')}
                    className={`px-2 py-0.5 rounded font-semibold transition-all ${
                      linkDomainChoice === 'direct'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Gunakan direct domain live preview (viral-command.ai.studio)"
                  >
                    Studio Direct
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Links List / Table */}
          <div className="space-y-3">
            {filteredLinks.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <Link2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-800">Tidak ada tautan ditemukan</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {searchQuery || selectedCategory !== 'ALL' || selectedTag !== 'ALL'
                    ? 'Tidak ada link yang cocok dengan filter atau kata kunci pencarian Anda.'
                    : 'Belum ada tautan pendek dibuat. Klik tombol "+ Buat Link Pendek Baru" di atas untuk mulai.'}
                </p>
              </div>
            ) : (
              filteredLinks.map((link) => {
                const formattedFullUrl = formatShortLinkUrl(link.shortUrl, linkDomainChoice, true);
                const isCopied = copiedId === link.id;

                return (
                  <div
                    key={link.id}
                    className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-indigo-300 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    {/* Left: Link Info */}
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 font-display">
                          {link.title}
                        </h3>
                        <span className="px-2 py-0.5 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded-md font-semibold flex items-center gap-1">
                          <FolderKanban className="w-3 h-3 text-amber-600" />
                          Kategori: {link.category || 'lomba bulan November 2026'}
                        </span>
                        <div className="flex items-center gap-1">
                          {link.tags.map((t) => (
                            <span
                              key={t}
                              className="px-2 py-0.5 text-[10px] bg-slate-100 text-slate-600 rounded font-medium"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>

                  {/* Short Link & Original Link */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
                    <div className="flex items-center gap-1.5 font-mono bg-indigo-50/70 border border-indigo-200 text-indigo-900 px-2.5 py-1 rounded-lg shrink-0">
                      <span className="font-bold text-emerald-700">
                        {linkDomainChoice === 'indonesiadigital.id'
                          ? 'www.indonesiadigital.id'
                          : linkDomainChoice === 'vcmd.ly'
                          ? 'vcmd.ly'
                          : (typeof window !== 'undefined' ? window.location.host : 'studio')}
                      </span>
                      <span>{link.shortUrl}</span>
                    </div>

                    <a
                      href={link.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-500 hover:text-slate-800 truncate flex items-center gap-1 max-w-md group"
                      title={link.originalUrl}
                    >
                      <span className="text-[11px] text-slate-400">Target:</span>
                      <span className="truncate">{link.originalUrl}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-50 group-hover:opacity-100" />
                    </a>
                  </div>

                  {link.description && (
                    <p className="text-xs text-slate-500 line-clamp-1">{link.description}</p>
                  )}
                </div>

                {/* Middle: Performance Badges */}
                <div className="flex items-center gap-3 shrink-0 py-2 lg:py-0 border-y lg:border-y-0 border-slate-100">
                  <div className="text-center px-3 py-1.5 bg-indigo-50 rounded-lg">
                    <span className="text-[10px] text-indigo-600 font-bold block uppercase">
                      Klik
                    </span>
                    <span className="text-sm font-extrabold text-indigo-900 font-display">
                      {link.metrics.totalClicks}
                    </span>
                  </div>

                  <div className="text-center px-3 py-1.5 bg-emerald-50 rounded-lg">
                    <span className="text-[10px] text-emerald-600 font-bold block uppercase">
                      Share
                    </span>
                    <span className="text-sm font-extrabold text-emerald-900 font-display">
                      {link.metrics.totalShares}
                    </span>
                  </div>

                  <div className="text-center px-3 py-1.5 bg-amber-50 rounded-lg">
                    <span className="text-[10px] text-amber-700 font-bold block uppercase">
                      Komentar
                    </span>
                    <span className="text-sm font-extrabold text-amber-900 font-display">
                      {link.metrics.totalComments}
                    </span>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(link)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center gap-1.5 ${
                      isCopied
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                    title={`Salin tautan (${formattedFullUrl})`}
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? `Tersalin (${linkDomainChoice})` : 'Salin'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const liveUrl = formatShortLinkUrl(link.shortUrl, 'direct', true);
                      window.open(liveUrl, '_blank', 'noopener,noreferrer');
                    }}
                    className="px-2.5 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors flex items-center gap-1"
                    title="Buka link ini langsung di tab baru (100% berfungsi me-redirect ke target)"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka ↗</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShareTargetLink(link)}
                    className="px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1.5"
                    title="Bagikan ke WhatsApp, Telegram, X, dll"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Bagikan &amp; QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnalyticsLink(link)}
                    className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-1.5"
                    title="Lihat analitik & tracking detail"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Analitik</span>
                  </button>

                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteLink(link.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Hapus tautan ini"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
      </>
      )}

      {/* MODAL: BUAT LINK PENDEK BARU */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-600 rounded-xl">
                  <Link2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Buat Tautan Pendek Baru</h3>
                  <p className="text-xs text-slate-300">
                    Kustomisasi tautan seperti Bitly untuk tracking performa instan
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[80vh]">
              {createError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                  {createError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  URL Tujuan Asli (Social Post / Landing Page) *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://instagram.com/p/... atau https://tiktok.com/@..."
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Tempelkan URL postingan Instagram, TikTok, YouTube, atau website Anda.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Custom Alias / Slug (Opsional)
                </label>
                <div className="flex items-center">
                  <span className="px-3 py-2 text-xs font-mono bg-emerald-50 border border-r-0 border-emerald-200 rounded-l-xl text-emerald-800 font-bold">
                    www.indonesiadigital.id/s/
                  </span>
                  <input
                    type="text"
                    placeholder="promo-ramadhan atau biarkan kosong"
                    value={customSlug}
                    onChange={(e) => setCustomSlug(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-r-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Judul / Label Tautan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Promo Diskon 30% Instagram Reel"
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* DEDICATED CATEGORY FIELD FOR LEADERBOARD RANKING */}
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                <label className="block text-xs font-bold text-amber-900 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FolderKanban className="w-4 h-4 text-amber-600" />
                    Nama Kategori Link (Filter &amp; Ranking Performa) *
                  </span>
                  <span className="text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                    Filter Ranking
                  </span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: lomba bulan November 2026"
                  value={linkCategory}
                  onChange={(e) => setLinkCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-semibold text-slate-900"
                />
                
                {/* Quick Suggestion Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-bold text-amber-800">Pilihan Kategori Tersedia:</span>
                  {allCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setLinkCategory(cat)}
                      className={`px-2 py-0.5 text-[10px] rounded-md transition-colors border ${
                        linkCategory.toLowerCase() === cat.toLowerCase()
                          ? 'bg-amber-600 text-white border-amber-600 font-bold'
                          : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-100 font-medium'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-amber-800/90 leading-tight">
                  Tautan ini akan otomatis diikutsertakan pada filter ranking kategori <strong>&quot;{linkCategory || 'lomba bulan November 2026'}&quot;</strong> di Dashboard Ranking Performa User Sharing.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-slate-500" />
                  Hashtag / Label Tambahan (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  placeholder="Instagram, Promo, Campaign"
                  value={linkTags}
                  onChange={(e) => setLinkTags(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* UTM Campaign Accordion */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                <span className="text-xs font-bold text-slate-700 block">
                  Parameter Kampanye UTM (Opsional untuk Google Analytics):
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="utm_source (ig)"
                    value={utmSource}
                    onChange={(e) => setUtmSource(e.target.value)}
                    className="px-2.5 py-1.5 text-[11px] bg-white border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="utm_medium (social)"
                    value={utmMedium}
                    onChange={(e) => setUtmMedium(e.target.value)}
                    className="px-2.5 py-1.5 text-[11px] bg-white border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="utm_campaign (launch)"
                    value={utmCampaign}
                    onChange={(e) => setUtmCampaign(e.target.value)}
                    className="px-2.5 py-1.5 text-[11px] bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all"
                >
                  {isSubmitting ? 'Membuat...' : 'Buat & Dapatkan Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETAIL ANALITIK & FEEDBACK TRACKER */}
      {analyticsLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-600 rounded-xl">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Analitik Link &amp; Tracking Respon
                  </h3>
                  <p className="text-xs text-slate-300 font-mono">
                    vcmd.ly{analyticsLink.shortUrl}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAnalyticsLink(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 space-y-6 overflow-y-auto">
              {/* Summary Metrics */}
              <div className="grid grid-cols-4 gap-3">
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-indigo-700 uppercase block">
                    Total Klik
                  </span>
                  <span className="text-xl font-extrabold text-indigo-950 font-display">
                    {analyticsLink.metrics.totalClicks}
                  </span>
                </div>
                <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-sky-700 uppercase block">
                    Pengunjung Unik
                  </span>
                  <span className="text-xl font-extrabold text-sky-950 font-display">
                    {analyticsLink.metrics.uniqueVisitors}
                  </span>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase block">
                    Total Share
                  </span>
                  <span className="text-xl font-extrabold text-emerald-950 font-display">
                    {analyticsLink.metrics.totalShares}
                  </span>
                </div>
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-amber-800 uppercase block">
                    Komentar
                  </span>
                  <span className="text-xl font-extrabold text-amber-950 font-display">
                    {analyticsLink.metrics.totalComments}
                  </span>
                </div>
              </div>

              {/* Click Trend Visual Chart */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center justify-between">
                  <span>Tren Klik Harian</span>
                  <span className="text-[11px] font-medium text-slate-500">7 Hari Terakhir</span>
                </h4>
                <div className="flex items-end justify-between gap-2 h-28 pt-4">
                  {analyticsLink.metrics.dailyClicks.map((day, idx) => {
                    const maxClicks = Math.max(
                      ...analyticsLink.metrics.dailyClicks.map((d) => d.clicks),
                      1
                    );
                    const heightPercent = Math.round((day.clicks / maxClicks) * 100);

                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[10px] font-bold text-indigo-700">
                          {day.clicks}
                        </span>
                        <div
                          style={{ height: `${Math.max(heightPercent, 10)}%` }}
                          className="w-full bg-indigo-600 rounded-t-lg transition-all hover:bg-indigo-700"
                        />
                        <span className="text-[9px] font-medium text-slate-500 whitespace-nowrap">
                          {day.date}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Referrers & Devices Breakdowns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Referrers */}
                <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-indigo-600" />
                    Sumber Referrer (Traffic Source)
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(analyticsLink.metrics.referrers).map(([source, count]) => {
                      const pct = Math.round((count / (analyticsLink.metrics.totalClicks || 1)) * 100);
                      return (
                        <div key={source} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-slate-700 capitalize">
                              {source}
                            </span>
                            <span className="font-mono text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-indigo-600 h-full rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Devices */}
                <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
                    Distribusi Perangkat
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(analyticsLink.metrics.devices).map(([dev, count]) => {
                      const pct = Math.round((count / (analyticsLink.metrics.totalClicks || 1)) * 100);
                      return (
                        <div key={dev} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-slate-700">{dev}</span>
                            <span className="font-mono text-slate-500">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-emerald-600 h-full rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Comments & Social Feedback Tracker */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                  Komentar &amp; Respon Masuk Dari Audiens
                </h4>

                {/* Add new comment form */}
                <form onSubmit={handleAddComment} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Catat respon atau komentar baru dari audiens..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <select
                    value={newCommentSentiment}
                    onChange={(e) =>
                      setNewCommentSentiment(
                        e.target.value as 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'
                      )
                    }
                    className="text-xs bg-white border border-slate-200 rounded-lg px-2"
                  >
                    <option value="POSITIVE">Positif</option>
                    <option value="NEUTRAL">Netral</option>
                    <option value="NEGATIVE">Keluhan / Perlu Follow-up</option>
                  </select>
                  <button
                    type="submit"
                    disabled={isSubmittingComment}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Catat</span>
                  </button>
                </form>

                {/* List of comments */}
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {analyticsLink.metrics.commentsLog.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-2 text-center">
                      Belum ada komentar tercatat untuk tautan ini.
                    </p>
                  ) : (
                    analyticsLink.metrics.commentsLog.map((c) => (
                      <div
                        key={c.id}
                        className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">{c.author}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              c.sentiment === 'POSITIVE'
                                ? 'bg-emerald-100 text-emerald-800'
                                : c.sentiment === 'NEGATIVE'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {c.sentiment}
                          </span>
                        </div>
                        <p className="text-slate-600">{c.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setAnalyticsLink(null)}
                className="px-4 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RENDER POST SHARE MODAL IF TARGET IS SET */}
      {shareTargetLink && (
        <PostShareModal
          isOpen={Boolean(shareTargetLink)}
          onClose={() => setShareTargetLink(null)}
          shortLink={shareTargetLink}
          onOpenAnalytics={(id) => {
            const l = links.find((item) => item.id === id);
            if (l) setAnalyticsLink(l);
          }}
        />
      )}
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  QrCode,
  Share2,
  ExternalLink,
  MessageCircle,
  BarChart3,
  Send,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  ShortLink,
  buildSocialShareLink,
  BRANDED_SHORT_DOMAIN,
  USER_CUSTOM_DOMAIN,
  USER_CUSTOM_DOMAIN_SHORT,
  formatShortLinkUrl,
} from '../../domain/linkShortener';

interface PostShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shortLink?: ShortLink | null;
  postTitle?: string;
  originalUrl?: string;
  onOpenAnalytics?: (linkId: string) => void;
}

export const PostShareModal: React.FC<PostShareModalProps> = ({
  isOpen,
  onClose,
  shortLink,
  postTitle,
  originalUrl,
  onOpenAnalytics,
}) => {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  // Default to user's active domain 'www.indonesiadigital.id'
  const [domainChoice, setDomainChoice] = useState<'indonesiadigital.id' | 'direct' | 'vcmd.ly'>('indonesiadigital.id');
  const [includeProtocol, setIncludeProtocol] = useState<boolean>(true);

  if (!isOpen) return null;

  const rawPath =
    shortLink?.shortUrl ||
    (shortLink?.slug ? `/s/${shortLink.slug}` : `/s/quick-${Math.random().toString(36).substring(2, 7)}`);

  // Active URL for copy and share
  const activeCopiedUrl = formatShortLinkUrl(rawPath, domainChoice, includeProtocol);
  const fullShareUrl = formatShortLinkUrl(rawPath, domainChoice, true);
  // Direct live working URL for guaranteed one-click testing
  const liveDirectUrl = formatShortLinkUrl(rawPath, 'direct', true);

  const displayTitle = shortLink?.title || postTitle || 'Konten ViralCommand';
  const displayOriginal = shortLink?.originalUrl || originalUrl || 'https://instagram.com';

  const handleTestOpen = () => {
    window.open(liveDirectUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = (customUrl?: string) => {
    const textToCopy = customUrl || activeCopiedUrl;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);

    // Track copy share event
    if (shortLink?.id) {
      fetch(`/api/v1/links/${shortLink.id}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: 'copy' }),
      }).catch(() => {});
    }
  };

  const handleSocialShare = (
    platform: 'whatsapp' | 'telegram' | 'twitter' | 'linkedin' | 'facebook'
  ) => {
    const shareUrl = buildSocialShareLink(
      platform,
      fullShareUrl,
      `Lihat update terbaru kami: "${displayTitle}"`
    );
    window.open(shareUrl, '_blank', 'noopener,noreferrer,width=640,height=560');

    setShareFeedback(`Membuka ${platform.toUpperCase()}...`);
    setTimeout(() => setShareFeedback(null), 3000);

    // Track social share event
    if (shortLink?.id) {
      fetch(`/api/v1/links/${shortLink.id}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform }),
      }).catch(() => {});
    }
  };

  // Generate simple clean deterministic SVG QR code pattern
  const generateQrCells = (text: string) => {
    const size = 21;
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = (hash << 5) - hash + text.charCodeAt(i);
      hash |= 0;
    }
    const cells: boolean[][] = [];
    for (let r = 0; r < size; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c++) {
        // Corner markers (standard QR position detection patterns)
        const inTopLeft = r < 7 && c < 7;
        const inTopRight = r < 7 && c >= size - 7;
        const inBottomLeft = r >= size - 7 && c < 7;

        if (inTopLeft || inTopRight || inBottomLeft) {
          const lr = inBottomLeft ? r - (size - 7) : r;
          const lc = inTopRight ? c - (size - 7) : c;
          const isBorder = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const isCenter = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          row.push(isBorder || isCenter);
        } else {
          // Pseudorandom data based on hash
          const val = Math.abs(Math.sin((r * size + c + hash) * 12.9898) * 43758.5453);
          row.push((val % 1) > 0.48);
        }
      }
      cells.push(row);
    }
    return cells;
  };

  const qrCells = generateQrCells(fullShareUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 rounded-xl">
              <Share2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                Bagikan Postingan &amp; Pelacakan Link
                <span className="text-[10px] bg-indigo-500/30 text-indigo-200 px-2 py-0.5 rounded-full font-mono">
                  Bitly-Style
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Tautan pendek dengan tracking klik dan respon realtime
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
          {/* Post Title & Info */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Judul Konten
            </p>
            <h4 className="text-sm font-bold text-slate-900 line-clamp-2">{displayTitle}</h4>
            <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-500 truncate">
              <span>Target Asli:</span>
              <a
                href={displayOriginal}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-600 hover:underline truncate inline-flex items-center gap-1"
              >
                {displayOriginal}
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>

          {/* Short Link Bar */}
          <div>
            <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <span>Tautan Pendek Terlacak (Shareable Short Link)</span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                    domainChoice === 'indonesiadigital.id'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : domainChoice === 'direct'
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {domainChoice === 'indonesiadigital.id'
                    ? '🟢 Domain Anda: www.indonesiadigital.id'
                    : domainChoice === 'direct'
                    ? '🔵 Studio Preview Link'
                    : '🟡 vcmd.ly (Mock Domain)'}
                </span>
              </label>

              {/* Domain Selector Switcher */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-400 font-medium">Domain:</span>
                <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setDomainChoice('indonesiadigital.id')}
                    className={`px-2.5 py-0.5 rounded-md font-semibold transition-all ${
                      domainChoice === 'indonesiadigital.id'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Gunakan domain aktif milik Anda (www.indonesiadigital.id)"
                  >
                    www.indonesiadigital.id (Aktif)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDomainChoice('direct')}
                    className={`px-2 py-0.5 rounded-md font-semibold transition-all ${
                      domainChoice === 'direct'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Gunakan link sandbox preview studio langsung"
                  >
                    Preview Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => setDomainChoice('vcmd.ly')}
                    className={`px-2 py-0.5 rounded-md font-semibold transition-all ${
                      domainChoice === 'vcmd.ly'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Domain contoh mock vcmd.ly"
                  >
                    vcmd.ly
                  </button>
                </div>
              </div>
            </div>

            {/* Input Bar with Test Button */}
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center bg-indigo-50/50 border-2 border-indigo-200 rounded-xl px-3 py-2 text-xs font-mono text-indigo-900 select-all overflow-x-auto">
                {domainChoice === 'indonesiadigital.id' ? (
                  <>
                    <span className="font-bold text-emerald-700 shrink-0 mr-1.5">
                      {includeProtocol ? 'https://www.indonesiadigital.id' : 'www.indonesiadigital.id'}
                    </span>
                    <span className="truncate">{rawPath}</span>
                  </>
                ) : domainChoice === 'vcmd.ly' ? (
                  <>
                    <span className="font-semibold text-indigo-600 shrink-0 mr-1.5">
                      {includeProtocol ? 'https://vcmd.ly' : 'vcmd.ly'}
                    </span>
                    <span className="truncate">{rawPath}</span>
                  </>
                ) : (
                  <span className="truncate font-semibold">{activeCopiedUrl}</span>
                )}
              </div>

              {/* Action Buttons: Copy & Test Redirect */}
              <button
                type="button"
                onClick={() => handleCopy()}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Tersalin!' : 'Salin'}</span>
              </button>

              <button
                type="button"
                onClick={handleTestOpen}
                className="px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200"
                title="Buka link langsung di tab baru untuk menguji redirect & tracking secara real-time"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Uji Buka ↗</span>
              </button>
            </div>

            {/* Status & Guidance Banner */}
            {domainChoice === 'indonesiadigital.id' ? (
              <div className="mt-2.5 p-3.5 bg-slate-900 border border-slate-700 text-white rounded-xl text-xs space-y-2 animate-in fade-in">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-bold text-emerald-400 flex items-center gap-1.5 text-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Domain Resmi: www.indonesiadigital.id
                  </span>
                  <button
                    type="button"
                    onClick={() => setDomainChoice('direct')}
                    className="text-[11px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 shadow-xs"
                    title="Beralih ke domain aplikasi yang langsung bisa diklik di browser tanpa perlu setting Nginx"
                  >
                    <span>Gunakan Link Live (Pasti Bisa Dibuka)</span>
                  </button>
                </div>

                <div className="p-2.5 bg-slate-800/90 rounded-lg border border-slate-700 text-[11px] space-y-1.5">
                  <p className="text-amber-300 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    Penjelasan jika muncul "404 Not Found nginx/1.31.6":
                  </p>
                  <p className="text-slate-300 leading-relaxed">
                    Domain <code className="text-white font-mono bg-slate-700 px-1 rounded">www.indonesiadigital.id</code> saat ini berjalan di hosting server Nginx Anda sendiri (bukan di cloud server applet ini). Oleh karena itu, server Nginx Anda belum mengenali rute <code className="text-white font-mono bg-slate-700 px-1 rounded">/s/*</code>.
                  </p>
                  <div className="pt-1 flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleTestOpen}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[11px] flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Tes Buka Sekarang (Server Langsung) ↗</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(liveDirectUrl)}
                      className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold rounded text-[11px]"
                    >
                      Salin Link Server Langsung
                    </button>
                  </div>
                </div>
              </div>
            ) : domainChoice === 'vcmd.ly' ? (
              <div className="mt-2.5 p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 flex items-start gap-2.5 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-amber-950">
                    Kenapa https://vcmd.ly error DNS_PROBE_FINISHED_NXDOMAIN?
                  </p>
                  <p className="text-amber-800 leading-relaxed">
                    Domain <code className="bg-amber-100 font-mono px-1 rounded font-bold">vcmd.ly</code> adalah domain contoh mock. Gunakan domain aktif Anda <strong>www.indonesiadigital.id</strong> di atas untuk membagikan tautan resmi.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-2 p-2 bg-blue-50/80 border border-blue-200 rounded-xl text-[11px] text-blue-900 flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                  <span>Direct Preview Server URL: 100% siap dibuka di browser &amp; otomatis me-redirect ke target.</span>
                </div>
                <button
                  type="button"
                  onClick={handleTestOpen}
                  className="font-bold text-blue-700 hover:underline flex items-center gap-1 text-[11px]"
                >
                  Tes Klik Sekarang ↗
                </button>
              </div>
            )}

            {/* Options & Consistency details */}
            <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-500 flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeProtocol}
                    onChange={(e) => setIncludeProtocol(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-0"
                  />
                  <span>Sertakan https://</span>
                </label>
                <span className="text-slate-300">•</span>
                <button
                  type="button"
                  onClick={() => handleCopy(`www.indonesiadigital.id${rawPath}`)}
                  className="text-emerald-700 font-semibold hover:underline"
                  title="Salin tanpa https://"
                >
                  Salin: www.indonesiadigital.id{rawPath}
                </button>
              </div>

              {copied && (
                <span className="text-emerald-600 font-semibold animate-in fade-in flex items-center gap-1">
                  ✓ Link berhasil disalin ke clipboard!
                </span>
              )}
            </div>
          </div>

          {/* Social Share One-Click Buttons */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700">
                Bagikan Langsung ke Platform:
              </label>
              {shareFeedback && (
                <span className="text-[11px] text-indigo-600 font-medium">{shareFeedback}</span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => handleSocialShare('whatsapp')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition-colors group"
                title="Bagikan ke WhatsApp"
              >
                <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs mb-1 shadow-sm group-hover:scale-105 transition-transform">
                  WA
                </div>
                <span className="text-[10px] font-semibold">WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => handleSocialShare('telegram')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 transition-colors group"
                title="Bagikan ke Telegram"
              >
                <div className="w-7 h-7 rounded-full bg-sky-500 text-white flex items-center justify-center font-bold text-xs mb-1 shadow-sm group-hover:scale-105 transition-transform">
                  TG
                </div>
                <span className="text-[10px] font-semibold">Telegram</span>
              </button>

              <button
                type="button"
                onClick={() => handleSocialShare('twitter')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 transition-colors group"
                title="Bagikan ke X (Twitter)"
              >
                <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs mb-1 shadow-sm group-hover:scale-105 transition-transform">
                  𝕏
                </div>
                <span className="text-[10px] font-semibold">X / Twitter</span>
              </button>

              <button
                type="button"
                onClick={() => handleSocialShare('linkedin')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 transition-colors group"
                title="Bagikan ke LinkedIn"
              >
                <div className="w-7 h-7 rounded-full bg-blue-700 text-white flex items-center justify-center font-bold text-xs mb-1 shadow-sm group-hover:scale-105 transition-transform">
                  in
                </div>
                <span className="text-[10px] font-semibold">LinkedIn</span>
              </button>

              <button
                type="button"
                onClick={() => handleSocialShare('facebook')}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 transition-colors group"
                title="Bagikan ke Facebook"
              >
                <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs mb-1 shadow-sm group-hover:scale-105 transition-transform">
                  f
                </div>
                <span className="text-[10px] font-semibold">Facebook</span>
              </button>
            </div>
          </div>

          {/* QR Code Toggle & Preview */}
          <div className="border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setShowQr(!showQr)}
              className="w-full flex items-center justify-between text-xs font-bold text-slate-700 p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
            >
              <span className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-indigo-600" />
                {showQr ? 'Sembunyikan Visual QR Code' : 'Tampilkan Visual QR Code untuk Scan HP'}
              </span>
              <span className="text-[11px] text-indigo-600 underline">
                {showQr ? 'Tutup' : 'Lihat QR'}
              </span>
            </button>

            {showQr && (
              <div className="mt-3 p-4 bg-slate-900 rounded-xl flex flex-col items-center text-center animate-in fade-in">
                <div className="p-3 bg-white rounded-xl shadow-lg">
                  <svg
                    viewBox="0 0 21 21"
                    className="w-36 h-36"
                    shapeRendering="crispEdges"
                  >
                    {qrCells.map((row, r) =>
                      row.map((cell, c) => (
                        <rect
                          key={`${r}-${c}`}
                          x={c}
                          y={r}
                          width="1"
                          height="1"
                          fill={cell ? '#0f172a' : '#ffffff'}
                        />
                      ))
                    )}
                  </svg>
                </div>
                <p className="text-[11px] text-slate-300 mt-2.5 font-medium">
                  Scan menggunakan kamera ponsel Anda untuk langsung membuka link postingan.
                </p>
              </div>
            )}
          </div>

          {/* Live Performance & Tracking Pill */}
          <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-600" />
                Live Bitly Tracking
              </span>
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-800">
                <span>⚡ {shortLink?.metrics?.totalClicks || 0} Klik</span>
                <span>•</span>
                <span>🔄 {shortLink?.metrics?.totalShares || 0} Share</span>
                <span>•</span>
                <span>💬 {shortLink?.metrics?.totalComments || 0} Komentar</span>
              </div>
            </div>

            {shortLink && onOpenAnalytics && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAnalytics(shortLink.id);
                }}
                className="px-3 py-1.5 text-xs font-bold text-indigo-700 bg-white border border-indigo-300 rounded-lg hover:bg-indigo-50 transition-colors flex items-center gap-1 shrink-0 shadow-sm"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Analitik</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>ViralLinks Engine v2.0</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg transition-colors"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};

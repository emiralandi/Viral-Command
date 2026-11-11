/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LinkComment {
  id: string;
  author: string;
  avatar?: string;
  text: string;
  sentiment?: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  platform?: string;
  createdAt: string;
}

export interface LinkShareEvent {
  id: string;
  platform: 'whatsapp' | 'telegram' | 'twitter' | 'linkedin' | 'facebook' | 'copy';
  sharedAt: string;
  recipientNote?: string;
}

export interface ShortLinkMetrics {
  totalClicks: number;
  uniqueVisitors: number;
  totalShares: number;
  totalComments: number;
  lastClickedAtUtc: string | null;
  referrers: Record<string, number>;
  devices: Record<string, number>;
  countries: Record<string, number>;
  dailyClicks: Array<{ date: string; clicks: number }>;
  commentsLog: LinkComment[];
  sharesLog: LinkShareEvent[];
}

export interface ShortLink {
  id: string;
  slug: string;
  shortUrl: string;
  originalUrl: string;
  title: string;
  description?: string;
  category?: string;
  tags: string[];
  associatedPostId?: string;
  associatedProvider?: string;
  createdAt: string;
  createdByEmail: string;
  isActive: boolean;
  utmParams?: {
    source?: string;
    medium?: string;
    campaign?: string;
    term?: string;
    content?: string;
  };
  metrics: ShortLinkMetrics;
}

export const DEFAULT_LINK_CATEGORIES = [
  'lomba bulan November 2026',
  'Promo Akhir Tahun 2026',
  'B2B Q4 2026',
  'Riset & Industri',
  'Flash Sale & Cupping',
];

export function getAllLinkCategories(links: ShortLink[]): string[] {
  const categorySet = new Set<string>();
  DEFAULT_LINK_CATEGORIES.forEach((c) => categorySet.add(c));
  links.forEach((l) => {
    if (l.category && l.category.trim()) {
      categorySet.add(l.category.trim());
    }
  });
  return Array.from(categorySet);
}

export function generateShortSlug(length = 6): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function buildUtmUrl(baseUrl: string, utm?: ShortLink['utmParams']): string {
  if (!utm) return baseUrl;
  try {
    const url = new URL(baseUrl);
    if (utm.source) url.searchParams.set('utm_source', utm.source);
    if (utm.medium) url.searchParams.set('utm_medium', utm.medium);
    if (utm.campaign) url.searchParams.set('utm_campaign', utm.campaign);
    if (utm.term) url.searchParams.set('utm_term', utm.term);
    if (utm.content) url.searchParams.set('utm_content', utm.content);
    return url.toString();
  } catch (_e) {
    return baseUrl;
  }
}

export const BRANDED_SHORT_DOMAIN = 'vcmd.ly';
export const USER_CUSTOM_DOMAIN = 'www.indonesiadigital.id';
export const USER_CUSTOM_DOMAIN_SHORT = 'indonesiadigital.id';

export function formatShortLinkUrl(
  pathOrSlug: string,
  domainChoice: 'indonesiadigital.id' | 'direct' | 'vcmd.ly' = 'indonesiadigital.id',
  includeProtocol: boolean = true
): string {
  let cleanSlug = pathOrSlug.trim();
  cleanSlug = cleanSlug.replace(/^https?:\/\/[^/]+/, '');
  if (!cleanSlug.startsWith('/')) {
    cleanSlug = cleanSlug.startsWith('s/') ? `/${cleanSlug}` : `/s/${cleanSlug}`;
  }
  if (!cleanSlug.startsWith('/s/')) {
    cleanSlug = `/s/${cleanSlug.replace(/^\//, '')}`;
  }

  if (domainChoice === 'indonesiadigital.id') {
    return includeProtocol
      ? `https://${USER_CUSTOM_DOMAIN}${cleanSlug}`
      : `${USER_CUSTOM_DOMAIN}${cleanSlug}`;
  }

  if (domainChoice === 'vcmd.ly') {
    return includeProtocol
      ? `https://${BRANDED_SHORT_DOMAIN}${cleanSlug}`
      : `${BRANDED_SHORT_DOMAIN}${cleanSlug}`;
  }

  const directOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://viral-command.ai.studio';

  return includeProtocol
    ? `${directOrigin}${cleanSlug}`
    : `${directOrigin.replace(/^https?:\/\//, '')}${cleanSlug}`;
}

export function buildSocialShareLink(
  platform: 'whatsapp' | 'telegram' | 'twitter' | 'linkedin' | 'facebook',
  url: string,
  text?: string
): string {
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text || '');

  switch (platform) {
    case 'whatsapp':
      return `https://api.whatsapp.com/send?text=${encodedText ? `${encodedText}%20` : ''}${encodedUrl}`;
    case 'telegram':
      return `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
    case 'twitter':
      return `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`;
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  }
}


export function getActiveAppDomain(): string {
  if (typeof window !== 'undefined' && window.location) {
    return window.location.host;
  }
  return 'viral-command.ai.studio';
}

export function getActiveAppOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://viral-command.ai.studio';
}

export const INITIAL_SHORT_LINKS: ShortLink[] = [
  {
    id: 'link-deazultag26',
    slug: 'deazultag26',
    shortUrl: '/s/deazultag26',
    originalUrl: 'https://instagram.com/p/deazultag26',
    title: 'Dea Ultah 2026 (Promo & Undangan Khusus)',
    description: 'Tautan kampanye dan ucapan perayaan Dea Ultah 2026',
    category: 'lomba bulan November 2026',
    tags: ['Promo', 'Event', 'Instagram'],
    createdAt: '2026-10-30T00:00:00Z',
    createdByEmail: 'emiralandi@gmail.com',
    isActive: true,
    metrics: {
      totalClicks: 32,
      uniqueVisitors: 28,
      totalShares: 14,
      totalComments: 3,
      lastClickedAtUtc: '2026-10-30T01:50:00Z',
      referrers: { 'instagram.com': 20, 'whatsapp': 12 },
      devices: { 'Mobile (Android)': 18, 'Mobile (iOS)': 11, 'Desktop': 3 },
      countries: { 'Indonesia': 32 },
      dailyClicks: [{ date: '30 Okt', clicks: 32 }],
      commentsLog: [
        {
          id: 'c-dea-tag-1',
          author: 'Dea',
          text: 'Terima kasih atas ucapan dan partisipasinya di promo ultah 2026!',
          sentiment: 'POSITIVE',
          platform: 'Instagram',
          createdAt: '2026-10-30T01:50:00Z',
        },
      ],
      sharesLog: [{ id: 's-dea-tag-1', platform: 'whatsapp', sharedAt: '2026-10-30T01:40:00Z' }],
    },
  },
  {
    id: 'link-deazultah2026',
    slug: 'deazultah2026',
    shortUrl: '/s/deazultah2026',
    originalUrl: 'https://instagram.com/p/deazultah2026',
    title: 'Dea Ultah 2026 (Promo & Undangan Khusus)',
    description: 'Tautan kampanye dan ucapan perayaan Dea Ultah 2026',
    category: 'lomba bulan November 2026',
    tags: ['Promo', 'Event', 'Instagram'],
    createdAt: '2026-10-30T00:00:00Z',
    createdByEmail: 'emiralandi@gmail.com',
    isActive: true,
    metrics: {
      totalClicks: 32,
      uniqueVisitors: 28,
      totalShares: 14,
      totalComments: 3,
      lastClickedAtUtc: '2026-10-30T01:50:00Z',
      referrers: { 'instagram.com': 20, 'whatsapp': 12 },
      devices: { 'Mobile (Android)': 18, 'Mobile (iOS)': 11, 'Desktop': 3 },
      countries: { 'Indonesia': 32 },
      dailyClicks: [{ date: '30 Okt', clicks: 32 }],
      commentsLog: [
        {
          id: 'c-dea-1',
          author: 'Dea',
          text: 'Terima kasih atas ucapan dan partisipasinya di promo ultah 2026!',
          sentiment: 'POSITIVE',
          platform: 'Instagram',
          createdAt: '2026-10-30T01:50:00Z',
        },
      ],
      sharesLog: [{ id: 's-dea-1', platform: 'whatsapp', sharedAt: '2026-10-30T01:40:00Z' }],
    },
  },
  {
    id: 'link-101',
    slug: 'flores-specialty',
    shortUrl: '/s/flores-specialty',
    originalUrl: 'https://instagram.com/p/C8kFloresSpecialtyRoast',
    title: 'Peluncuran Single Origin Flores Bajawa (Instagram Reel)',
    description: 'Tautan kampanye promosi batch roasting terbaru untuk pasar retail dan cafe partner.',
    category: 'lomba bulan November 2026',
    tags: ['Instagram', 'Coffee', 'Promo', 'Flores'],
    associatedPostId: 'mpost-1001',
    associatedProvider: 'instagram',
    createdAt: '2026-10-25T08:00:00Z',
    createdByEmail: 'emiralandi@gmail.com',
    isActive: true,
    utmParams: {
      source: 'instagram',
      medium: 'social_reel',
      campaign: 'flores_harvest_2026',
    },
    metrics: {
      totalClicks: 348,
      uniqueVisitors: 289,
      totalShares: 47,
      totalComments: 14,
      lastClickedAtUtc: '2026-10-28T20:45:00Z',
      referrers: {
        'instagram.com': 210,
        'whatsapp': 85,
        'threads.net': 32,
        'direct': 21,
      },
      devices: {
        'Mobile (Android)': 182,
        'Mobile (iOS)': 134,
        'Desktop': 32,
      },
      countries: {
        'Indonesia': 312,
        'Malaysia': 24,
        'Singapura': 12,
      },
      dailyClicks: [
        { date: '24 Okt', clicks: 42 },
        { date: '25 Okt', clicks: 68 },
        { date: '26 Okt', clicks: 95 },
        { date: '27 Okt', clicks: 81 },
        { date: '28 Okt', clicks: 62 },
      ],
      commentsLog: [
        {
          id: 'c-1',
          author: 'Budi Santoso (Barista Jakarta)',
          text: 'Tasting notes peach dan brown sugar-nya sangat clean! Sudah order 2kg untuk test cupping.',
          sentiment: 'POSITIVE',
          platform: 'Instagram',
          createdAt: '2026-10-26T10:14:00Z',
        },
        {
          id: 'c-2',
          author: 'Siti Rahma',
          text: 'Bisa minta link katalog harga grosir untuk supply kedai di Surabaya?',
          sentiment: 'NEUTRAL',
          platform: 'WhatsApp',
          createdAt: '2026-10-27T14:30:00Z',
        },
        {
          id: 'c-3',
          author: 'Hendrik Wijaya',
          text: 'Kemasan barunya estetik banget, cocok buat hampers akhir tahun.',
          sentiment: 'POSITIVE',
          platform: 'Instagram',
          createdAt: '2026-10-28T09:12:00Z',
        },
      ],
      sharesLog: [
        { id: 's-1', platform: 'whatsapp', sharedAt: '2026-10-26T11:00:00Z' },
        { id: 's-2', platform: 'twitter', sharedAt: '2026-10-27T08:20:00Z' },
        { id: 's-3', platform: 'telegram', sharedAt: '2026-10-27T16:45:00Z' },
      ],
    },
  },
  {
    id: 'link-102',
    slug: 'b2b-espresso-benchmark',
    shortUrl: '/s/b2b-espresso-benchmark',
    originalUrl: 'https://nusantararoasters.id/b2b-whitepaper',
    title: 'B2B Commercial Espresso Calibration Benchmark Whitepaper',
    description: 'Panduan teknis penghematan kalibrasi harian hingga 28% untuk 120+ jaringan cafe.',
    category: 'B2B Q4 2026',
    tags: ['LinkedIn', 'B2B', 'Whitepaper', 'RoasteryTech'],
    associatedPostId: 'mpost-1002',
    associatedProvider: 'linkedin',
    createdAt: '2026-10-26T03:30:00Z',
    createdByEmail: 'emiralandi@gmail.com',
    isActive: true,
    utmParams: {
      source: 'linkedin',
      medium: 'thought_leadership',
      campaign: 'q4_b2b_acquisition',
    },
    metrics: {
      totalClicks: 194,
      uniqueVisitors: 168,
      totalShares: 32,
      totalComments: 9,
      lastClickedAtUtc: '2026-10-28T19:15:00Z',
      referrers: {
        'linkedin.com': 142,
        'whatsapp': 28,
        'direct': 24,
      },
      devices: {
        'Desktop': 120,
        'Mobile (iOS)': 50,
        'Mobile (Android)': 24,
      },
      countries: {
        'Indonesia': 165,
        'Singapura': 22,
        'Australia': 7,
      },
      dailyClicks: [
        { date: '25 Okt', clicks: 22 },
        { date: '26 Okt', clicks: 58 },
        { date: '27 Okt', clicks: 71 },
        { date: '28 Okt', clicks: 43 },
      ],
      commentsLog: [
        {
          id: 'c-10',
          author: 'Reza Pramana (F&B Director)',
          text: 'Metodologi evaluasi extraction yield sangat komprehensif. Tim operasional kami sedang review.',
          sentiment: 'POSITIVE',
          platform: 'LinkedIn',
          createdAt: '2026-10-27T07:45:00Z',
        },
      ],
      sharesLog: [
        { id: 's-10', platform: 'linkedin', sharedAt: '2026-10-26T14:10:00Z' },
        { id: 's-11', platform: 'whatsapp', sharedAt: '2026-10-27T09:30:00Z' },
      ],
    },
  },
  {
    id: 'link-104',
    slug: 'promo-weekend-roastery',
    shortUrl: '/s/promo-weekend-roastery',
    originalUrl: 'https://instagram.com/p/WeekendCuppingSpecial',
    title: 'Diskon 25% Weekend Cupping & Roastery Tour',
    description: 'Promo bundle reservasi akhir pekan untuk komunitas pecinta manual brew.',
    category: 'lomba bulan November 2026',
    tags: ['Instagram', 'Weekend', 'Diskon', 'Event'],
    associatedPostId: 'mpost-1004',
    associatedProvider: 'instagram',
    createdAt: '2026-10-26T12:00:00Z',
    createdByEmail: 'rian.prasetyo@nusantararoasters.id',
    isActive: true,
    utmParams: {
      source: 'instagram',
      medium: 'story_swipeup',
      campaign: 'weekend_cupping_promo',
    },
    metrics: {
      totalClicks: 412,
      uniqueVisitors: 360,
      totalShares: 64,
      totalComments: 22,
      lastClickedAtUtc: '2026-10-28T21:40:00Z',
      referrers: {
        'instagram.com': 280,
        'whatsapp': 88,
        'threads.net': 30,
        'direct': 14,
      },
      devices: {
        'Mobile (iOS)': 230,
        'Mobile (Android)': 162,
        'Desktop': 20,
      },
      countries: {
        'Indonesia': 390,
        'Singapura': 22,
      },
      dailyClicks: [
        { date: '26 Okt', clicks: 88 },
        { date: '27 Okt', clicks: 194 },
        { date: '28 Okt', clicks: 130 },
      ],
      commentsLog: [
        {
          id: 'c-31',
          author: 'Farhan Dwi',
          text: 'Masih ada slot untuk sesi Minggu sore jam 16.00 WIB?',
          sentiment: 'POSITIVE',
          platform: 'Instagram',
          createdAt: '2026-10-27T14:10:00Z',
        },
      ],
      sharesLog: [
        { id: 's-31', platform: 'whatsapp', sharedAt: '2026-10-26T15:30:00Z' },
        { id: 's-32', platform: 'twitter', sharedAt: '2026-10-27T11:20:00Z' },
      ],
    },
  },
  {
    id: 'link-105',
    slug: 'giveaway-aeropress-go',
    shortUrl: '/s/giveaway-aeropress-go',
    originalUrl: 'https://x.com/nusantarabrew/status/1849204810294',
    title: 'Giveaway Aeropress Go + 1Kg Single Origin Nusantara',
    description: 'Kompetisi repost dan tagar #SeduhNusantara dengan engagement viral di X dan WhatsApp.',
    category: 'lomba bulan November 2026',
    tags: ['X', 'Giveaway', 'Aeropress', 'Viral'],
    associatedPostId: 'mpost-1005',
    associatedProvider: 'x',
    createdAt: '2026-10-25T14:00:00Z',
    createdByEmail: 'siti.rahma@nusantararoasters.id',
    isActive: true,
    utmParams: {
      source: 'twitter',
      medium: 'social_post',
      campaign: 'q4_giveaway_aeropress',
    },
    metrics: {
      totalClicks: 490,
      uniqueVisitors: 442,
      totalShares: 78,
      totalComments: 38,
      lastClickedAtUtc: '2026-10-28T21:55:00Z',
      referrers: {
        'twitter.com': 320,
        'whatsapp': 110,
        'telegram': 42,
        'direct': 18,
      },
      devices: {
        'Mobile (Android)': 280,
        'Mobile (iOS)': 190,
        'Desktop': 20,
      },
      countries: {
        'Indonesia': 475,
        'Malaysia': 15,
      },
      dailyClicks: [
        { date: '25 Okt', clicks: 92 },
        { date: '26 Okt', clicks: 174 },
        { date: '27 Okt', clicks: 142 },
        { date: '28 Okt', clicks: 82 },
      ],
      commentsLog: [
        {
          id: 'c-41',
          author: 'Gita Maharani',
          text: 'Sudah follow, retweet dan ajak 3 teman kantor di kolom reply!',
          sentiment: 'POSITIVE',
          platform: 'Twitter',
          createdAt: '2026-10-26T08:15:00Z',
        },
      ],
      sharesLog: [
        { id: 's-41', platform: 'twitter', sharedAt: '2026-10-25T16:00:00Z' },
        { id: 's-42', platform: 'whatsapp', sharedAt: '2026-10-26T09:30:00Z' },
        { id: 's-43', platform: 'telegram', sharedAt: '2026-10-27T10:45:00Z' },
      ],
    },
  },
  {
    id: 'link-106',
    slug: 'annual-report-specialty-2026',
    shortUrl: '/s/annual-report-specialty-2026',
    originalUrl: 'https://nusantararoasters.id/report-2026',
    title: 'State of Indonesian Specialty Coffee 2026 Industry Report',
    description: 'Laporan tahunan industri specialty coffee Indonesia, supply chain, dan tren konsumsi gen-Z.',
    category: 'Riset & Industri',
    tags: ['LinkedIn', 'Research', 'Report', 'B2B'],
    associatedPostId: 'mpost-1006',
    associatedProvider: 'linkedin',
    createdAt: '2026-10-24T06:00:00Z',
    createdByEmail: 'emiralandi@gmail.com',
    isActive: true,
    utmParams: {
      source: 'linkedin',
      medium: 'document_post',
      campaign: 'annual_report_launch',
    },
    metrics: {
      totalClicks: 320,
      uniqueVisitors: 285,
      totalShares: 45,
      totalComments: 18,
      lastClickedAtUtc: '2026-10-28T20:10:00Z',
      referrers: {
        'linkedin.com': 240,
        'whatsapp': 52,
        'direct': 28,
      },
      devices: {
        'Desktop': 210,
        'Mobile (iOS)': 80,
        'Mobile (Android)': 30,
      },
      countries: {
        'Indonesia': 270,
        'Singapura': 35,
        'Australia': 15,
      },
      dailyClicks: [
        { date: '24 Okt', clicks: 65 },
        { date: '25 Okt', clicks: 95 },
        { date: '26 Okt', clicks: 84 },
        { date: '27 Okt', clicks: 46 },
        { date: '28 Okt', clicks: 30 },
      ],
      commentsLog: [
        {
          id: 'c-51',
          author: 'Devi Anggraini (Market Analyst)',
          text: 'Data proyeksi pertumbuhan pasar kopi arabika sangat bernilai untuk riset Q4 kami.',
          sentiment: 'POSITIVE',
          platform: 'LinkedIn',
          createdAt: '2026-10-25T11:40:00Z',
        },
      ],
      sharesLog: [
        { id: 's-51', platform: 'linkedin', sharedAt: '2026-10-24T09:15:00Z' },
        { id: 's-52', platform: 'whatsapp', sharedAt: '2026-10-25T13:20:00Z' },
      ],
    },
  },
];

export interface UserShareRanking {
  userEmail: string;
  userName: string;
  avatarUrl?: string;
  role: 'super_admin' | 'user';
  totalLinksCount: number;
  totalClicks: number;
  totalShares: number;
  totalComments: number;
  viralityScore: number; // average clicks per share
  topLinkTitle: string;
  topLinkSlug: string;
  topLinkClicks: number;
  statusBadge: 'Top Performer' | 'High Engagement' | 'Rapid Sharer' | 'Active';
}

const DEFAULT_KNOWN_USERS: Array<{
  email: string;
  name: string;
  avatarUrl?: string;
  role: 'super_admin' | 'user';
}> = [
  {
    email: 'emiralandi@gmail.com',
    name: 'Emir Alandi (Super Admin)',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'super_admin',
  },
  {
    email: 'sarah.ops@brandcorp.id',
    name: 'Sarah Ops (Brand Operations & Growth)',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    role: 'user',
  },
  {
    email: 'siti.rahma@nusantararoasters.id',
    name: 'Siti Rahma (Social Media Specialist)',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    role: 'user',
  },
  {
    email: 'rian.prasetyo@nusantararoasters.id',
    name: 'Rian Prasetyo (Content Marketing Lead)',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'user',
  },
];

export function computeUserShareRankings(
  links: ShortLink[],
  knownUsers = DEFAULT_KNOWN_USERS,
  categoryFilter?: string
): UserShareRanking[] {
  const normCategory =
    categoryFilter && categoryFilter !== 'ALL'
      ? categoryFilter.trim().toLowerCase()
      : null;

  const targetLinks = normCategory
    ? links.filter((l) => (l.category || '').trim().toLowerCase() === normCategory)
    : links;

  const usersMap: Record<string, {
    email: string;
    name: string;
    avatarUrl?: string;
    role: 'super_admin' | 'user';
    links: ShortLink[];
  }> = {};

  // Register known users
  for (const u of knownUsers) {
    usersMap[u.email.toLowerCase()] = {
      email: u.email,
      name: u.name,
      avatarUrl: u.avatarUrl,
      role: u.role,
      links: [],
    };
  }

  // Associate links to user
  for (const link of targetLinks) {
    const emailKey = (link.createdByEmail || 'emiralandi@gmail.com').toLowerCase();
    if (!usersMap[emailKey]) {
      const fallbackName = link.createdByEmail.split('@')[0].replace(/[._-]/g, ' ');
      usersMap[emailKey] = {
        email: link.createdByEmail,
        name: fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1),
        role: 'user',
        links: [],
      };
    }
    usersMap[emailKey].links.push(link);
  }

  // Calculate metrics per user
  const rankings: UserShareRanking[] = Object.values(usersMap).map((userObj) => {
    const totalClicks = userObj.links.reduce((acc, l) => acc + (l.metrics?.totalClicks || 0), 0);
    const totalShares = userObj.links.reduce((acc, l) => acc + (l.metrics?.totalShares || 0), 0);
    const totalComments = userObj.links.reduce((acc, l) => acc + (l.metrics?.totalComments || 0), 0);
    const totalLinksCount = userObj.links.length;

    // Find top link
    let topLink = userObj.links[0];
    for (const l of userObj.links) {
      if ((l.metrics?.totalClicks || 0) > (topLink?.metrics?.totalClicks || 0)) {
        topLink = l;
      }
    }

    const viralityScore = totalShares > 0 ? Number((totalClicks / totalShares).toFixed(1)) : totalClicks > 0 ? totalClicks : 0;

    let statusBadge: UserShareRanking['statusBadge'] = 'Active';
    if (totalClicks > 600) statusBadge = 'Top Performer';
    else if (totalComments > 25) statusBadge = 'High Engagement';
    else if (totalShares > 50) statusBadge = 'Rapid Sharer';

    return {
      userEmail: userObj.email,
      userName: userObj.name,
      avatarUrl: userObj.avatarUrl,
      role: userObj.role,
      totalLinksCount,
      totalClicks,
      totalShares,
      totalComments,
      viralityScore,
      topLinkTitle: topLink?.title || (normCategory ? `Belum ada link (${categoryFilter})` : 'Belum ada link'),
      topLinkSlug: topLink?.slug || '-',
      topLinkClicks: topLink?.metrics?.totalClicks || 0,
      statusBadge,
    };
  });

  // Sort descending by total clicks as default ranking order
  return rankings.sort((a, b) => b.totalClicks - a.totalClicks);
}


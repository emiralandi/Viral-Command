import { SupportedPlatform, EngagementSlot } from '../utils/schedulerEngine';

export interface PlatformConnection {
  platform: SupportedPlatform;
  category: 'Social Network' | 'Blog & Commerce';
  handle: string;
  connected: boolean;
  followers: string;
  tokenExpiresInDays: number;
  oauthLatencySec: number;
  apiProtocol: string;
}

export const INITIAL_PLATFORMS: PlatformConnection[] = [
  // 12 Social Platforms
  {
    platform: 'Instagram',
    category: 'Social Network',
    handle: '@nusantararoasters.id',
    connected: true,
    followers: '148.2K',
    tokenExpiresInDays: 58,
    oauthLatencySec: 18,
    apiProtocol: 'Meta Graph API v21.0 (OAuth 2.0)',
  },
  {
    platform: 'TikTok',
    category: 'Social Network',
    handle: '@nusantararoasters',
    connected: true,
    followers: '312.5K',
    tokenExpiresInDays: 42,
    oauthLatencySec: 22,
    apiProtocol: 'TikTok Display & Content Posting API v2',
  },
  {
    platform: 'LinkedIn',
    category: 'Social Network',
    handle: 'PT Nusantara Roasters Indonesia',
    connected: true,
    followers: '39.4K',
    tokenExpiresInDays: 59,
    oauthLatencySec: 16,
    apiProtocol: 'LinkedIn Marketing Developer API',
  },
  {
    platform: 'X/Twitter',
    category: 'Social Network',
    handle: '@nusantarabrew',
    connected: true,
    followers: '64.8K',
    tokenExpiresInDays: 88,
    oauthLatencySec: 14,
    apiProtocol: 'X API v2 with OAuth 2.0 PKCE',
  },
  {
    platform: 'Facebook',
    category: 'Social Network',
    handle: 'Nusantara Specialty Coffee',
    connected: true,
    followers: '92.1K',
    tokenExpiresInDays: 58,
    oauthLatencySec: 19,
    apiProtocol: 'Meta Pages & Publishing API',
  },
  {
    platform: 'YouTube',
    category: 'Social Network',
    handle: 'Nusantara Coffee Lab',
    connected: true,
    followers: '78.9K',
    tokenExpiresInDays: 30,
    oauthLatencySec: 21,
    apiProtocol: 'YouTube Data API v3 (Google OAuth 2.0)',
  },
  {
    platform: 'Threads',
    category: 'Social Network',
    handle: '@nusantararoasters.id',
    connected: true,
    followers: '44.0K',
    tokenExpiresInDays: 55,
    oauthLatencySec: 15,
    apiProtocol: 'Threads Publishing & Insights API',
  },
  {
    platform: 'Pinterest',
    category: 'Social Network',
    handle: '@nusantaracoffecraft',
    connected: true,
    followers: '21.3K',
    tokenExpiresInDays: 45,
    oauthLatencySec: 20,
    apiProtocol: 'Pinterest REST API v5',
  },
  {
    platform: 'Bluesky',
    category: 'Social Network',
    handle: 'nusantararoasters.bsky.social',
    connected: true,
    followers: '12.6K',
    tokenExpiresInDays: 90,
    oauthLatencySec: 12,
    apiProtocol: 'AT Protocol / OAuth DPoP',
  },
  {
    platform: 'Reddit',
    category: 'Social Network',
    handle: 'u/NusantaraCoffeeOfficial',
    connected: false,
    followers: '8.4K',
    tokenExpiresInDays: 0,
    oauthLatencySec: 24,
    apiProtocol: 'Reddit Data API OAuth2',
  },
  {
    platform: 'Mastodon',
    category: 'Social Network',
    handle: '@nusantara@mastodon.social',
    connected: false,
    followers: '5.1K',
    tokenExpiresInDays: 0,
    oauthLatencySec: 17,
    apiProtocol: 'ActivityPub / Mastodon REST OAuth2',
  },
  {
    platform: 'Vimeo',
    category: 'Social Network',
    handle: 'vimeo.com/nusantaralab',
    connected: false,
    followers: '4.2K',
    tokenExpiresInDays: 0,
    oauthLatencySec: 25,
    apiProtocol: 'Vimeo API v3.4 tus Upload',
  },
  // 4 Blog / Commerce Platforms
  {
    platform: 'Google Business',
    category: 'Blog & Commerce',
    handle: 'Nusantara Flagship Roastery Senopati',
    connected: true,
    followers: '4.9 ★ (1,420 Ulasan)',
    tokenExpiresInDays: 60,
    oauthLatencySec: 19,
    apiProtocol: 'Google Business Profile API v1',
  },
  {
    platform: 'WooCommerce',
    category: 'Blog & Commerce',
    handle: 'store.nusantararoasters.id',
    connected: true,
    followers: '18.4K Pelanggan Aktif',
    tokenExpiresInDays: 120,
    oauthLatencySec: 23,
    apiProtocol: 'WooCommerce REST API v3 + Webhooks',
  },
  {
    platform: 'WordPress',
    category: 'Blog & Commerce',
    handle: 'journal.nusantararoasters.id',
    connected: true,
    followers: '52.0K Pembaca/Bln',
    tokenExpiresInDays: 120,
    oauthLatencySec: 15,
    apiProtocol: 'WordPress Application OAuth 2.0 REST',
  },
  {
    platform: 'Telegram',
    category: 'Blog & Commerce',
    handle: 't.me/NusantaraCoffeeClub',
    connected: true,
    followers: '29.7K Anggota',
    tokenExpiresInDays: 365,
    oauthLatencySec: 11,
    apiProtocol: 'Telegram Bot & Channel MTProto API',
  },
];

export interface ScheduledPostItem {
  id: string;
  dayOfMonth: number; // 1..30 (November 2026 calendar grid)
  time: string;
  title: string;
  content: string;
  platforms: SupportedPlatform[];
  status: 'scheduled' | 'published' | 'queued_evergreen';
  evergreenCategory: string;
  predictedEngagementRate: number;
  aiBestTimeApplied: boolean;
}

export const INITIAL_SCHEDULED_POSTS: ScheduledPostItem[] = [
  {
    id: 'post-101',
    dayOfMonth: 2,
    time: '19:00 WIB',
    title: 'Rilis Single Origin Flores Bajawa Honey Process',
    content:
      'Panen terbaru dari ketinggian 1.500 mdpl Flores Bajawa kini tersedia dalam kemasan 250g & 1kg untuk kemitraan kafe maupun seduh rumahan.',
    platforms: ['Instagram', 'TikTok', 'WooCommerce'],
    status: 'published',
    evergreenCategory: 'Product Launch',
    predictedEngagementRate: 6.4,
    aiBestTimeApplied: true,
  },
  {
    id: 'post-102',
    dayOfMonth: 4,
    time: '09:30 WIB',
    title: 'Studi Kasus B2B: Efisiensi Mesin Espresso Komersial',
    content:
      'Bagaimana 120+ jaringan kedai kopi di Jakarta dan Surabaya menghemat biaya kalibrasi harian hingga 28% menggunakan profil roasting konsisten.',
    platforms: ['LinkedIn', 'WordPress', 'X/Twitter'],
    status: 'scheduled',
    evergreenCategory: 'Thought Leadership',
    predictedEngagementRate: 5.8,
    aiBestTimeApplied: true,
  },
  {
    id: 'post-103',
    dayOfMonth: 5,
    time: '18:30 WIB',
    title: 'Tutorial V60 Rasio 1:15 untuk Karakter Floral Maksimal',
    content:
      'Panduan suhu air 91°C dan teknik tuangan 3 fase agar catatan rasa melati serta gula aren keluar sempurna di cangkir Anda.',
    platforms: ['YouTube', 'Instagram', 'Threads', 'Pinterest'],
    status: 'scheduled',
    evergreenCategory: 'Educational',
    predictedEngagementRate: 7.2,
    aiBestTimeApplied: true,
  },
  {
    id: 'post-104',
    dayOfMonth: 6,
    time: '12:00 WIB',
    title: 'Flash Voucher Komunitas Telegram & Google Business',
    content:
      'Khusus anggota komunitas Telegram dan pengunjung Flagship Roastery Senopati: klaim potongan 20% untuk pembelian kedua biji kopi Gayo Wine.',
    platforms: ['Telegram', 'Google Business', 'Facebook'],
    status: 'queued_evergreen',
    evergreenCategory: 'Community Promo',
    predictedEngagementRate: 5.1,
    aiBestTimeApplied: false,
  },
  {
    id: 'post-105',
    dayOfMonth: 7,
    time: '20:00 WIB',
    title: 'Behind The Roastery: Transparansi Harga Petani Kopi 2026',
    content:
      'Laporan tahunan direct-trade kami: 100% biji kopi dibeli 35% di atas harga komoditas pasar demi keberlanjutan kebun kopi lokal.',
    platforms: ['LinkedIn', 'Bluesky', 'X/Twitter', 'Instagram'],
    status: 'scheduled',
    evergreenCategory: 'Brand Story',
    predictedEngagementRate: 6.9,
    aiBestTimeApplied: true,
  },
];

export const PLATFORM_ENGAGEMENT_SLOTS: Record<string, EngagementSlot[]> = {
  Instagram: [
    { dayName: 'Senin', hour: 12, engagementRate: 4.1, audienceOnlinePct: 68 },
    { dayName: 'Selasa', hour: 18, engagementRate: 5.4, audienceOnlinePct: 79 },
    { dayName: 'Rabu', hour: 19, engagementRate: 6.8, audienceOnlinePct: 91 },
    { dayName: 'Kamis', hour: 20, engagementRate: 6.1, audienceOnlinePct: 84 },
    { dayName: 'Jumat', hour: 17, engagementRate: 5.2, audienceOnlinePct: 76 },
  ],
  LinkedIn: [
    { dayName: 'Senin', hour: 9, engagementRate: 4.3, audienceOnlinePct: 72 },
    { dayName: 'Selasa', hour: 9, engagementRate: 6.2, audienceOnlinePct: 89 },
    { dayName: 'Rabu', hour: 10, engagementRate: 5.7, audienceOnlinePct: 83 },
    { dayName: 'Kamis', hour: 13, engagementRate: 4.9, audienceOnlinePct: 75 },
    { dayName: 'Jumat', hour: 10, engagementRate: 3.8, audienceOnlinePct: 64 },
  ],
  TikTok: [
    { dayName: 'Senin', hour: 19, engagementRate: 5.9, audienceOnlinePct: 81 },
    { dayName: 'Rabu', hour: 20, engagementRate: 7.4, audienceOnlinePct: 93 },
    { dayName: 'Kamis', hour: 21, engagementRate: 7.9, audienceOnlinePct: 95 },
    { dayName: 'Sabtu', hour: 19, engagementRate: 6.8, audienceOnlinePct: 88 },
  ],
  'X/Twitter': [
    { dayName: 'Senin', hour: 8, engagementRate: 4.5, audienceOnlinePct: 77 },
    { dayName: 'Rabu', hour: 12, engagementRate: 5.6, audienceOnlinePct: 86 },
    { dayName: 'Jumat', hour: 16, engagementRate: 4.8, audienceOnlinePct: 79 },
  ],
};

export interface EvergreenQueueItem {
  id: string;
  category: string;
  title: string;
  platforms: SupportedPlatform[];
  cadence: string;
  baselineEngagementRate: number;
  currentEngagementRate: number;
  decayThresholdPct: number;
  recycleCount: number;
  status: 'active' | 'auto_paused';
  lastRecycledAt: string;
}

export const INITIAL_EVERGREEN_QUEUES: EvergreenQueueItem[] = [
  {
    id: 'evq-01',
    category: 'Edukasi Seduh & Kalibrasi',
    title: '5 Kesalahan Umum Menyimpan Biji Kopi Sangrai di Rumah',
    platforms: ['Instagram', 'Threads', 'Pinterest'],
    cadence: 'Setiap Selasa, 19:00 WIB',
    baselineEngagementRate: 6.4,
    currentEngagementRate: 5.8,
    decayThresholdPct: 30,
    recycleCount: 6,
    status: 'active',
    lastRecycledAt: '27 Okt 2026',
  },
  {
    id: 'evq-02',
    category: 'Akuisisi Mitra Kafe B2B',
    title: 'Kalkulator HPP & Margin Kedai Kopi Skala Menengah (Unduh Gratis)',
    platforms: ['LinkedIn', 'WordPress', 'X/Twitter'],
    cadence: 'Setiap Kamis, 09:30 WIB',
    baselineEngagementRate: 5.5,
    currentEngagementRate: 5.1,
    decayThresholdPct: 30,
    recycleCount: 4,
    status: 'active',
    lastRecycledAt: '24 Okt 2026',
  },
  {
    id: 'evq-03',
    category: 'Promo Bundling Musiman',
    title: 'Paket Bundling Drip Bag Nusantara Isi 10 Sachet Hemat 15%',
    platforms: ['TikTok', 'Facebook', 'WooCommerce'],
    cadence: 'Setiap Sabtu, 18:00 WIB',
    baselineEngagementRate: 6.0,
    currentEngagementRate: 3.4, // 43.3% drop -> Auto-Paused!
    decayThresholdPct: 30,
    recycleCount: 11,
    status: 'auto_paused',
    lastRecycledAt: '19 Okt 2026',
  },
];

export interface InboxMessageItem {
  id: string;
  platform: SupportedPlatform;
  channelType: 'Comment' | 'Direct Message' | 'Mention' | 'Review';
  senderName: string;
  senderHandle: string;
  receivedAt: string;
  messageText: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'urgent';
  priorityScore: number;
  status: 'open' | 'replied' | 'escalated';
  assignedTo: string;
  activeViewingAgent: string | null; // For collision detection!
  internalNotes: Array<{ author: string; text: string; createdAt: string }>;
  conversationHistory: Array<{
    sender: 'contact' | 'agent';
    authorName: string;
    text: string;
    timestamp: string;
  }>;
  crmContact: {
    crmId: string;
    fullName: string;
    company: string;
    email: string;
    tier: 'Enterprise B2B' | 'VIP Repeat Buyer' | 'Prospek Baru';
    lifetimeValueRp: string;
    totalOrders: number;
    connectedHandles: string[];
    tags: string[];
  };
}

export const INITIAL_INBOX_MESSAGES: InboxMessageItem[] = [
  {
    id: 'msg-901',
    platform: 'Instagram',
    channelType: 'Direct Message',
    senderName: 'Dimas Prakoso',
    senderHandle: '@dimas.kopikultur',
    receivedAt: '4 menit lalu',
    messageText:
      'Halo tim Nusantara, pesanan biji espresso house blend 15kg untuk cabang Kemang kami belum sampai dan status kurir tertahan, padahal besok pagi kafe buka. Mohon dibantu urgent ya!',
    sentiment: 'urgent',
    priorityScore: 96,
    status: 'open',
    assignedTo: 'Raka Wijaya (Senior CS)',
    activeViewingAgent: 'Nadia Putri (CRM Specialist)',
    internalNotes: [
      {
        author: 'Nadia Putri',
        text: 'Sudah dicek di dashboard WooCommerce #INV-88412, kurir ekspedisi mengalami kendala ban pecah. Siapkan pengiriman darurat via kurir instan 5kg gratis dari roastery Senopati.',
        createdAt: '2 menit lalu',
      },
    ],
    conversationHistory: [
      {
        sender: 'contact',
        authorName: 'Dimas Prakoso',
        text: 'Halo kak, kami sudah repeat order 15kg House Blend untuk bulan ini ya.',
        timestamp: 'Kemarin, 14:20',
      },
      {
        sender: 'agent',
        authorName: 'Raka Wijaya',
        text: 'Siap Kak Dimas! Pesanan #INV-88412 sudah masuk antrean sangrai dan dikirim sore ini.',
        timestamp: 'Kemarin, 14:35',
      },
      {
        sender: 'contact',
        authorName: 'Dimas Prakoso',
        text: 'Halo tim Nusantara, pesanan biji espresso house blend 15kg untuk cabang Kemang kami belum sampai dan status kurir tertahan, padahal besok pagi kafe buka. Mohon dibantu urgent ya!',
        timestamp: '4 menit lalu',
      },
    ],
    crmContact: {
      crmId: 'CRM-ID-00419',
      fullName: 'Dimas Prakoso',
      company: 'Kopi Kultur Roastery & Bar (3 Cabang)',
      email: 'procurement@kopikultur.id',
      tier: 'Enterprise B2B',
      lifetimeValueRp: 'Rp 148.500.000',
      totalOrders: 28,
      connectedHandles: ['@dimas.kopikultur (IG)', 'Dimas Prakoso (LinkedIn)', 'store.nusantararoasters.id #419'],
      tags: ['B2B Kontrak Tahunan', 'Prioritas SLA 15m', 'Jakarta Selatan'],
    },
  },
  {
    id: 'msg-902',
    platform: 'LinkedIn',
    channelType: 'Mention',
    senderName: 'Clarissa Tanuwijaya',
    senderHandle: 'Clarissa Tanuwijaya · VP Hospitality',
    receivedAt: '18 menit lalu',
    messageText:
      'Kami sedang mengevaluasi pemasok specialty coffee untuk 14 jaringan boutique hotel kami di Bali dan Lombok. Apakah Nusantara menyediakan katalog harga grosir B2B serta pelatihan barista on-site?',
    sentiment: 'neutral',
    priorityScore: 88,
    status: 'open',
    assignedTo: 'Bima Santoso (Account Exec)',
    activeViewingAgent: null,
    internalNotes: [
      {
        author: 'Bima Santoso',
        text: 'Prospek high-value (14 hotel). Kirimkan dek kemitraan Hospitality 2026 dan jadwalkan sesi cupping sampel minggu depan.',
        createdAt: '10 menit lalu',
      },
    ],
    conversationHistory: [
      {
        sender: 'contact',
        authorName: 'Clarissa Tanuwijaya',
        text: 'Kami sedang mengevaluasi pemasok specialty coffee untuk 14 jaringan boutique hotel kami di Bali dan Lombok. Apakah Nusantara menyediakan katalog harga grosir B2B serta pelatihan barista on-site?',
        timestamp: '18 menit lalu',
      },
    ],
    crmContact: {
      crmId: 'CRM-ID-00892',
      fullName: 'Clarissa Tanuwijaya',
      company: 'Mandala Boutique Hotels Group',
      email: 'c.tanuwijaya@mandalahotels.com',
      tier: 'Prospek Baru',
      lifetimeValueRp: 'Rp 0 (Potensi Rp 320 Jt/Thn)',
      totalOrders: 0,
      connectedHandles: ['Clarissa Tanuwijaya (LinkedIn)'],
      tags: ['Hospitality Lead', 'Bali & Lombok', 'High Intent'],
    },
  },
  {
    id: 'msg-903',
    platform: 'Google Business',
    channelType: 'Review',
    senderName: 'Hendra Gunawan',
    senderHandle: 'Local Guide Level 7 · ★★★★★',
    receivedAt: '42 menit lalu',
    messageText:
      'Tempat sangrai kopi terbaik di Jakarta! Filter manual brew Flores Bajawa-nya bersih banget, staf barista sangat ramah menjelaskan profil roasting. Pasti langganan biji kopi bulanan di sini.',
    sentiment: 'positive',
    priorityScore: 48,
    status: 'open',
    assignedTo: 'Nadia Putri (CRM Specialist)',
    activeViewingAgent: null,
    internalNotes: [],
    conversationHistory: [
      {
        sender: 'contact',
        authorName: 'Hendra Gunawan',
        text: 'Tempat sangrai kopi terbaik di Jakarta! Filter manual brew Flores Bajawa-nya bersih banget, staf barista sangat ramah menjelaskan profil roasting. Pasti langganan biji kopi bulanan di sini.',
        timestamp: '42 menit lalu',
      },
    ],
    crmContact: {
      crmId: 'CRM-ID-00611',
      fullName: 'Hendra Gunawan',
      company: 'Pelanggan Ritel & Langganan Rumahan',
      email: 'hendra.g@gmail.com',
      tier: 'VIP Repeat Buyer',
      lifetimeValueRp: 'Rp 6.450.000',
      totalOrders: 14,
      connectedHandles: ['Hendra Gunawan (Google)', '@hendrag_brew (X/Twitter)'],
      tags: ['Brand Advocate', 'Manual Brew Enthusiast', 'Ulasan Bintang 5'],
    },
  },
  {
    id: 'msg-904',
    platform: 'TikTok',
    channelType: 'Comment',
    senderName: 'Putri Maharani',
    senderHandle: '@putrimhrni_',
    receivedAt: '1 jam lalu',
    messageText:
      'Kak untuk paket starter kit cold brew botol kaca matte black itu masih ada diskon gratis ongkir ke Bandung gak kalau checkout lewat keranjang atau web WooCommerce?',
    sentiment: 'neutral',
    priorityScore: 79,
    status: 'replied',
    assignedTo: 'Raka Wijaya (Senior CS)',
    activeViewingAgent: null,
    internalNotes: [],
    conversationHistory: [
      {
        sender: 'contact',
        authorName: 'Putri Maharani',
        text: 'Kak untuk paket starter kit cold brew botol kaca matte black itu masih ada diskon gratis ongkir ke Bandung gak kalau checkout lewat keranjang atau web WooCommerce?',
        timestamp: '1 jam lalu',
      },
      {
        sender: 'agent',
        authorName: 'Raka Wijaya',
        text: 'Halo Kak Putri! Masih berlaku gratis ongkir ke Bandung untuk pemesanan paket Cold Brew Starter Kit hari ini. Silakan gunakan kode NUSANTARAFREE saat checkout ya!',
        timestamp: '50 menit lalu',
      },
    ],
    crmContact: {
      crmId: 'CRM-ID-00954',
      fullName: 'Putri Maharani',
      company: 'Konsumen Ritel',
      email: 'putri.mhrni@yahoo.com',
      tier: 'VIP Repeat Buyer',
      lifetimeValueRp: 'Rp 1.850.000',
      totalOrders: 4,
      connectedHandles: ['@putrimhrni_ (TikTok)', '@putrimhrni (IG)'],
      tags: ['Cold Brew Lover', 'Bandung'],
    },
  },
];

export const SAMPLE_BULK_CSV = `content,platforms,scheduled_at,media_url,evergreen_category
"Rilis terbatas Kopi Arabika Gayo Wine 250g dengan proses fermentasi anaerobik 72 jam.",Instagram|TikTok|WooCommerce,2026-11-10T19:00:00Z,https://cdn.nusantara.id/gayo-wine.jpg,Product Launch
"Panduan kalibrasi grinder pagi hari agar ekstraksi espresso konsisten di jam sibuk kafe.",LinkedIn|YouTube|WordPress,2026-11-12T09:30:00Z,https://cdn.nusantara.id/grinder-guide.mp4,Educational
"Diskon khusus member komunitas akhir pekan: gratis 1 drip bag setiap pembelian 2 pak biji sangrai.",Telegram|Google Business|Facebook,2026-11-14T17:00:00Z,,Community Promo
"Utas transparansi rantai pasok: bagaimana kemitraan langsung meningkatkan pendapatan petani lokal hingga 38%.",X/Twitter|Threads|Bluesky,2026-11-16T20:00:00Z,,Brand Story`;

export const POSTGRESQL_RELATIONAL_SCHEMA_SQL = `-- ============================================================================
-- VIRALCOMMAND / VIRALDASHBOARD ENTERPRISE POSTGRESQL 16 RELATIONAL SCHEMA
-- Mendukung Multi-Tenancy Workspace, OAuth 2.0 Vault, Penjadwalan Evergreen,
-- Unified Inbox Omnichannel, Contact CRM, dan Analitik Lintas Platform
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector"; -- pgvector untuk pencarian kemiripan semantik AI

-- 1. USERS & WORKSPACES (Multi-Tenant Isolation & RBAC)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    password_hash TEXT NOT NULL,
    mfa_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    brand_voice_profile JSONB NOT NULL DEFAULT '{"tone": "Professional & Warm", "languages": ["id", "en"]}',
    white_label_config JSONB DEFAULT '{"agencyName": "", "primaryColor": "#4F46E5", "logoUrl": ""}',
    outbound_webhook_url TEXT,
    webhook_signing_secret TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TYPE workspace_role AS ENUM ('agency_owner', 'brand_manager', 'content_creator', 'client_approver');

CREATE TABLE workspace_members (
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role workspace_role NOT NULL DEFAULT 'content_creator',
    permissions JSONB NOT NULL DEFAULT '{"can_publish": true, "can_manage_oauth": false, "can_export_reports": true}',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (workspace_id, user_id)
);

-- 2. CONNECTED ACCOUNTS (OAuth 2.0 16-Platform Token Vault)
CREATE TYPE platform_type AS ENUM (
    'facebook', 'instagram', 'x_twitter', 'linkedin', 'tiktok', 'youtube',
    'pinterest', 'threads', 'bluesky', 'reddit', 'mastodon', 'vimeo',
    'google_business', 'telegram', 'wordpress', 'woocommerce'
);

CREATE TABLE connected_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    platform platform_type NOT NULL,
    external_account_id VARCHAR(255) NOT NULL,
    handle VARCHAR(255) NOT NULL,
    access_token_encrypted BYTEA NOT NULL,   -- Dienkripsi AES-256-GCM via KMS
    refresh_token_encrypted BYTEA,
    token_expires_at TIMESTAMPTZ,
    scopes TEXT[] NOT NULL DEFAULT '{}',
    connection_status VARCHAR(32) NOT NULL DEFAULT 'active', -- active | token_expired | rate_limited
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (workspace_id, platform, external_account_id)
);

-- 3. EVERGREEN QUEUES & POSTS (Content Calendar, CSV Bulk & Auto-Pause Logic)
CREATE TABLE evergreen_queues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    category_name VARCHAR(120) NOT NULL,
    cron_schedule VARCHAR(64) NOT NULL,      -- Contoh: '0 19 * * 2' (Selasa 19:00)
    decay_threshold_pct NUMERIC(5,2) NOT NULL DEFAULT 30.00, -- Auto-pause jika ER turun >= 30%
    status VARCHAR(24) NOT NULL DEFAULT 'active', -- active | auto_paused | manual_paused
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TYPE post_status AS ENUM ('draft', 'pending_approval', 'scheduled', 'publishing', 'published', 'failed', 'auto_paused');

CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    author_id UUID REFERENCES users(id) ON DELETE SET NULL,
    evergreen_queue_id UUID REFERENCES evergreen_queues(id) ON DELETE SET NULL,
    batch_import_id VARCHAR(64),             -- ID pelacakan unggahan CSV massal
    content_body TEXT NOT NULL,
    thread_parts JSONB DEFAULT '[]',         -- Utas multi-post untuk X/Threads/LinkedIn
    media_assets JSONB DEFAULT '[]',         -- Array URL gambar/video dari Creative Studio
    scheduled_at TIMESTAMPTZ NOT NULL,
    ai_best_time_score NUMERIC(5,2),
    status post_status NOT NULL DEFAULT 'scheduled',
    baseline_engagement_rate NUMERIC(6,3) DEFAULT 0.000,
    latest_engagement_rate NUMERIC(6,3) DEFAULT 0.000,
    recycle_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE post_targets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    connected_account_id UUID NOT NULL REFERENCES connected_accounts(id) ON DELETE CASCADE,
    external_post_id VARCHAR(255),
    published_url TEXT,
    delivery_status post_status NOT NULL DEFAULT 'scheduled',
    error_message TEXT,
    published_at TIMESTAMPTZ
);

-- 4. UNIFIED CONTACT CRM & OMNICHANNEL INBOX MESSAGES
CREATE TABLE contacts_crm (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255),
    company_name VARCHAR(150),
    customer_tier VARCHAR(50) DEFAULT 'prospect',
    lifetime_value_idr NUMERIC(15,2) DEFAULT 0.00,
    platform_identities JSONB NOT NULL DEFAULT '{}', -- {"instagram": "@handle", "woocommerce": "cust_99"}
    tags TEXT[] DEFAULT '{}',
    last_interaction_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE inbox_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    connected_account_id UUID NOT NULL REFERENCES connected_accounts(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES contacts_crm(id) ON DELETE SET NULL,
    external_message_id VARCHAR(255) NOT NULL,
    channel_type VARCHAR(32) NOT NULL,       -- comment | dm | mention | review
    direction VARCHAR(16) NOT NULL DEFAULT 'inbound', -- inbound | outbound
    message_text TEXT NOT NULL,
    sentiment VARCHAR(24) NOT NULL DEFAULT 'neutral', -- positive | neutral | negative | urgent
    priority_score INT NOT NULL DEFAULT 50 CHECK (priority_score BETWEEN 1 AND 100),
    ai_smart_replies JSONB DEFAULT '[]',     -- 3 draf balasan dari Gemini AI
    assigned_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'open', -- open | replied | escalated | closed
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (connected_account_id, external_message_id)
);

-- 5. ANALYTICS SNAPSHOTS & COMPETITOR BENCHMARKING
CREATE TABLE analytics_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    connected_account_id UUID NOT NULL REFERENCES connected_accounts(id) ON DELETE CASCADE,
    snapshot_date DATE NOT NULL,
    followers_count INT NOT NULL DEFAULT 0,
    impressions_count INT NOT NULL DEFAULT 0,
    engagements_count INT NOT NULL DEFAULT 0,
    engagement_rate NUMERIC(6,3) NOT NULL DEFAULT 0.000,
    clicks_count INT NOT NULL DEFAULT 0,
    conversions_count INT NOT NULL DEFAULT 0,
    UNIQUE (connected_account_id, snapshot_date)
);

-- Indeks Kinerja Tinggi untuk Antrean Penjadwalan & Aliran Kotak Masuk
CREATE INDEX idx_posts_due_schedule ON posts (status, scheduled_at) WHERE status = 'scheduled';
CREATE INDEX idx_inbox_workspace_priority ON inbox_messages (workspace_id, status, priority_score DESC, received_at DESC);
`;

export const BULK_SCHEDULER_BACKEND_CODE = `// ============================================================================
// MODUL BACKEND: BULK SCHEDULING & OUTBOUND CRM WEBHOOK DISPATCHER
// Runtime: Node.js 22 + TypeScript + BullMQ (Redis) + PostgreSQL (Drizzle/Prisma)
// ============================================================================

import { Router, Request, Response } from 'express';
import { Queue, Worker, Job } from 'bullmq';
import { parse } from 'csv-parse';
import { z } from 'zod';
import crypto from 'crypto';
import { db } from '../db/client';
import { posts, postTargets, connectedAccounts, workspaces } from '../db/schema';
import { eq, and, inArray } from 'drizzle-orm';

const redisConnection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT) || 6379,
};

// 1. Inisialisasi Antrean Terdistribusi BullMQ dengan Exponential Backoff
export const publishQueue = new Queue('social-publish-queue', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 4,
    backoff: { type: 'exponential', delay: 5000 }, // 5s -> 10s -> 20s -> 40s
    removeOnComplete: 1000,
  },
});

// 2. Skema Validasi Baris CSV menggunakan Zod
const BulkCsvRowSchema = z.object({
  content: z.string().min(5, 'Konten minimal 5 karakter').max(3000),
  platforms: z
    .string()
    .transform((val) => val.split('|').map((s) => s.trim().toLowerCase()))
    .refine((arr) => arr.length > 0, 'Minimal 1 platform wajib dipilih'),
  scheduled_at: z.string().datetime({ message: 'Format waktu wajib ISO-8601 UTC' }),
  media_url: z.string().url().optional().or(z.literal('')),
  evergreen_category: z.string().default('General'),
});

export const bulkScheduleRouter = Router();

/**
 * POST /api/v1/workspaces/:workspaceId/posts/bulk-schedule
 * Memproses ratusan baris CSV secara streaming, menyimpan transaksi ke PostgreSQL,
 * dan mendaftarkan delayed job ke BullMQ sesuai timestamp penjadwalan.
 */
bulkScheduleRouter.post(
  '/workspaces/:workspaceId/posts/bulk-schedule',
  async (req: Request, res: Response) => {
    const { workspaceId } = req.params;
    const { csvContent, applyAiBestTime = true } = req.body;
    const batchImportId = \`batch_\${crypto.randomUUID().slice(0, 8)}\`;

    // Ambil seluruh akun sosial yang terhubung di workspace ini
    const accounts = await db
      .select()
      .from(connectedAccounts)
      .where(
        and(
          eq(connectedAccounts.workspaceId, workspaceId),
          eq(connectedAccounts.connectionStatus, 'active')
        )
      );

    const accountMap = new Map(accounts.map((acc) => [acc.platform, acc.id]));
    const validJobs: Array<{ postId: string; delayMs: number }> = [];
    const rowErrors: Array<{ row: number; message: string }> = [];

    // Parsing CSV berbasis stream agar hemat memori untuk 500+ baris
    const parser = parse(csvContent, { columns: true, skip_empty_lines: true, trim: true });
    let rowNumber = 1;

    for await (const rawRecord of parser) {
      rowNumber++;
      const parsed = BulkCsvRowSchema.safeParse(rawRecord);

      if (!parsed.success) {
        rowErrors.push({
          row: rowNumber,
          message: parsed.error.issues.map((i) => i.message).join('; '),
        });
        continue;
      }

      const data = parsed.data;
      const targetAccountIds = data.platforms
        .map((p) => accountMap.get(p as any))
        .filter((id): id is string => Boolean(id));

      if (targetAccountIds.length === 0) {
        rowErrors.push({
          row: rowNumber,
          message: \`Tidak ada akun OAuth aktif untuk platform: \${data.platforms.join(', ')}\`,
        });
        continue;
      }

      const scheduledDate = new Date(data.scheduled_at);
      const delayMs = Math.max(0, scheduledDate.getTime() - Date.now());

      // Transaksi atomik PostgreSQL: insert ke tabel posts + post_targets
      await db.transaction(async (tx) => {
        const [insertedPost] = await tx
          .insert(posts)
          .values({
            workspaceId,
            batchImportId,
            contentBody: data.content,
            mediaAssets: data.media_url ? [{ url: data.media_url }] : [],
            scheduledAt: scheduledDate,
            status: 'scheduled',
          })
          .returning({ id: posts.id });

        await tx.insert(postTargets).values(
          targetAccountIds.map((accId) => ({
            postId: insertedPost.id,
            connectedAccountId: accId,
            deliveryStatus: 'scheduled' as const,
          }))
        );

        validJobs.push({ postId: insertedPost.id, delayMs });
      });
    }

    // Daftarkan seluruh postingan valid ke BullMQ secara batch (addBulk)
    if (validJobs.length > 0) {
      await publishQueue.addBulk(
        validJobs.map((job) => ({
          name: 'execute-multiplatform-publish',
          data: { postId: job.postId, workspaceId, batchImportId },
          opts: { delay: job.delayMs, jobId: \`pub_\${job.postId}\` },
        }))
      );
    }

    return res.status(201).json({
      batchImportId,
      scheduledCount: validJobs.length,
      errorCount: rowErrors.length,
      errors: rowErrors,
    });
  }
);

// 3. Worker Eksekutor Publikasi & Pengirim Outbound Webhook ke CRM Eksternal
export const publishWorker = new Worker(
  'social-publish-queue',
  async (job: Job<{ postId: string; workspaceId: string; batchImportId: string }>) => {
    const { postId, workspaceId } = job.data;

    // Eksekusi panggilan paralel ke adapter API platform (Meta, TikTok, LinkedIn, X, dll.)
    // ... serta kirim Outbound Webhook bertanda tangan HMAC-SHA256 ke CRM Klien:
    const [workspace] = await db
      .select()
      .from(workspaces)
      .where(eq(workspaces.id, workspaceId));

    if (workspace?.outboundWebhookUrl && workspace.webhookSigningSecret) {
      const payload = JSON.stringify({
        event: 'post.published',
        postId,
        workspaceId,
        timestamp: new Date().toISOString(),
      });
      const signature = crypto
        .createHmac('sha256', workspace.webhookSigningSecret)
        .update(payload)
        .digest('hex');

      await fetch(workspace.outboundWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-ViralCommand-Signature-256': \`sha256=\${signature}\`,
        },
        body: payload,
      });
    }
  },
  { connection: redisConnection, concurrency: 15 }
);
`;

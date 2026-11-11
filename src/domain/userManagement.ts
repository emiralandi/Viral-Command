export interface AppFeatureItem {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'content' | 'automation' | 'crm' | 'analytics' | 'admin';
  subfeatures: {
    id: string;
    name: string;
    description: string;
  }[];
}

export const APP_FEATURES_CATALOG: AppFeatureItem[] = [
  {
    id: 'feat_dashboard',
    name: 'P0 Command Center & KPI',
    category: 'core',
    description: 'Dashboard utama metrik operasional, integrasi akun, dan peringatan publikasi.',
    subfeatures: [
      { id: 'sub_dash_kpi', name: 'Metrik & Kartu KPI Real-time', description: 'Monitoring jumlah akun aktif, jadwal mendatang, dan rasio sukses.' },
      { id: 'sub_dash_failures', name: 'Failure & Partial Recovery Alert', description: 'Peringatan kegagalan parsial dan tombol rekoneksi akun langsung.' },
      { id: 'sub_dash_worker', name: 'Worker Status & Execution Banner', description: 'Eksekusi instan manual dan pantauan status worker penerbitan.' },
    ],
  },
  {
    id: 'feat_content',
    name: 'Master Content Composer & Variant Overrides',
    category: 'content',
    description: 'Pembuatan konten sekali untuk diterbitkan ke berbagai platform sosial sekaligus.',
    subfeatures: [
      { id: 'sub_content_create', name: 'Multi-Platform Quick Create', description: 'Tulis teks master, tautan CTA, dan tagar untuk banyak platform.' },
      { id: 'sub_content_variant', name: 'Per-Platform Variant Overrides', description: 'Kustomisasi caption spesifik per platform (Instagram, X, LinkedIn, dll).' },
      { id: 'sub_content_preschedule', name: 'Pre-Schedule Matrix Validation', description: 'Validasi otomatis batasan karakter, rasio media, dan aturan platform.' },
      { id: 'sub_content_iana_tz', name: 'Zona Waktu IANA & Canonical UTC', description: 'Pengaturan jadwal waktu lokal dengan konversi otomatis ke UTC kanonis.' },
    ],
  },
  {
    id: 'feat_calendar',
    name: 'Multi-View Calendar & Publishing History',
    category: 'automation',
    description: 'Manajemen jadwal kalender visual dan riwayat pelacakan percobaan worker.',
    subfeatures: [
      { id: 'sub_cal_views', name: '4 Tampilan Kalender (Bulan/Minggu/Hari/List)', description: 'Navigasi interaktif jadwal konten dalam berbagai format tampilan.' },
      { id: 'sub_cal_history', name: 'Per-Target Publishing Job Inspector', description: 'Audit log percobaan, idempotency key, dan sanitasi payload respon.' },
      { id: 'sub_cal_reconcile', name: 'Timeout Reconcile & Safe Retry', description: 'Pemeriksaan status ambigu timeout tanpa duplikasi posting.' },
    ],
  },
  {
    id: 'feat_accounts',
    name: 'Social Accounts & Media Library',
    category: 'core',
    description: 'Manajemen koneksi akun sosial (OAuth 2.0 & Mock) dan pustaka aset media tervalidasi.',
    subfeatures: [
      { id: 'sub_acc_real_oauth', name: 'Real OAuth 2.0 Connection Popup', description: 'Otentikasi langsung ke Meta, Google/YouTube, LinkedIn, X, TikTok, dll.' },
      { id: 'sub_acc_mock_dev', name: 'Simulasi Mock Provider (Dev Mode)', description: 'Uji coba transisi status, kedaluwarsa token, dan pemulihan tanpa API berbayar.' },
      { id: 'sub_acc_media_lib', name: 'S3-Compatible Media Asset Vault', description: 'Penyimpanan aset terenkripsi dengan validasi MIME, dimensi, dan rasio.' },
    ],
  },
  {
    id: 'feat_bulk_evergreen',
    name: 'Bulk CSV Scheduler & Evergreen Queues',
    category: 'automation',
    description: 'Otomatisasi pengunggahan konten massal dan antrean daur ulang otomatis.',
    subfeatures: [
      { id: 'sub_auto_bulk_csv', name: 'Import CSV Penjadwalan Massal', description: 'Validasi ratusan baris jadwal dan pengiriman webhook ke CRM.' },
      { id: 'sub_auto_evergreen', name: 'Evergreen Queue Auto-Pause Protection', description: 'Daur ulang konten performa tinggi dan jeda otomatis saat interaksi turun.' },
      { id: 'sub_auto_ai_besttime', name: 'AI Best-Time Slot Calculation', description: 'Rekomendasi otomatis jam tayang dengan prediksi peningkatan interaksi.' },
    ],
  },
  {
    id: 'feat_inbox_crm',
    name: 'Unified Social Inbox & Contact CRM',
    category: 'crm',
    description: 'Kotak masuk terpadu multi-platform dengan analisis sentimen AI dan riwayat kontak.',
    subfeatures: [
      { id: 'sub_inbox_triage', name: 'Triage Prioritas & Sentimen AI', description: 'Kategorisasi otomatis komplain mendesak dan prospek penjualan.' },
      { id: 'sub_inbox_replies', name: 'AI Smart Replies (Gemini 3.8 Flash)', description: 'Saran balasan cerdas multibahasa sesuai karakter suara merek.' },
      { id: 'sub_inbox_crm_profile', name: 'Profil Kontak CRM & Kolaborasi Tim', description: 'Riwayat interaksi pelanggan lengkap dengan catatan internal tim.' },
    ],
  },
  {
    id: 'feat_studio_analytics',
    name: 'AI Creative Studio & Analytics Reporting',
    category: 'analytics',
    description: 'Pembuatan caption cerdas, generator grafis, dan laporan metrik terpusat.',
    subfeatures: [
      { id: 'sub_studio_ai_copy', name: 'AI Multilingual Copy Generator', description: 'Pembuatan caption dan utas multi-bahasa berbasis AI.' },
      { id: 'sub_analytics_report', name: 'Cross-Platform Analytics & PDF Export', description: 'Visualisasi grafik performa dan ekspor laporan ringkas.' },
    ],
  },
  {
    id: 'feat_viral_links',
    name: 'ViralLinks (Bitly URL Shortener & Link Tracking Engine)',
    category: 'analytics',
    description: 'Pemendek tautan seperti Bitly untuk setiap postingan atau URL media sosial, pelacakan klik, perangkat, referrer, QR Code, dan monitoring interaksi/komentar.',
    subfeatures: [
      { id: 'sub_vl_create', name: 'Buat & Kustomisasi Link Pendek (Custom Slug)', description: 'Persingkat URL postingan atau website dengan custom back-half (alias) dan tag UTM.' },
      { id: 'sub_vl_analytics', name: 'Analitik Real-time (Klik, Referrer, Perangkat, Geo)', description: 'Pelacakan jumlah klik unik, tren harian, breakdown referrer (Instagram, WhatsApp, X), dan jenis perangkat.' },
      { id: 'sub_vl_share_qr', name: 'Bagikan Instan Multi-Platform & Visual QR Code', description: 'Ekspor link instan ke WhatsApp, Telegram, X, LinkedIn, Facebook, dan generator QR Code.' },
      { id: 'sub_vl_engagement', name: 'Pelacakan Feedback, Komentar & Share Count', description: 'Catat dan monitor respon sosial, komentar audience, dan total shares dari link yang disebarkan.' },
    ],
  },
  {
    id: 'feat_admin_rbac',
    name: 'Super Admin User Management & RBAC Control',
    category: 'admin',
    description: 'Pengaturan otorisasi akun pengguna, izin granular fitur, dan checklist akses.',
    subfeatures: [
      { id: 'sub_admin_user_list', name: 'Daftar Pengguna & Status Akun', description: 'Manajemen akun terdaftar, aktivasi/penonaktifan akses pengguna.' },
      { id: 'sub_admin_checklist', name: 'Matriks Checklist Hak Akses Granular', description: 'Ceklis aktif/nonaktif semua fitur dan subfitur untuk pengguna non-admin.' },
      { id: 'sub_admin_background_worker', name: 'Status Background Auto-Scheduler', description: 'Pantauan worker server yang tetap mengeksekusi jadwal saat user offline.' },
    ],
  },
  {
    id: 'feat_guide_faq',
    name: 'Panduan Interaktif & Dynamic AI FAQ',
    category: 'core',
    description: 'Pusat bantuan mandiri dan FAQ cerdas yang selalu terbarui otomatis mengikuti fitur baru.',
    subfeatures: [
      { id: 'sub_faq_search', name: 'Pencarian Instan & Kategori FAQ', description: 'Temukan jawaban cepat untuk pertanyaan umum dan tutorial penggunaan.' },
      { id: 'sub_faq_ai_generator', name: 'Auto-Update FAQ Dinamis (AI Generated)', description: 'Sinkronisasi berkala pembuatan FAQ baru berdasarkan katalog fitur terbaru.' },
    ],
  },
];

export interface AppUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: 'super_admin' | 'user';
  status: 'active' | 'suspended';
  createdAt: string;
  lastLoginAt: string;
  allowedFeatureIds: string[]; // List of feature/subfeature IDs allowed
}

export interface DynamicFaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  featureRefId?: string;
  isAiGenerated?: boolean;
  updatedAt: string;
}

export const SUPER_ADMIN_EMAIL = 'emiralandi@gmail.com';

// Generate default all-inclusive permissions list
export function getAllFeatureAndSubfeatureIds(): string[] {
  const ids: string[] = [];
  APP_FEATURES_CATALOG.forEach((f) => {
    ids.push(f.id);
    f.subfeatures.forEach((sf) => ids.push(sf.id));
  });
  return ids;
}

// Initial regular user permissions (Default allows publishing, composer, calendar, guide, accounts)
export const DEFAULT_USER_ALLOWED_IDS: string[] = [
  'feat_dashboard',
  'sub_dash_kpi',
  'sub_dash_worker',
  'feat_content',
  'sub_content_create',
  'sub_content_variant',
  'sub_content_preschedule',
  'sub_content_iana_tz',
  'feat_calendar',
  'sub_cal_views',
  'sub_cal_history',
  'feat_accounts',
  'sub_acc_real_oauth',
  'sub_acc_mock_dev',
  'sub_acc_media_lib',
  'feat_viral_links',
  'sub_vl_create',
  'sub_vl_analytics',
  'sub_vl_share_qr',
  'sub_vl_engagement',
  'feat_guide_faq',
  'sub_faq_search',
];

export const INITIAL_USERS: AppUser[] = [
  {
    id: 'usr_superadmin',
    name: 'Emir Alandi (Super Admin)',
    email: SUPER_ADMIN_EMAIL,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'super_admin',
    status: 'active',
    createdAt: '2026-10-01T00:00:00Z',
    lastLoginAt: new Date().toISOString(),
    allowedFeatureIds: getAllFeatureAndSubfeatureIds(),
  },
  {
    id: 'usr_client_01',
    name: 'Rian Prasetyo (Content Marketing Lead)',
    email: 'rian.prasetyo@nusantararoasters.id',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'user',
    status: 'active',
    createdAt: '2026-10-15T09:30:00Z',
    lastLoginAt: '2026-10-28T14:20:00Z',
    allowedFeatureIds: [...DEFAULT_USER_ALLOWED_IDS],
  },
  {
    id: 'usr_client_02',
    name: 'Siti Rahma (Social Media Specialist)',
    email: 'siti.rahma@nusantararoasters.id',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    role: 'user',
    status: 'active',
    createdAt: '2026-10-20T11:00:00Z',
    lastLoginAt: '2026-10-28T10:15:00Z',
    allowedFeatureIds: [
      'feat_dashboard',
      'sub_dash_kpi',
      'feat_content',
      'sub_content_create',
      'sub_content_variant',
      'sub_content_preschedule',
      'sub_content_iana_tz',
      'feat_calendar',
      'sub_cal_views',
      'feat_guide_faq',
      'sub_faq_search',
    ],
  },
  {
    id: 'usr_client_03',
    name: 'Sarah Ops (Brand Operations & Growth)',
    email: 'sarah.ops@brandcorp.id',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    role: 'user',
    status: 'active',
    createdAt: '2026-10-22T08:00:00Z',
    lastLoginAt: '2026-10-28T16:45:00Z',
    allowedFeatureIds: [
      'feat_dashboard',
      'sub_dash_kpi',
      'feat_content',
      'sub_content_create',
      'feat_accounts',
      'sub_acc_real_oauth',
      'feat_viral_links',
      'sub_vl_create',
      'sub_vl_analytics',
      'sub_vl_share_qr',
      'sub_vl_engagement',
      'feat_guide_faq',
      'sub_faq_search',
    ],
  },
];

export interface PermissionPreset {
  id: string;
  name: string;
  description: string;
  badge: string;
  featureIds: string[];
}

export const PERMISSION_ROLE_PRESETS: PermissionPreset[] = [
  {
    id: 'preset_all',
    name: 'Semua Fitur Penuh (Full Suite)',
    description: 'Beri akses ke seluruh 34 modul dan subfitur aplikasi tanpa batas (kecuali User RBAC).',
    badge: '100% Akses',
    featureIds: getAllFeatureAndSubfeatureIds().filter(
      (id) => !id.startsWith('feat_admin') && !id.startsWith('sub_admin')
    ),
  },
  {
    id: 'preset_creator',
    name: 'Content Creator & Publisher',
    description: 'Fokus pada penulisan konten, variasi caption multi-platform, kalender, dan pustaka media.',
    badge: 'Publishing',
    featureIds: [
      'feat_dashboard',
      'sub_dash_kpi',
      'feat_content',
      'sub_content_create',
      'sub_content_variant',
      'sub_content_preschedule',
      'sub_content_iana_tz',
      'feat_calendar',
      'sub_cal_views',
      'sub_cal_history',
      'feat_accounts',
      'sub_acc_media_lib',
      'feat_studio_analytics',
      'sub_studio_ai_copy',
      'feat_guide_faq',
      'sub_faq_search',
    ],
  },
  {
    id: 'preset_growth',
    name: 'Growth & ViralLinks Specialist',
    description: 'Pemendek tautan Bitly, pelacakan audiens, analitik performa link, dan penjadwalan massal.',
    badge: 'Traffic & Growth',
    featureIds: [
      'feat_dashboard',
      'sub_dash_kpi',
      'feat_viral_links',
      'sub_vl_create',
      'sub_vl_analytics',
      'sub_vl_share_qr',
      'sub_vl_engagement',
      'feat_bulk_evergreen',
      'sub_auto_bulk_csv',
      'sub_auto_ai_besttime',
      'feat_studio_analytics',
      'sub_analytics_report',
      'feat_guide_faq',
      'sub_faq_search',
    ],
  },
  {
    id: 'preset_cs_crm',
    name: 'Customer Care & CRM Inbox',
    description: 'Kelola kotak masuk omnichannel terpadu, triage prioritas, AI Smart Replies, dan riwayat kontak.',
    badge: 'Support & CRM',
    featureIds: [
      'feat_dashboard',
      'sub_dash_kpi',
      'feat_inbox_crm',
      'sub_inbox_triage',
      'sub_inbox_replies',
      'sub_inbox_crm_profile',
      'feat_guide_faq',
      'sub_faq_search',
    ],
  },
  {
    id: 'preset_viewer',
    name: 'Viewer / Stakeholder Only',
    description: 'Hanya dapat memantau KPI dashboard, melihat kalender publikasi, dan membaca pusat panduan.',
    badge: 'Read-Only',
    featureIds: [
      'feat_dashboard',
      'sub_dash_kpi',
      'feat_calendar',
      'sub_cal_views',
      'feat_guide_faq',
      'sub_faq_search',
    ],
  },
];

export function getFeatureIdsByCategory(category: string): string[] {
  const ids: string[] = [];
  APP_FEATURES_CATALOG.filter((f) => f.category === category).forEach((f) => {
    ids.push(f.id);
    f.subfeatures.forEach((sf) => ids.push(sf.id));
  });
  return ids;
}


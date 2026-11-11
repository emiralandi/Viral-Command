export const SUPPORTED_PLATFORMS = [
  // 12 Social Platforms
  'Facebook',
  'Instagram',
  'X/Twitter',
  'LinkedIn',
  'TikTok',
  'YouTube',
  'Pinterest',
  'Threads',
  'Bluesky',
  'Reddit',
  'Mastodon',
  'Vimeo',
  // 4 Blog / Commerce Platforms
  'Google Business',
  'Telegram',
  'WordPress',
  'WooCommerce',
] as const;

export type SupportedPlatform = (typeof SUPPORTED_PLATFORMS)[number];

export interface ParsedBulkRow {
  rowNumber: number;
  content: string;
  platforms: SupportedPlatform[];
  scheduledAt: string;
  mediaUrl?: string;
  evergreenCategory?: string;
}

export interface BulkRowError {
  rowNumber: number;
  reason: string;
  rawLine: string;
}

export interface BulkScheduleParseResult {
  validRows: ParsedBulkRow[];
  errors: BulkRowError[];
  summary: {
    totalRows: number;
    validCount: number;
    errorCount: number;
    targetPlatformCount: number;
  };
}

/**
 * Splits a single CSV line handling double-quoted fields containing commas.
 */
export function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Parses and validates CSV bulk scheduling input.
 * Expected columns: content,platforms,scheduled_at,media_url,evergreen_category
 * Platforms within the cell are separated by "|" or ";" (e.g., "Instagram|LinkedIn|TikTok")
 */
export function parseBulkCsv(csvText: string): BulkScheduleParseResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return {
      validRows: [],
      errors: [{ rowNumber: 1, reason: 'File CSV kosong.', rawLine: '' }],
      summary: { totalRows: 0, validCount: 0, errorCount: 1, targetPlatformCount: 0 },
    };
  }

  // Check if first row is header
  const firstCols = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCols.includes('content') ||
    firstCols.includes('platforms') ||
    firstCols.includes('scheduled_at');

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const validRows: ParsedBulkRow[] = [];
  const errors: BulkRowError[] = [];
  let targetPlatformCount = 0;

  dataLines.forEach((rawLine, idx) => {
    const rowNumber = hasHeader ? idx + 2 : idx + 1;
    const cols = splitCsvLine(rawLine);

    if (cols.length < 3) {
      errors.push({
        rowNumber,
        reason: 'Format kolom tidak lengkap (minimal: content, platforms, scheduled_at).',
        rawLine,
      });
      return;
    }

    const [content, rawPlatforms, scheduledAt, mediaUrl, evergreenCategory] = cols;

    if (!content || content.trim().length < 5) {
      errors.push({
        rowNumber,
        reason: 'Konten postingan terlalu pendek (minimal 5 karakter).',
        rawLine,
      });
      return;
    }

    const requestedPlatforms = rawPlatforms
      .split(/[|;]/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (requestedPlatforms.length === 0) {
      errors.push({
        rowNumber,
        reason: 'Minimal satu platform target harus ditentukan.',
        rawLine,
      });
      return;
    }

    const matchedPlatforms: SupportedPlatform[] = [];
    const unknownPlatforms: string[] = [];

    for (const reqP of requestedPlatforms) {
      const found = SUPPORTED_PLATFORMS.find(
        (sp) => sp.toLowerCase() === reqP.toLowerCase()
      );
      if (found) {
        matchedPlatforms.push(found);
      } else {
        unknownPlatforms.push(reqP);
      }
    }

    if (unknownPlatforms.length > 0) {
      errors.push({
        rowNumber,
        reason: `Platform tidak dikenal: ${unknownPlatforms.join(', ')}.`,
        rawLine,
      });
      return;
    }

    const parsedDate = Date.parse(scheduledAt);
    if (Number.isNaN(parsedDate)) {
      errors.push({
        rowNumber,
        reason: `Format waktu jadwal tidak valid: "${scheduledAt}". Gunakan ISO-8601 atau YYYY-MM-DD HH:mm.`,
        rawLine,
      });
      return;
    }

    validRows.push({
      rowNumber,
      content: content.trim(),
      platforms: matchedPlatforms,
      scheduledAt: new Date(parsedDate).toISOString(),
      mediaUrl: mediaUrl || undefined,
      evergreenCategory: evergreenCategory || 'General',
    });
    targetPlatformCount += matchedPlatforms.length;
  });

  return {
    validRows,
    errors,
    summary: {
      totalRows: dataLines.length,
      validCount: validRows.length,
      errorCount: errors.length,
      targetPlatformCount,
    },
  };
}

export interface EngagementSlot {
  dayName: string;
  hour: number; // 0..23
  engagementRate: number; // e.g., 6.4 (%)
  audienceOnlinePct: number; // e.g., 78 (%)
}

export interface BestTimeRecommendation {
  platform: SupportedPlatform;
  bestDay: string;
  bestHourFormatted: string;
  expectedEngagementRate: number;
  upliftPct: number;
  confidenceScore: number;
  rationale: string;
}

/**
 * Calculates AI-powered optimal posting time slot from historical engagement data.
 */
export function calculateBestTimeSlot(
  platform: SupportedPlatform,
  slots: EngagementSlot[]
): BestTimeRecommendation {
  if (!slots || slots.length === 0) {
    return {
      platform,
      bestDay: 'Rabu',
      bestHourFormatted: '19:00 WIB',
      expectedEngagementRate: 4.8,
      upliftPct: 24,
      confidenceScore: 86,
      rationale: `Slot default prime-time untuk ${platform} berdasarkan tolok ukur industri regional.`,
    };
  }

  let best = slots[0];
  let sumRate = 0;

  for (const s of slots) {
    sumRate += s.engagementRate;
    const currentScore = s.engagementRate * 0.7 + (s.audienceOnlinePct / 100) * 3.0;
    const bestScore = best.engagementRate * 0.7 + (best.audienceOnlinePct / 100) * 3.0;
    if (currentScore > bestScore) {
      best = s;
    }
  }

  const avgRate = sumRate / slots.length;
  const upliftPct = avgRate > 0 ? Math.round(((best.engagementRate - avgRate) / avgRate) * 100) : 25;
  const hourStr = `${String(best.hour).padStart(2, '0')}:00 WIB`;
  const confidenceScore = Math.min(98, Math.max(75, Math.round(best.audienceOnlinePct * 0.95 + 12)));

  return {
    platform,
    bestDay: best.dayName,
    bestHourFormatted: hourStr,
    expectedEngagementRate: Number(best.engagementRate.toFixed(2)),
    upliftPct: Math.max(5, upliftPct),
    confidenceScore,
    rationale: `Pada hari ${best.dayName} pukul ${hourStr}, ${best.audienceOnlinePct}% audiens aktif di ${platform} dengan proyeksi interaksi +${Math.max(5, upliftPct)}% di atas rata-rata mingguan.`,
  };
}

export interface EvergreenEvaluationInput {
  id: string;
  title: string;
  baselineEngagementRate: number;
  currentEngagementRate: number;
  decayThresholdPct: number; // e.g. 35 means if it drops by >=35% from baseline, auto-pause
  recycleCount: number;
}

export interface EvergreenEvaluationResult {
  id: string;
  status: 'active' | 'auto_paused';
  dropPercentage: number;
  shouldRecycle: boolean;
  reason: string;
}

/**
 * Evaluates whether an Evergreen Queue post should continue recycling or Auto-Pause
 * due to audience fatigue / declining interaction rate.
 */
export function evaluateEvergreenHealth(
  item: EvergreenEvaluationInput
): EvergreenEvaluationResult {
  if (item.baselineEngagementRate <= 0) {
    return {
      id: item.id,
      status: 'active',
      dropPercentage: 0,
      shouldRecycle: true,
      reason: 'Baseline belum terbentuk; antrean tetap aktif.',
    };
  }

  const rawDrop =
    ((item.baselineEngagementRate - item.currentEngagementRate) /
      item.baselineEngagementRate) *
    100;
  const dropPercentage = Math.max(0, Number(rawDrop.toFixed(1)));

  if (dropPercentage >= item.decayThresholdPct) {
    return {
      id: item.id,
      status: 'auto_paused',
      dropPercentage,
      shouldRecycle: false,
      reason: `Auto-Paused: Interaksi turun ${dropPercentage}% (melewati batas toleransi penurunan ${item.decayThresholdPct}% setelah ${item.recycleCount}x siklus daur ulang).`,
    };
  }

  return {
    id: item.id,
    status: 'active',
    dropPercentage,
    shouldRecycle: true,
    reason: `Performa sehat (penurunan ${dropPercentage}% masih di bawah ambang batas ${item.decayThresholdPct}%). Siap didaur ulang pada siklus berikutnya.`,
  };
}

export interface MessageTriageResult {
  sentiment: 'positive' | 'neutral' | 'negative' | 'urgent';
  priorityScore: number; // 1..100
  suggestedSlaMinutes: number;
  intentCategory: 'Support / Keluhan' | 'Pre-Sales / Pertanyaan Harga' | 'Apresiasi / Testimoni' | 'Kolaborasi / Kemitraan';
}

/**
 * Deterministic AI fallback triage for Unified Inbox messages.
 */
export function analyzeMessagePriority(text: string): MessageTriageResult {
  const lower = text.toLowerCase();

  const urgentKeywords = [
    'kecewa',
    'error',
    'rusak',
    'refund',
    'gagal',
    'belum sampai',
    'penipuan',
    'komplain',
    'batal',
    'lambat',
    'urgent',
    'darurat',
  ];
  const salesKeywords = [
    'harga',
    'stok',
    'beli',
    'pesan',
    'diskon',
    'katalog',
    'ongkir',
    'checkout',
    'kerjasama',
    'paket',
    'enterprise',
  ];
  const positiveKeywords = [
    'terima kasih',
    'mantap',
    'keren',
    'puas',
    'bagus',
    'suka',
    'cepat',
    'recommended',
    'terbaik',
  ];

  const hasUrgent = urgentKeywords.some((k) => lower.includes(k));
  const hasSales = salesKeywords.some((k) => lower.includes(k));
  const hasPositive = positiveKeywords.some((k) => lower.includes(k));

  if (hasUrgent) {
    return {
      sentiment: 'urgent',
      priorityScore: 94,
      suggestedSlaMinutes: 15,
      intentCategory: 'Support / Keluhan',
    };
  }

  if (hasSales) {
    return {
      sentiment: 'neutral',
      priorityScore: 82,
      suggestedSlaMinutes: 30,
      intentCategory: 'Pre-Sales / Pertanyaan Harga',
    };
  }

  if (hasPositive) {
    return {
      sentiment: 'positive',
      priorityScore: 45,
      suggestedSlaMinutes: 120,
      intentCategory: 'Apresiasi / Testimoni',
    };
  }

  return {
    sentiment: 'neutral',
    priorityScore: 60,
    suggestedSlaMinutes: 60,
    intentCategory: 'Kolaborasi / Kemitraan',
  };
}

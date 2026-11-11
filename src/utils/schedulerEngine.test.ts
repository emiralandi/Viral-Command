import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseBulkCsv,
  calculateBestTimeSlot,
  evaluateEvergreenHealth,
  analyzeMessagePriority,
} from './schedulerEngine';

test('parseBulkCsv validates multi-platform CSV rows and reports invalid rows accurately', () => {
  const sampleCsv = [
    'content,platforms,scheduled_at,media_url,evergreen_category',
    '"Peluncuran koleksi Kopi Arabika Gayo edisi terbatas minggu ini!",Instagram|TikTok|WooCommerce,2026-11-05T19:00:00Z,https://cdn.brand.id/gayo.jpg,Product Launch',
    '"Tips optimasi konversi toko online B2B di kuartal keempat.",LinkedIn|X/Twitter|WordPress,2026-11-06T09:30:00Z,,Thought Leadership',
    '"Hi",Instagram,2026-11-07T10:00:00Z,,General',
    '"Postingan dengan platform salah",FakeBook|Instagram,2026-11-07T10:00:00Z,,General',
  ].join('\n');

  const result = parseBulkCsv(sampleCsv);
  assert.equal(result.summary.totalRows, 4);
  assert.equal(result.summary.validCount, 2);
  assert.equal(result.summary.errorCount, 2);
  assert.equal(result.summary.targetPlatformCount, 6);
  assert.deepEqual(result.validRows[0].platforms, ['Instagram', 'TikTok', 'WooCommerce']);
  assert.equal(result.errors[0].rowNumber, 4);
  assert.equal(result.errors[1].rowNumber, 5);
});

test('calculateBestTimeSlot identifies peak engagement window and computes uplift percentage', () => {
  const recommendation = calculateBestTimeSlot('Instagram', [
    { dayName: 'Senin', hour: 10, engagementRate: 3.2, audienceOnlinePct: 54 },
    { dayName: 'Rabu', hour: 19, engagementRate: 6.8, audienceOnlinePct: 88 },
    { dayName: 'Jumat', hour: 14, engagementRate: 4.1, audienceOnlinePct: 62 },
  ]);

  assert.equal(recommendation.bestDay, 'Rabu');
  assert.equal(recommendation.bestHourFormatted, '19:00 WIB');
  assert.equal(recommendation.expectedEngagementRate, 6.8);
  assert.equal(recommendation.upliftPct > 30, true);
});

test('evaluateEvergreenHealth triggers auto_paused when engagement drops past threshold', () => {
  const healthy = evaluateEvergreenHealth({
    id: 'ev-1',
    title: 'Panduan SEO Lokal',
    baselineEngagementRate: 5.0,
    currentEngagementRate: 4.2, // 16% drop
    decayThresholdPct: 30,
    recycleCount: 4,
  });
  assert.equal(healthy.status, 'active');
  assert.equal(healthy.shouldRecycle, true);

  const decayed = evaluateEvergreenHealth({
    id: 'ev-2',
    title: 'Promo Flash Sale Lama',
    baselineEngagementRate: 6.0,
    currentEngagementRate: 3.3, // 45% drop
    decayThresholdPct: 30,
    recycleCount: 9,
  });
  assert.equal(decayed.status, 'auto_paused');
  assert.equal(decayed.shouldRecycle, false);
  assert.equal(decayed.dropPercentage, 45);
});

test('analyzeMessagePriority routes urgent complaints and pre-sales inquiries accurately', () => {
  const complaint = analyzeMessagePriority(
    'Halo admin, pesanan saya belum sampai dan produknya rusak, mohon refund segera!'
  );
  assert.equal(complaint.sentiment, 'urgent');
  assert.equal(complaint.priorityScore >= 90, true);
  assert.equal(complaint.suggestedSlaMinutes, 15);

  const presales = analyzeMessagePriority(
    'Boleh minta katalog harga grosir dan estimasi ongkir ke Surabaya?'
  );
  assert.equal(presales.intentCategory, 'Pre-Sales / Pertanyaan Harga');
  assert.equal(presales.priorityScore >= 75, true);
});

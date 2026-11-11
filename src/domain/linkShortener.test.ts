import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateShortSlug,
  buildUtmUrl,
  buildSocialShareLink,
  INITIAL_SHORT_LINKS,
  computeUserShareRankings,
  formatShortLinkUrl,
  BRANDED_SHORT_DOMAIN,
} from './linkShortener';

test('1. generateShortSlug creates random string of expected length', () => {
  const slug1 = generateShortSlug(6);
  const slug2 = generateShortSlug(8);
  assert.equal(slug1.length, 6);
  assert.equal(slug2.length, 8);
  assert.match(slug1, /^[a-z0-9]+$/);
});

test('2. buildUtmUrl attaches campaign UTM parameters accurately', () => {
  const base = 'https://store.nusantararoasters.id/product';
  const withUtm = buildUtmUrl(base, {
    source: 'instagram',
    medium: 'social_story',
    campaign: 'launch_q4',
  });
  assert.match(withUtm, /utm_source=instagram/);
  assert.match(withUtm, /utm_medium=social_story/);
  assert.match(withUtm, /utm_campaign=launch_q4/);
});

test('3. buildSocialShareLink creates correct WhatsApp, Telegram, X, and LinkedIn URLs', () => {
  const shortUrl = 'https://viralcommand.io/s/promo-kopi';
  const title = 'Promo Kopi Nusantara';

  const wa = buildSocialShareLink('whatsapp', shortUrl, title);
  assert.match(wa, /^https:\/\/api\.whatsapp\.com\/send\?text=/);
  assert.match(wa, /promo-kopi/);

  const tg = buildSocialShareLink('telegram', shortUrl, title);
  assert.match(tg, /^https:\/\/t\.me\/share\/url\?url=/);

  const tw = buildSocialShareLink('twitter', shortUrl, title);
  assert.match(tw, /^https:\/\/twitter\.com\/intent\/tweet\?url=/);

  const li = buildSocialShareLink('linkedin', shortUrl, title);
  assert.match(li, /^https:\/\/www\.linkedin\.com\/sharing\/share-offsite\/\?url=/);

  const fb = buildSocialShareLink('facebook', shortUrl, title);
  assert.match(fb, /^https:\/\/www\.facebook\.com\/sharer\/sharer\.php\?u=/);
});

test('4. Initial seed links contain valid metrics, comments, and daily tracking', () => {
  assert.ok(INITIAL_SHORT_LINKS.length >= 3);
  const first = INITIAL_SHORT_LINKS[0];
  assert.ok(first.metrics.totalClicks > 0);
  assert.ok(first.metrics.commentsLog.length > 0);
  assert.ok(first.metrics.dailyClicks.length > 0);
});

test('5. computeUserShareRankings accurately aggregates and ranks users by performance', () => {
  const rankings = computeUserShareRankings(INITIAL_SHORT_LINKS);

  assert.ok(Array.isArray(rankings));
  assert.ok(rankings.length >= 3);

  // Default sort should be descending by totalClicks
  for (let i = 0; i < rankings.length - 1; i++) {
    assert.ok(
      rankings[i].totalClicks >= rankings[i + 1].totalClicks,
      `Expected ${rankings[i].totalClicks} >= ${rankings[i + 1].totalClicks}`
    );
  }

  // Top performer has valid metrics
  const top = rankings[0];
  assert.ok(top.totalClicks > 0);
  assert.ok(top.totalShares > 0);
  assert.ok(top.viralityScore > 0);
  assert.ok(top.userName.length > 0);
});

test('6. computeUserShareRankings filters by category and isolates ranking accurately', () => {
  // Filter by 'lomba bulan November 2026'
  const lombaRankings = computeUserShareRankings(
    INITIAL_SHORT_LINKS,
    undefined,
    'lomba bulan November 2026'
  );

  assert.ok(lombaRankings.length > 0);
  // In 'lomba bulan November 2026', siti.rahma has 490 clicks, rian has 412, emiralandi has 348
  const topUser = lombaRankings[0];
  assert.equal(topUser.userEmail, 'siti.rahma@nusantararoasters.id');
  assert.equal(topUser.totalClicks, 490);

  // Filter by 'B2B Q4 2026'
  const b2bRankings = computeUserShareRankings(
    INITIAL_SHORT_LINKS,
    undefined,
    'B2B Q4 2026'
  );
  assert.equal(b2bRankings[0].userEmail, 'emiralandi@gmail.com');
  assert.equal(b2bRankings[0].totalClicks, 194);
});

test('7. formatShortLinkUrl outputs consistent vcmd.ly branded URLs matching screenshot', () => {
  assert.equal(
    formatShortLinkUrl('/s/deazultah2026', 'vcmd.ly', true),
    'https://vcmd.ly/s/deazultah2026'
  );
  assert.equal(
    formatShortLinkUrl('deazultah2026', 'vcmd.ly', false),
    'vcmd.ly/s/deazultah2026'
  );
  assert.equal(
    formatShortLinkUrl('https://viral-command.ai.studio/s/deazultah2026', 'vcmd.ly', true),
    'https://vcmd.ly/s/deazultah2026'
  );
});

test('8. formatShortLinkUrl supports user custom domain www.indonesiadigital.id as default', () => {
  assert.equal(
    formatShortLinkUrl('/s/deazultah2026', 'indonesiadigital.id', true),
    'https://www.indonesiadigital.id/s/deazultah2026'
  );
  assert.equal(
    formatShortLinkUrl('deazultah2026', 'indonesiadigital.id', false),
    'www.indonesiadigital.id/s/deazultah2026'
  );
  // Default parameter test
  assert.equal(
    formatShortLinkUrl('promo-natal'),
    'https://www.indonesiadigital.id/s/promo-natal'
  );
});


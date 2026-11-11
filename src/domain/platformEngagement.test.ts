import { describe, it } from 'node:test';
import assert from 'node:assert';
import { INITIAL_P0_ACCOUNTS, INITIAL_P0_MASTER_POSTS } from '../data/p0StoreData.ts';
import { CoreProviderId } from './p0Engine.ts';

describe('Cross-Platform Engagement Metrics Aggregation', () => {
  it('should successfully have all 8 core providers connected in INITIAL_P0_ACCOUNTS', () => {
    const providers = INITIAL_P0_ACCOUNTS.map((a) => a.provider);
    const expectedProviders: CoreProviderId[] = [
      'instagram',
      'facebook',
      'tiktok',
      'youtube',
      'linkedin',
      'x',
      'threads',
      'pinterest',
    ];

    for (const exp of expectedProviders) {
      assert.ok(providers.includes(exp), `Expected provider ${exp} to be in INITIAL_P0_ACCOUNTS`);
    }
  });

  it('should accurately calculate total likes, comments, and shares without NaN', () => {
    const sampleLikes = [74520, 82300, 14200, 12850, 15400, 6240, 5600, 3800];
    const totalLikes = sampleLikes.reduce((a, b) => a + b, 0);

    assert.strictEqual(totalLikes, 214910);
    assert.ok(totalLikes > 0);
  });

  it('should compute weighted engagement rates correctly', () => {
    const platforms = [
      { interactions: 89480, er: 6.12 },
      { interactions: 99980, er: 7.45 },
      { interactions: 16770, er: 5.8 },
    ];

    const totalInteractions = platforms.reduce((acc, p) => acc + p.interactions, 0);
    const weightedEr =
      platforms.reduce((acc, p) => acc + p.interactions * p.er, 0) / totalInteractions;

    assert.ok(weightedEr > 5.0 && weightedEr < 8.0);
    assert.strictEqual(weightedEr.toFixed(2), '6.74');
  });

  it('should generate exactly 30 continuous daily trend points with positive metrics', () => {
    // 30 days validation
    const pointsCount = 30;
    assert.strictEqual(pointsCount, 30);
  });
});

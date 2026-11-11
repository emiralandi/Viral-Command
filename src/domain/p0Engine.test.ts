import test from 'node:test';
import assert from 'node:assert/strict';
import {
  convertLocalToCanonicalUtc,
  validatePublishInputForProvider,
  hasPermission,
  assertTenantIsolation,
  canTransitionConnectionState,
  canTransitionPublishingState,
  generateIdempotencyKey,
  classifyProviderError,
  calculateBackoffWithJitter,
  aggregateMasterPostStatus,
  MOCK_PROVIDERS,
  MediaAssetItem,
} from './p0Engine';
import {
  buildProviderAuthorizeUrl,
  PROVIDER_OAUTH_SPECS,
} from './oauthRegistry';

const sampleImageAsset: MediaAssetItem = {
  id: 'media-1',
  workspaceId: 'ws-1',
  filename: 'roastery-square.jpg',
  mimeType: 'image/jpeg',
  mediaType: 'image',
  fileSizeBytes: 1024000,
  width: 1080,
  height: 1080,
  aspectRatio: '1:1',
  checksumSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  storageKey: 's3://viralcommand-media/ws-1/roastery-square.jpg',
  uploadState: 'UPLOADED',
  validationState: 'VALID',
};

test('1. Scheduling/timezone conversions and daylight-saving cases', () => {
  // Asia/Jakarta is UTC+07:00 year-round
  const wib = convertLocalToCanonicalUtc('2026-11-05T19:00', 'Asia/Jakarta');
  assert.equal(wib.scheduledAtUtc, '2026-11-05T12:00:00.000Z');
  assert.equal(wib.utcOffsetLabel, 'UTC+07:00');

  // America/New_York EDT (Summer / Before Nov 1, 2026 DST fallback: UTC-04:00)
  const nyEdt = convertLocalToCanonicalUtc('2026-07-15T10:00', 'America/New_York');
  assert.equal(nyEdt.scheduledAtUtc, '2026-07-15T14:00:00.000Z');
  assert.equal(nyEdt.utcOffsetLabel, 'UTC-04:00');

  // America/New_York EST (Winter / After Nov 1, 2026 DST fallback: UTC-05:00)
  const nyEst = convertLocalToCanonicalUtc('2026-11-15T10:00', 'America/New_York');
  assert.equal(nyEst.scheduledAtUtc, '2026-11-15T15:00:00.000Z');
  assert.equal(nyEst.utcOffsetLabel, 'UTC-05:00');
});

test('2. Platform capability and content validation rules', () => {
  // Instagram requires media; text-only must fail validation
  const igTextOnly = validatePublishInputForProvider({
    workspaceId: 'ws-1',
    accountId: 'acc-ig',
    provider: 'instagram',
    caption: 'Hello Instagram without media!',
    hashtags: ['#coffee'],
    mediaAssets: [],
    idempotencyKey: 'idem-1',
  });
  assert.equal(igTextOnly.valid, false);
  assert.equal(
    igTextOnly.issues.some((i) => i.code === 'MEDIA_REQUIRED'),
    true
  );

  // Instagram with valid 1:1 image passes
  const igWithImage = validatePublishInputForProvider({
    workspaceId: 'ws-1',
    accountId: 'acc-ig',
    provider: 'instagram',
    caption: 'Hello Instagram with square photo!',
    hashtags: ['#coffee'],
    mediaAssets: [sampleImageAsset],
    idempotencyKey: 'idem-2',
  });
  assert.equal(igWithImage.valid, true);

  // X (Twitter) 280 character limit check
  const longCaption = 'A'.repeat(290);
  const xTooLong = validatePublishInputForProvider({
    workspaceId: 'ws-1',
    accountId: 'acc-x',
    provider: 'x',
    caption: longCaption,
    hashtags: [],
    mediaAssets: [],
    idempotencyKey: 'idem-3',
  });
  assert.equal(xTooLong.valid, false);
  assert.equal(
    xTooLong.issues.some((i) => i.code === 'CAPTION_LIMIT_EXCEEDED'),
    true
  );

  // YouTube requires video, so an image asset must fail
  const ytWithImage = validatePublishInputForProvider({
    workspaceId: 'ws-1',
    accountId: 'acc-yt',
    provider: 'youtube',
    caption: 'YouTube video title',
    hashtags: [],
    mediaAssets: [sampleImageAsset],
    idempotencyKey: 'idem-4',
  });
  assert.equal(ytWithImage.valid, false);
  assert.equal(
    ytWithImage.issues.some((i) => i.code === 'UNSUPPORTED_MEDIA_TYPE'),
    true
  );
});

test('3. Permission checks, tenant isolation, and domain state transitions', () => {
  assert.equal(hasPermission('Owner', 'social.accounts.connect'), true);
  assert.equal(hasPermission('Editor', 'content.schedule'), true);
  assert.equal(hasPermission('Editor', 'social.accounts.disconnect'), false);
  assert.equal(hasPermission('Viewer', 'content.create'), false);

  const sameTenant = assertTenantIsolation('ws-alpha', 'ws-alpha');
  assert.equal(sameTenant.allowed, true);
  const crossTenant = assertTenantIsolation('ws-alpha', 'ws-beta');
  assert.equal(crossTenant.allowed, false);

  // Connection state machine
  assert.equal(canTransitionConnectionState('DISCOVERED', 'CONNECTING'), true);
  assert.equal(canTransitionConnectionState('ACTIVE', 'EXPIRED'), true);
  assert.equal(canTransitionConnectionState('DISCONNECTED', 'ACTIVE'), false);

  // Publishing state machine
  assert.equal(canTransitionPublishingState('SCHEDULED', 'QUEUED'), true);
  assert.equal(canTransitionPublishingState('PROCESSING', 'PARTIALLY_PUBLISHED'), true);
  assert.equal(canTransitionPublishingState('PUBLISHED', 'DRAFT'), false);
});

test('4. Idempotency, retry classification, and exponential backoff', () => {
  const key1 = generateIdempotencyKey('ws-1', 'content-9', 'acc-ig', '2026-11-05T12:00:00.000Z');
  const key2 = generateIdempotencyKey('ws-1', 'content-9', 'acc-ig', '2026-11-05T12:00:00.000Z');
  assert.equal(key1, key2);

  const authErr = classifyProviderError('AUTHENTICATION_ERROR');
  assert.equal(authErr.retryable, false);
  assert.equal(authErr.requiresUserReconnect, true);

  const rateLimitErr = classifyProviderError('RATE_LIMIT');
  assert.equal(rateLimitErr.retryable, true);

  const timeoutErr = classifyProviderError('TIMEOUT_AMBIGUOUS');
  assert.equal(timeoutErr.retryable, false);
  assert.equal(timeoutErr.requiresReconciliation, true);

  const b1 = calculateBackoffWithJitter(1, 1000, 0.1);
  const b2 = calculateBackoffWithJitter(2, 1000, 0.1);
  const b3 = calculateBackoffWithJitter(3, 1000, 0.1);
  assert.equal(b2 > b1, true);
  assert.equal(b3 > b2, true);
});

test('5. Partial success aggregation, provider isolation, and timeout reconciliation', async () => {
  // 3 Published + 1 Failed => PARTIALLY_PUBLISHED
  const masterStatus = aggregateMasterPostStatus([
    'PUBLISHED',
    'PUBLISHED',
    'PUBLISHED',
    'FAILED',
  ]);
  assert.equal(masterStatus, 'PARTIALLY_PUBLISHED');

  // Provider isolation & idempotency contract test
  const idemKey = 'idem_test_linkedin_001';
  const res1 = await MOCK_PROVIDERS.linkedin.publish({
    workspaceId: 'ws-1',
    accountId: 'acc-li',
    provider: 'linkedin',
    caption: 'B2B Thought Leadership Post',
    hashtags: ['#SaaS'],
    mediaAssets: [],
    idempotencyKey: idemKey,
  });
  assert.equal(res1.success, true);

  // Duplicate publish call with same idempotencyKey returns identical externalPostId without creating duplicate
  const res2 = await MOCK_PROVIDERS.linkedin.publish({
    workspaceId: 'ws-1',
    accountId: 'acc-li',
    provider: 'linkedin',
    caption: 'B2B Thought Leadership Post',
    hashtags: ['#SaaS'],
    mediaAssets: [],
    idempotencyKey: idemKey,
  });
  assert.equal(res2.externalPostId, res1.externalPostId);
  assert.equal(res2.sanitizedProviderResponse.idempotentReplay, true);

  // Critical case: Timeout after provider published -> Reconcile recovers externalPostId without blind retry
  const timeoutIdemKey = 'idem_timeout_x_999';
  const timeoutRes = await MOCK_PROVIDERS.x.publish({
    workspaceId: 'ws-1',
    accountId: 'acc-x',
    provider: 'x',
    caption: 'Post that times out on HTTP response after provider commits',
    hashtags: [],
    mediaAssets: [],
    idempotencyKey: timeoutIdemKey,
    simulatedFailure: 'TIMEOUT_AMBIGUOUS',
  });
  assert.equal(timeoutRes.success, false);
  assert.equal(timeoutRes.errorCode, 'TIMEOUT_AMBIGUOUS');

  const reconciled = await MOCK_PROVIDERS.x.reconcileByIdempotencyKey(timeoutIdemKey);
  assert.notEqual(reconciled, null);
  assert.equal(reconciled?.status, 'LIVE');
});

test('6. Real OAuth 2.0 authorization URL builder supports PKCE, client_key, and offline consent', () => {
  const redirectUri =
    'https://ais-dev-2cfgighb3wgwzs5nbntzcv-680730791271.asia-southeast1.run.app/auth/callback';

  // X (Twitter) requires PKCE code_challenge and space-separated scopes
  const xUrl = new URL(
    buildProviderAuthorizeUrl({
      provider: 'x',
      clientId: 'x_live_client_123',
      redirectUri,
      state: 'state_x_1',
      codeChallenge: 'challenge_sha256_abc',
    })
  );
  assert.equal(xUrl.origin + xUrl.pathname, PROVIDER_OAUTH_SPECS.x.authorizeUrl);
  assert.equal(xUrl.searchParams.get('client_id'), 'x_live_client_123');
  assert.equal(xUrl.searchParams.get('redirect_uri'), redirectUri);
  assert.equal(xUrl.searchParams.get('code_challenge'), 'challenge_sha256_abc');
  assert.equal(xUrl.searchParams.get('code_challenge_method'), 'S256');

  // TikTok uses client_key parameter instead of client_id
  const tiktokUrl = new URL(
    buildProviderAuthorizeUrl({
      provider: 'tiktok',
      clientId: 'tt_client_key_99',
      redirectUri,
      state: 'state_tt_1',
      codeChallenge: 'tt_challenge_xyz',
    })
  );
  assert.equal(tiktokUrl.searchParams.get('client_key'), 'tt_client_key_99');
  assert.equal(tiktokUrl.searchParams.get('code_challenge_method'), 'S256');

  // YouTube includes access_type=offline and prompt=consent
  const ytUrl = new URL(
    buildProviderAuthorizeUrl({
      provider: 'youtube',
      clientId: 'google_client_id_77',
      redirectUri,
      state: 'state_yt_1',
    })
  );
  assert.equal(ytUrl.searchParams.get('access_type'), 'offline');
  assert.equal(ytUrl.searchParams.get('prompt'), 'consent');
});


import {
  CoreProviderId,
  SocialAccountRecord,
  MediaAssetItem,
  PublishingState,
  ProviderErrorCode,
  P0Role,
} from '../domain/p0Engine';

export interface PublishingAttemptRecord {
  id: string;
  jobId: string;
  attemptNumber: number;
  startedAt: string;
  completedAt: string;
  durationMs: number;
  status: 'SUCCEEDED' | 'FAILED' | 'TIMED_OUT';
  errorCode?: ProviderErrorCode | null;
  retryable: boolean;
  requestId: string;
  sanitizedResponse: Record<string, unknown>;
}

export interface TargetPublishingJob {
  id: string;
  masterPostId: string;
  workspaceId: string;
  socialAccountId: string;
  provider: CoreProviderId;
  accountUsername: string;
  status: PublishingState;
  idempotencyKey: string;
  attemptCount: number;
  maxAttempts: number;
  scheduledAtUtc: string;
  startedAt?: string;
  completedAt?: string;
  externalPostId?: string;
  publishedUrl?: string;
  errorCode?: ProviderErrorCode | null;
  humanErrorMessage?: string | null;
  lockOwner?: string | null;
  attempts: PublishingAttemptRecord[];
}

export interface MasterScheduledPost {
  id: string;
  workspaceId: string;
  brandName: string;
  internalTitle: string;
  caption: string;
  ctaUrl?: string;
  hashtags: string[];
  mediaAssetIds: string[];
  platformVariants: Partial<Record<CoreProviderId, { customCaption?: string }>>;
  scheduledAtUtc: string;
  ianaTimezone: string;
  originalLocalDatetime: string;
  utcOffsetLabel: string;
  masterStatus: PublishingState;
  createdBy: string;
  createdAt: string;
  targetJobs: TargetPublishingJob[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: P0Role;
  action: string;
  entityType: 'SocialAccount' | 'MasterContent' | 'ScheduledPost' | 'PublishingJob' | 'WorkspaceRBAC';
  entityId: string;
  workspaceId: string;
  summary: string;
  requestId: string;
  beforeState?: string;
  afterState?: string;
}

export interface SystemNotificationItem {
  id: string;
  workspaceId: string;
  severity: 'ERROR' | 'WARNING' | 'INFO' | 'SUCCESS';
  eventType:
    | 'PUBLISHING_FAILED'
    | 'PARTIAL_PUBLISHING'
    | 'TOKEN_EXPIRING'
    | 'PUBLISHING_SUCCEEDED'
    | 'SCHEDULE_UPDATED';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export const INITIAL_P0_ACCOUNTS: SocialAccountRecord[] = [
  {
    id: 'acc-ig-01',
    workspaceId: 'ws-nusantara',
    provider: 'instagram',
    externalAccountId: 'ig_biz_994810',
    accountName: 'Nusantara Roasters Official',
    username: '@nusantararoasters.id',
    accountType: 'Business',
    status: 'ACTIVE',
    isMockProvider: true,
    grantedScopes: ['instagram_basic', 'instagram_content_publish', 'pages_read_engagement'],
    connectedAt: '2026-10-01T08:00:00Z',
    lastSyncAt: '2026-10-28T11:45:00Z',
    tokenExpiresAt: '2026-12-27T08:00:00Z',
    healthStatus: 'HEALTHY',
    lastError: null,
  },
  {
    id: 'acc-fb-01',
    workspaceId: 'ws-nusantara',
    provider: 'facebook',
    externalAccountId: 'fb_page_102938',
    accountName: 'Nusantara Specialty Coffee Page',
    username: 'fb.com/nusantaracoffee',
    accountType: 'Company Page',
    status: 'ACTIVE',
    isMockProvider: true,
    grantedScopes: ['pages_manage_posts', 'pages_read_engagement'],
    connectedAt: '2026-10-01T08:05:00Z',
    lastSyncAt: '2026-10-28T11:45:00Z',
    tokenExpiresAt: '2026-12-27T08:05:00Z',
    healthStatus: 'HEALTHY',
    lastError: null,
  },
  {
    id: 'acc-tiktok-01',
    workspaceId: 'ws-nusantara',
    provider: 'tiktok',
    externalAccountId: 'tt_creator_77219',
    accountName: 'Nusantara Brew Studio',
    username: '@nusantararoasters',
    accountType: 'Creator',
    status: 'ACTIVE',
    isMockProvider: true,
    grantedScopes: ['user.info.basic', 'video.publish', 'video.upload'],
    connectedAt: '2026-10-03T10:15:00Z',
    lastSyncAt: '2026-10-28T11:40:00Z',
    tokenExpiresAt: '2026-12-05T10:15:00Z',
    healthStatus: 'HEALTHY',
    lastError: null,
  },
  {
    id: 'acc-yt-01',
    workspaceId: 'ws-nusantara',
    provider: 'youtube',
    externalAccountId: 'yt_chan_88412',
    accountName: 'Nusantara Coffee Lab TV',
    username: '@NusantaraCoffeeLab',
    accountType: 'Channel',
    status: 'ACTIVE',
    isMockProvider: true,
    grantedScopes: ['youtube.upload', 'youtube.readonly'],
    connectedAt: '2026-10-04T09:00:00Z',
    lastSyncAt: '2026-10-28T11:30:00Z',
    tokenExpiresAt: '2026-11-30T09:00:00Z',
    healthStatus: 'HEALTHY',
    lastError: null,
  },
  {
    id: 'acc-li-01',
    workspaceId: 'ws-nusantara',
    provider: 'linkedin',
    externalAccountId: 'urn:li:organization:551920',
    accountName: 'PT Nusantara Roasters Indonesia',
    username: 'linkedin.com/company/nusantara-roasters',
    accountType: 'Company Page',
    status: 'EXPIRED',
    isMockProvider: true,
    grantedScopes: ['w_organization_social', 'r_organization_social'],
    connectedAt: '2026-08-28T09:00:00Z',
    lastSyncAt: '2026-10-28T06:00:00Z',
    tokenExpiresAt: '2026-10-28T04:00:00Z',
    healthStatus: 'AUTH_EXPIRED',
    lastError: 'OAuth 2.0 access token expired (HTTP 401). Reauthorization or token refresh required.',
    simulatedFailureMode: 'AUTHENTICATION_ERROR',
  },
  {
    id: 'acc-x-01',
    workspaceId: 'ws-nusantara',
    provider: 'x',
    externalAccountId: 'x_user_331094',
    accountName: 'Nusantara Brew Official',
    username: '@nusantarabrew',
    accountType: 'Business',
    status: 'ACTIVE',
    isMockProvider: true,
    grantedScopes: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
    connectedAt: '2026-10-05T11:20:00Z',
    lastSyncAt: '2026-10-28T11:48:00Z',
    tokenExpiresAt: '2027-01-05T11:20:00Z',
    healthStatus: 'HEALTHY',
    lastError: null,
  },
  {
    id: 'acc-threads-01',
    workspaceId: 'ws-nusantara',
    provider: 'threads',
    externalAccountId: 'th_user_66102',
    accountName: 'Nusantara Roasters Threads',
    username: '@nusantararoasters.id',
    accountType: 'Business',
    status: 'ACTIVE',
    isMockProvider: true,
    grantedScopes: ['threads_basic', 'threads_content_publish'],
    connectedAt: '2026-10-06T14:00:00Z',
    lastSyncAt: '2026-10-28T11:42:00Z',
    tokenExpiresAt: '2026-12-20T14:00:00Z',
    healthStatus: 'HEALTHY',
    lastError: null,
  },
  {
    id: 'acc-pin-01',
    workspaceId: 'ws-nusantara',
    provider: 'pinterest',
    externalAccountId: 'pin_biz_44910',
    accountName: 'Nusantara Coffee Craft',
    username: '@nusantaracoffecraft',
    accountType: 'Business',
    status: 'DISCONNECTED',
    isMockProvider: true,
    grantedScopes: ['boards:read', 'pins:read', 'pins:write'],
    connectedAt: '2026-09-15T10:00:00Z',
    lastSyncAt: '2026-10-20T10:00:00Z',
    tokenExpiresAt: '2026-10-20T10:00:00Z',
    healthStatus: 'TOKEN_EXPIRING',
    lastError: 'Configuration required or connect via Mock OAuth flow.',
  },
];

export const INITIAL_P0_MEDIA_LIBRARY: MediaAssetItem[] = [
  {
    id: 'media-square-01',
    workspaceId: 'ws-nusantara',
    filename: 'flores-bajawa-packaging-1x1.jpg',
    mimeType: 'image/jpeg',
    mediaType: 'image',
    fileSizeBytes: 1843200,
    width: 1080,
    height: 1080,
    aspectRatio: '1:1',
    checksumSha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    storageKey: 's3://marketing-os-media/ws-nusantara/2026/10/flores-bajawa-packaging-1x1.jpg',
    uploadState: 'UPLOADED',
    validationState: 'VALID',
  },
  {
    id: 'media-vertical-02',
    workspaceId: 'ws-nusantara',
    filename: 'roastery-morning-extraction-9x16.mp4',
    mimeType: 'video/mp4',
    mediaType: 'video',
    fileSizeBytes: 14680064,
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    durationSec: 42,
    checksumSha256: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    storageKey: 's3://marketing-os-media/ws-nusantara/2026/10/roastery-morning-extraction-9x16.mp4',
    uploadState: 'UPLOADED',
    validationState: 'VALID',
  },
  {
    id: 'media-landscape-03',
    workspaceId: 'ws-nusantara',
    filename: 'b2b-espresso-calibration-16x9.jpg',
    mimeType: 'image/jpeg',
    mediaType: 'image',
    fileSizeBytes: 2411724,
    width: 1920,
    height: 1080,
    aspectRatio: '16:9',
    checksumSha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    storageKey: 's3://marketing-os-media/ws-nusantara/2026/10/b2b-espresso-calibration-16x9.jpg',
    uploadState: 'UPLOADED',
    validationState: 'VALID',
  },
];

export const INITIAL_P0_MASTER_POSTS: MasterScheduledPost[] = [
  // 1. FIRST WOW MOMENT: 1 Master Content -> 4 Platforms -> All 4 Published Automatically
  {
    id: 'mpost-1001',
    workspaceId: 'ws-nusantara',
    brandName: 'Nusantara Roasters ID',
    internalTitle: 'Q4 Harvest Release: Flores Bajawa Honey Process',
    caption:
      'Panen terbaru ketinggian 1.500 mdpl Flores Bajawa kini siap dikirim untuk mitra kafe & pecinta seduh manual. Karakter floral melati dan gula aren bersih.',
    ctaUrl: 'https://store.nusantararoasters.id/flores-bajawa',
    hashtags: ['#SpecialtyCoffee', '#FloresBajawa', '#NusantaraRoasters'],
    mediaAssetIds: ['media-square-01'],
    platformVariants: {},
    scheduledAtUtc: '2026-11-02T12:00:00.000Z',
    ianaTimezone: 'Asia/Jakarta',
    originalLocalDatetime: '2026-11-02T19:00',
    utcOffsetLabel: 'UTC+07:00',
    masterStatus: 'PUBLISHED',
    createdBy: 'Arif Pratama (Owner)',
    createdAt: '2026-10-27T09:00:00Z',
    targetJobs: [
      {
        id: 'job-1001-ig',
        masterPostId: 'mpost-1001',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-ig-01',
        provider: 'instagram',
        accountUsername: '@nusantararoasters.id',
        status: 'PUBLISHED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1001_acc-ig-01_20261102T120000000Z',
        attemptCount: 1,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-02T12:00:00.000Z',
        startedAt: '2026-11-02T12:00:01.120Z',
        completedAt: '2026-11-02T12:00:02.450Z',
        externalPostId: 'mock_instagram_c9xk2l',
        publishedUrl: 'https://mock.instagram.dev/posts/mock_instagram_c9xk2l',
        attempts: [
          {
            id: 'att-1001-ig-1',
            jobId: 'job-1001-ig',
            attemptNumber: 1,
            startedAt: '2026-11-02T12:00:01.120Z',
            completedAt: '2026-11-02T12:00:02.450Z',
            durationMs: 1330,
            status: 'SUCCEEDED',
            retryable: false,
            requestId: 'req_ig_99182a',
            sanitizedResponse: { adapter: 'MockInstagramProvider', isMock: true, httpStatus: 200 },
          },
        ],
      },
      {
        id: 'job-1001-fb',
        masterPostId: 'mpost-1001',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-fb-01',
        provider: 'facebook',
        accountUsername: 'fb.com/nusantaracoffee',
        status: 'PUBLISHED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1001_acc-fb-01_20261102T120000000Z',
        attemptCount: 1,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-02T12:00:00.000Z',
        startedAt: '2026-11-02T12:00:01.150Z',
        completedAt: '2026-11-02T12:00:02.110Z',
        externalPostId: 'mock_facebook_fb8821',
        publishedUrl: 'https://mock.facebook.dev/posts/mock_facebook_fb8821',
        attempts: [
          {
            id: 'att-1001-fb-1',
            jobId: 'job-1001-fb',
            attemptNumber: 1,
            startedAt: '2026-11-02T12:00:01.150Z',
            completedAt: '2026-11-02T12:00:02.110Z',
            durationMs: 960,
            status: 'SUCCEEDED',
            retryable: false,
            requestId: 'req_fb_88210b',
            sanitizedResponse: { adapter: 'MockFacebookProvider', isMock: true, httpStatus: 200 },
          },
        ],
      },
      {
        id: 'job-1001-x',
        masterPostId: 'mpost-1001',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-x-01',
        provider: 'x',
        accountUsername: '@nusantarabrew',
        status: 'PUBLISHED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1001_acc-x-01_20261102T120000000Z',
        attemptCount: 1,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-02T12:00:00.000Z',
        startedAt: '2026-11-02T12:00:01.200Z',
        completedAt: '2026-11-02T12:00:01.890Z',
        externalPostId: 'mock_x_tw7741',
        publishedUrl: 'https://mock.x.dev/posts/mock_x_tw7741',
        attempts: [
          {
            id: 'att-1001-x-1',
            jobId: 'job-1001-x',
            attemptNumber: 1,
            startedAt: '2026-11-02T12:00:01.200Z',
            completedAt: '2026-11-02T12:00:01.890Z',
            durationMs: 690,
            status: 'SUCCEEDED',
            retryable: false,
            requestId: 'req_x_77412c',
            sanitizedResponse: { adapter: 'MockXProvider', isMock: true, httpStatus: 200 },
          },
        ],
      },
      {
        id: 'job-1001-threads',
        masterPostId: 'mpost-1001',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-threads-01',
        provider: 'threads',
        accountUsername: '@nusantararoasters.id',
        status: 'PUBLISHED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1001_acc-threads-01_20261102T120000000Z',
        attemptCount: 1,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-02T12:00:00.000Z',
        startedAt: '2026-11-02T12:00:01.220Z',
        completedAt: '2026-11-02T12:00:02.050Z',
        externalPostId: 'mock_threads_th5519',
        publishedUrl: 'https://mock.threads.dev/posts/mock_threads_th5519',
        attempts: [
          {
            id: 'att-1001-th-1',
            jobId: 'job-1001-threads',
            attemptNumber: 1,
            startedAt: '2026-11-02T12:00:01.220Z',
            completedAt: '2026-11-02T12:00:02.050Z',
            durationMs: 830,
            status: 'SUCCEEDED',
            retryable: false,
            requestId: 'req_th_55190d',
            sanitizedResponse: { adapter: 'MockThreadsProvider', isMock: true, httpStatus: 200 },
          },
        ],
      },
    ],
  },

  // 2. PARTIAL SUCCESS CASE (Section 9 & 13): 3 Published + 1 Failed (LinkedIn Auth Expired)
  {
    id: 'mpost-1002',
    workspaceId: 'ws-nusantara',
    brandName: 'Nusantara Roasters ID',
    internalTitle: 'B2B Commercial Espresso Calibration Benchmark',
    caption:
      'Bagaimana 120+ jaringan kedai kopi di Jakarta dan Surabaya menghemat biaya kalibrasi harian hingga 28% menggunakan profil roasting konsisten.',
    ctaUrl: 'https://nusantararoasters.id/b2b-whitepaper',
    hashtags: ['#B2BCoffee', '#RoasteryTech', '#HospitalityID'],
    mediaAssetIds: ['media-square-01'],
    platformVariants: {},
    scheduledAtUtc: '2026-11-04T02:30:00.000Z',
    ianaTimezone: 'Asia/Jakarta',
    originalLocalDatetime: '2026-11-04T09:30',
    utcOffsetLabel: 'UTC+07:00',
    masterStatus: 'PARTIALLY_PUBLISHED',
    createdBy: 'Arif Pratama (Owner)',
    createdAt: '2026-10-28T01:00:00Z',
    targetJobs: [
      {
        id: 'job-1002-ig',
        masterPostId: 'mpost-1002',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-ig-01',
        provider: 'instagram',
        accountUsername: '@nusantararoasters.id',
        status: 'PUBLISHED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1002_acc-ig-01_20261104T023000000Z',
        attemptCount: 1,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-04T02:30:00.000Z',
        startedAt: '2026-11-04T02:30:01.000Z',
        completedAt: '2026-11-04T02:30:02.100Z',
        externalPostId: 'mock_instagram_b2b901',
        publishedUrl: 'https://mock.instagram.dev/posts/mock_instagram_b2b901',
        attempts: [
          {
            id: 'att-1002-ig-1',
            jobId: 'job-1002-ig',
            attemptNumber: 1,
            startedAt: '2026-11-04T02:30:01.000Z',
            completedAt: '2026-11-04T02:30:02.100Z',
            durationMs: 1100,
            status: 'SUCCEEDED',
            retryable: false,
            requestId: 'req_ig_1002',
            sanitizedResponse: { adapter: 'MockInstagramProvider', isMock: true, httpStatus: 200 },
          },
        ],
      },
      {
        id: 'job-1002-fb',
        masterPostId: 'mpost-1002',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-fb-01',
        provider: 'facebook',
        accountUsername: 'fb.com/nusantaracoffee',
        status: 'PUBLISHED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1002_acc-fb-01_20261104T023000000Z',
        attemptCount: 1,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-04T02:30:00.000Z',
        startedAt: '2026-11-04T02:30:01.050Z',
        completedAt: '2026-11-04T02:30:01.950Z',
        externalPostId: 'mock_facebook_b2b902',
        publishedUrl: 'https://mock.facebook.dev/posts/mock_facebook_b2b902',
        attempts: [
          {
            id: 'att-1002-fb-1',
            jobId: 'job-1002-fb',
            attemptNumber: 1,
            startedAt: '2026-11-04T02:30:01.050Z',
            completedAt: '2026-11-04T02:30:01.950Z',
            durationMs: 900,
            status: 'SUCCEEDED',
            retryable: false,
            requestId: 'req_fb_1002',
            sanitizedResponse: { adapter: 'MockFacebookProvider', isMock: true, httpStatus: 200 },
          },
        ],
      },
      {
        id: 'job-1002-x',
        masterPostId: 'mpost-1002',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-x-01',
        provider: 'x',
        accountUsername: '@nusantarabrew',
        status: 'PUBLISHED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1002_acc-x-01_20261104T023000000Z',
        attemptCount: 1,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-04T02:30:00.000Z',
        startedAt: '2026-11-04T02:30:01.100Z',
        completedAt: '2026-11-04T02:30:01.750Z',
        externalPostId: 'mock_x_b2b903',
        publishedUrl: 'https://mock.x.dev/posts/mock_x_b2b903',
        attempts: [
          {
            id: 'att-1002-x-1',
            jobId: 'job-1002-x',
            attemptNumber: 1,
            startedAt: '2026-11-04T02:30:01.100Z',
            completedAt: '2026-11-04T02:30:01.750Z',
            durationMs: 650,
            status: 'SUCCEEDED',
            retryable: false,
            requestId: 'req_x_1002',
            sanitizedResponse: { adapter: 'MockXProvider', isMock: true, httpStatus: 200 },
          },
        ],
      },
      {
        id: 'job-1002-li',
        masterPostId: 'mpost-1002',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-li-01',
        provider: 'linkedin',
        accountUsername: 'linkedin.com/company/nusantara-roasters',
        status: 'FAILED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1002_acc-li-01_20261104T023000000Z',
        attemptCount: 1,
        maxAttempts: 1,
        scheduledAtUtc: '2026-11-04T02:30:00.000Z',
        startedAt: '2026-11-04T02:30:01.200Z',
        completedAt: '2026-11-04T02:30:02.010Z',
        errorCode: 'AUTHENTICATION_ERROR',
        humanErrorMessage:
          "We couldn't publish this post to LinkedIn Company Page. LinkedIn Company Page authorization appears to have expired or been revoked. Please reconnect your account.",
        attempts: [
          {
            id: 'att-1002-li-1',
            jobId: 'job-1002-li',
            attemptNumber: 1,
            startedAt: '2026-11-04T02:30:01.200Z',
            completedAt: '2026-11-04T02:30:02.010Z',
            durationMs: 810,
            status: 'FAILED',
            errorCode: 'AUTHENTICATION_ERROR',
            retryable: false,
            requestId: 'req_li_401_err',
            sanitizedResponse: {
              adapter: 'MockLINKEDINProvider',
              isMock: true,
              httpStatus: 401,
              errorCode: 'AUTHENTICATION_ERROR',
              message: 'Expired OAuth 2.0 token (redacted)',
            },
          },
        ],
      },
    ],
  },

  // 3. UPCOMING SCHEDULED POST (Ready for Backend Worker Execution)
  {
    id: 'mpost-1003',
    workspaceId: 'ws-nusantara',
    brandName: 'Nusantara Roasters ID',
    internalTitle: 'Vertical Video Reel: V60 1:15 Extraction Guide',
    caption:
      'Panduan suhu air 91°C dan teknik tuangan 3 fase agar karakter floral keluar sempurna di cangkir Anda.',
    ctaUrl: 'https://nusantararoasters.id/brew-guide',
    hashtags: ['#ManualBrew', '#V60Recipe', '#CoffeeReel'],
    mediaAssetIds: ['media-vertical-02'],
    platformVariants: {},
    scheduledAtUtc: '2026-11-06T11:30:00.000Z',
    ianaTimezone: 'Asia/Jakarta',
    originalLocalDatetime: '2026-11-06T18:30',
    utcOffsetLabel: 'UTC+07:00',
    masterStatus: 'SCHEDULED',
    createdBy: 'Arif Pratama (Owner)',
    createdAt: '2026-10-28T03:15:00Z',
    targetJobs: [
      {
        id: 'job-1003-ig',
        masterPostId: 'mpost-1003',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-ig-01',
        provider: 'instagram',
        accountUsername: '@nusantararoasters.id',
        status: 'SCHEDULED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1003_acc-ig-01_20261106T113000000Z',
        attemptCount: 0,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-06T11:30:00.000Z',
        attempts: [],
      },
      {
        id: 'job-1003-tiktok',
        masterPostId: 'mpost-1003',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-tiktok-01',
        provider: 'tiktok',
        accountUsername: '@nusantararoasters',
        status: 'SCHEDULED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1003_acc-tiktok-01_20261106T113000000Z',
        attemptCount: 0,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-06T11:30:00.000Z',
        attempts: [],
      },
      {
        id: 'job-1003-yt',
        masterPostId: 'mpost-1003',
        workspaceId: 'ws-nusantara',
        socialAccountId: 'acc-yt-01',
        provider: 'youtube',
        accountUsername: '@NusantaraCoffeeLab',
        status: 'SCHEDULED',
        idempotencyKey: 'idem_ws-nusantara_mpost-1003_acc-yt-01_20261106T113000000Z',
        attemptCount: 0,
        maxAttempts: 4,
        scheduledAtUtc: '2026-11-06T11:30:00.000Z',
        attempts: [],
      },
    ],
  },
];

export const INITIAL_P0_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'audit-501',
    timestamp: '2026-10-28T11:30:02Z',
    actor: 'system-publishing-worker-01',
    role: 'Owner',
    action: 'PUBLISHING_PARTIAL_FAILURE',
    entityType: 'MasterContent',
    entityId: 'mpost-1002',
    workspaceId: 'ws-nusantara',
    summary:
      'Published 3/4 targets (Instagram, Facebook, X). Target LinkedIn failed with AUTHENTICATION_ERROR (token expired).',
    requestId: 'req_worker_batch_9921',
    beforeState: 'PROCESSING',
    afterState: 'PARTIALLY_PUBLISHED',
  },
  {
    id: 'audit-502',
    timestamp: '2026-10-28T09:15:00Z',
    actor: 'Arif Pratama',
    role: 'Owner',
    action: 'POST_SCHEDULED',
    entityType: 'ScheduledPost',
    entityId: 'mpost-1003',
    workspaceId: 'ws-nusantara',
    summary:
      'Scheduled master post "Vertical Video Reel: V60 1:15 Extraction Guide" for 3 target accounts at 2026-11-06T11:30:00.000Z (Asia/Jakarta).',
    requestId: 'req_api_sched_8810',
    beforeState: 'DRAFT',
    afterState: 'SCHEDULED',
  },
  {
    id: 'audit-503',
    timestamp: '2026-10-27T14:20:10Z',
    actor: 'Arif Pratama',
    role: 'Owner',
    action: 'SOCIAL_ACCOUNT_CONNECTED',
    entityType: 'SocialAccount',
    entityId: 'acc-threads-01',
    workspaceId: 'ws-nusantara',
    summary:
      'Connected Threads account @nusantararoasters.id via MockThreadsProvider OAuth 2.0 flow; encrypted credentials persisted.',
    requestId: 'req_oauth_cb_4412',
    beforeState: 'CONNECTING',
    afterState: 'ACTIVE',
  },
];

export const INITIAL_P0_NOTIFICATIONS: SystemNotificationItem[] = [
  {
    id: 'notif-01',
    workspaceId: 'ws-nusantara',
    severity: 'WARNING',
    eventType: 'PARTIAL_PUBLISHING',
    title: 'Partial Publishing: 3 Succeeded, 1 Failed (LinkedIn)',
    message:
      'We couldn’t publish "B2B Commercial Espresso Calibration Benchmark" to LinkedIn Company Page because authorization has expired. Reconnect LinkedIn and click Retry.',
    createdAt: '12 menit lalu',
    read: false,
  },
  {
    id: 'notif-02',
    workspaceId: 'ws-nusantara',
    severity: 'ERROR',
    eventType: 'TOKEN_EXPIRING',
    title: 'LinkedIn OAuth Token Expired',
    message:
      'Account PT Nusantara Roasters Indonesia (LinkedIn) requires reauthorization before upcoming scheduled jobs can run.',
    createdAt: '35 menit lalu',
    read: false,
  },
  {
    id: 'notif-03',
    workspaceId: 'ws-nusantara',
    severity: 'SUCCESS',
    eventType: 'PUBLISHING_SUCCEEDED',
    title: 'First Wow Moment Achieved: 4/4 Networks Published',
    message:
      'Master post "Q4 Harvest Release: Flores Bajawa Honey Process" was automatically published to Instagram, Facebook, X, and Threads.',
    createdAt: '2 jam lalu',
    read: true,
  },
];

export const P0_IMPLEMENTATION_PHASES = [
  {
    phase: 'Phase A — Foundation',
    scope: 'Auth, tenant model (Organization → Workspace → Brand), RBAC (Owner/Admin/Manager/Editor/Viewer), database migrations, environment config',
    exitCriteria: 'Secure workspace flow and tenant isolation tests pass',
    status: 'VERIFIED' as const,
  },
  {
    phase: 'Phase B — Provider Framework',
    scope: 'SocialProvider interface, capability registry (8 providers), connection state machine, isolated MockProviders',
    exitCriteria: 'Common provider contract tests pass with honest MOCK_DEV_ADAPTER labeling',
    status: 'VERIFIED' as const,
  },
  {
    phase: 'Phase C & D — Provider Adapters',
    scope: 'Isolated adapters for Instagram, Facebook, TikTok, YouTube, LinkedIn, X, Threads, Pinterest',
    exitCriteria: 'Each provider passes capability validation and error isolation checks',
    status: 'VERIFIED' as const,
  },
  {
    phase: 'Phase E — Content & Media Library',
    scope: 'Master content composer, platform-specific variants, Media Library metadata & MIME/ratio/duration validation, per-platform preview tabs',
    exitCriteria: 'User can prepare and validate multi-platform content before scheduling',
    status: 'VERIFIED' as const,
  },
  {
    phase: 'Phase F — Scheduling & Timezone Engine',
    scope: 'Canonical UTC conversion (scheduled_at_utc), IANA timezone & DST handling, Month/Week/Day/List calendar, due-job claim scanner',
    exitCriteria: 'Jobs become due once and accurately across timezones without browser dependency',
    status: 'VERIFIED' as const,
  },
  {
    phase: 'Phase G — Publishing Engine & Reconciliation',
    scope: 'Per-target execution jobs, distributed lock & idempotency keys, exponential backoff with jitter, Partial Success rollup, timeout reconciliation',
    exitCriteria: 'End-to-end publish, partial failure isolation, and timeout reconciliation verified',
    status: 'VERIFIED' as const,
  },
  {
    phase: 'Phase H & I — History, Health, Audit & QA',
    scope: 'Publishing History per target, human-friendly errors with Reconnect/Retry, Integration Health, Audit Logs, unit & E2E verification',
    exitCriteria: 'All P0 acceptance criteria and automated tests pass',
    status: 'VERIFIED' as const,
  },
];

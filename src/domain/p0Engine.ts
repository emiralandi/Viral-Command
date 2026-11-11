/**
 * P0 Domain Layer, Provider Abstraction, Capability Registry, State Machines,
 * Timezone Engine, Error Classifier, and Isolated Mock Providers.
 * Implements Master AI Build Prompt V1.0 (Sections 2, 4, 5, 6, 7, 8, 9, 16, 18).
 */

export type CoreProviderId =
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'youtube'
  | 'linkedin'
  | 'x'
  | 'threads'
  | 'pinterest';

export type ConnectionState =
  | 'DISCOVERED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'SYNCING'
  | 'ACTIVE'
  | 'EXPIRING'
  | 'EXPIRED'
  | 'ERROR'
  | 'REVOKED'
  | 'DISCONNECTED';

export type PublishingState =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'QUEUED'
  | 'PROCESSING'
  | 'PUBLISHED'
  | 'PARTIALLY_PUBLISHED'
  | 'FAILED'
  | 'RETRYING'
  | 'RECONCILIATION_REQUIRED'
  | 'CANCELLED'
  | 'EXPIRED';

export type ProviderErrorCode =
  | 'AUTHENTICATION_ERROR'
  | 'AUTHORIZATION_ERROR'
  | 'RATE_LIMIT'
  | 'NETWORK_ERROR'
  | 'PROVIDER_ERROR'
  | 'PLATFORM_REJECTED'
  | 'VALIDATION_ERROR'
  | 'MEDIA_ERROR'
  | 'CONTENT_ERROR'
  | 'DUPLICATE_ERROR'
  | 'TIMEOUT_AMBIGUOUS'
  | 'UNKNOWN_ERROR';

export type P0Role = 'Owner' | 'Admin' | 'Manager' | 'Editor' | 'Viewer';

export type P0Permission =
  | 'social.accounts.read'
  | 'social.accounts.connect'
  | 'social.accounts.disconnect'
  | 'content.read'
  | 'content.create'
  | 'content.update'
  | 'content.delete'
  | 'content.schedule'
  | 'content.publish'
  | 'content.cancel'
  | 'calendar.read'
  | 'calendar.write'
  | 'publishing.read'
  | 'publishing.retry'
  | 'workspace.members.manage'
  | 'workspace.settings.manage';

export const ROLE_PERMISSIONS_MAP: Record<P0Role, P0Permission[]> = {
  Owner: [
    'social.accounts.read',
    'social.accounts.connect',
    'social.accounts.disconnect',
    'content.read',
    'content.create',
    'content.update',
    'content.delete',
    'content.schedule',
    'content.publish',
    'content.cancel',
    'calendar.read',
    'calendar.write',
    'publishing.read',
    'publishing.retry',
    'workspace.members.manage',
    'workspace.settings.manage',
  ],
  Admin: [
    'social.accounts.read',
    'social.accounts.connect',
    'social.accounts.disconnect',
    'content.read',
    'content.create',
    'content.update',
    'content.delete',
    'content.schedule',
    'content.publish',
    'content.cancel',
    'calendar.read',
    'calendar.write',
    'publishing.read',
    'publishing.retry',
    'workspace.members.manage',
    'workspace.settings.manage',
  ],
  Manager: [
    'social.accounts.read',
    'content.read',
    'content.create',
    'content.update',
    'content.schedule',
    'content.publish',
    'content.cancel',
    'calendar.read',
    'calendar.write',
    'publishing.read',
    'publishing.retry',
  ],
  Editor: [
    'social.accounts.read',
    'content.read',
    'content.create',
    'content.update',
    'content.schedule',
    'calendar.read',
    'calendar.write',
    'publishing.read',
  ],
  Viewer: ['social.accounts.read', 'content.read', 'calendar.read', 'publishing.read'],
};

export function hasPermission(role: P0Role, permission: P0Permission): boolean {
  return (ROLE_PERMISSIONS_MAP[role] || []).includes(permission);
}

export function assertTenantIsolation(
  resourceWorkspaceId: string,
  requestWorkspaceId: string
): { allowed: boolean; reason?: string } {
  if (!resourceWorkspaceId || !requestWorkspaceId) {
    return { allowed: false, reason: 'Missing tenant workspace context.' };
  }
  if (resourceWorkspaceId !== requestWorkspaceId) {
    return {
      allowed: false,
      reason: `Tenant isolation violation: resource belongs to ${resourceWorkspaceId}, requested from ${requestWorkspaceId}.`,
    };
  }
  return { allowed: true };
}

// ============================================================================
// STATE TRANSITION RULES (Section 5)
// ============================================================================

const ALLOWED_CONNECTION_TRANSITIONS: Record<ConnectionState, ConnectionState[]> = {
  DISCOVERED: ['CONNECTING', 'DISCONNECTED'],
  CONNECTING: ['CONNECTED', 'ERROR', 'DISCONNECTED'],
  CONNECTED: ['SYNCING', 'ACTIVE', 'ERROR'],
  SYNCING: ['ACTIVE', 'ERROR'],
  ACTIVE: ['SYNCING', 'EXPIRING', 'EXPIRED', 'ERROR', 'REVOKED', 'DISCONNECTED'],
  EXPIRING: ['ACTIVE', 'EXPIRED', 'ERROR', 'DISCONNECTED'],
  EXPIRED: ['CONNECTING', 'ACTIVE', 'DISCONNECTED'],
  ERROR: ['CONNECTING', 'ACTIVE', 'DISCONNECTED'],
  REVOKED: ['CONNECTING', 'DISCONNECTED'],
  DISCONNECTED: ['CONNECTING', 'DISCOVERED'],
};

export function canTransitionConnectionState(
  from: ConnectionState,
  to: ConnectionState
): boolean {
  if (from === to) return true;
  return (ALLOWED_CONNECTION_TRANSITIONS[from] || []).includes(to);
}

const ALLOWED_PUBLISHING_TRANSITIONS: Record<PublishingState, PublishingState[]> = {
  DRAFT: ['SCHEDULED', 'QUEUED', 'CANCELLED'],
  SCHEDULED: ['QUEUED', 'PROCESSING', 'CANCELLED', 'EXPIRED'],
  QUEUED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: [
    'PUBLISHED',
    'PARTIALLY_PUBLISHED',
    'FAILED',
    'RETRYING',
    'RECONCILIATION_REQUIRED',
  ],
  PARTIALLY_PUBLISHED: ['RETRYING', 'PUBLISHED'],
  FAILED: ['RETRYING', 'CANCELLED'],
  RETRYING: ['PROCESSING', 'PUBLISHED', 'PARTIALLY_PUBLISHED', 'FAILED', 'RECONCILIATION_REQUIRED'],
  RECONCILIATION_REQUIRED: ['PUBLISHED', 'FAILED', 'RETRYING'],
  PUBLISHED: [],
  CANCELLED: ['SCHEDULED'],
  EXPIRED: ['SCHEDULED'],
};

export function canTransitionPublishingState(
  from: PublishingState,
  to: PublishingState
): boolean {
  if (from === to) return true;
  return (ALLOWED_PUBLISHING_TRANSITIONS[from] || []).includes(to);
}

// ============================================================================
// CAPABILITY REGISTRY & PROVIDER INTERFACE (Section 2)
// ============================================================================

export interface ProviderCapabilities {
  provider: CoreProviderId;
  displayName: string;
  isMockAdapter: boolean;
  integrationMode: 'MOCK_DEV_ADAPTER' | 'CONFIGURATION_REQUIRED' | 'OFFICIAL_OAUTH';
  textPost: boolean;
  imagePost: boolean;
  videoPost: boolean;
  carouselPost: boolean;
  storyPost: boolean;
  reelPost: boolean;
  shortVideo: boolean;
  nativeScheduling: boolean;
  appWorkerScheduling: boolean;
  maxCaptionLength: number;
  maxHashtags: number;
  requiresMedia: boolean;
  requiredMediaTypes: Array<'image' | 'video'>;
  supportedAspectRatios: string[];
  maxVideoDurationSec: number;
  requiredScopes: string[];
  notes: string;
}

export const PROVIDER_CAPABILITY_REGISTRY: Record<CoreProviderId, ProviderCapabilities> = {
  instagram: {
    provider: 'instagram',
    displayName: 'Instagram Business',
    isMockAdapter: true,
    integrationMode: 'MOCK_DEV_ADAPTER',
    textPost: false,
    imagePost: true,
    videoPost: true,
    carouselPost: true,
    storyPost: true,
    reelPost: true,
    shortVideo: true,
    nativeScheduling: false,
    appWorkerScheduling: true,
    maxCaptionLength: 2200,
    maxHashtags: 30,
    requiresMedia: true,
    requiredMediaTypes: ['image', 'video'],
    supportedAspectRatios: ['1:1', '4:5', '9:16', '16:9'],
    maxVideoDurationSec: 900,
    requiredScopes: ['instagram_basic', 'instagram_content_publish', 'pages_read_engagement'],
    notes: 'Instagram Graph API requires at least one image or video asset; text-only posts are not supported.',
  },
  facebook: {
    provider: 'facebook',
    displayName: 'Facebook Pages',
    isMockAdapter: true,
    integrationMode: 'MOCK_DEV_ADAPTER',
    textPost: true,
    imagePost: true,
    videoPost: true,
    carouselPost: true,
    storyPost: true,
    reelPost: true,
    shortVideo: true,
    nativeScheduling: true,
    appWorkerScheduling: true,
    maxCaptionLength: 63206,
    maxHashtags: 30,
    requiresMedia: false,
    requiredMediaTypes: ['image', 'video'],
    supportedAspectRatios: ['1:1', '4:5', '16:9', '9:16'],
    maxVideoDurationSec: 14400,
    requiredScopes: ['pages_manage_posts', 'pages_read_engagement'],
    notes: 'Supports text, image, video, and link posts on authorized Facebook Pages.',
  },
  tiktok: {
    provider: 'tiktok',
    displayName: 'TikTok Business',
    isMockAdapter: true,
    integrationMode: 'MOCK_DEV_ADAPTER',
    textPost: false,
    imagePost: true,
    videoPost: true,
    carouselPost: true,
    storyPost: false,
    reelPost: false,
    shortVideo: true,
    nativeScheduling: false,
    appWorkerScheduling: true,
    maxCaptionLength: 2200,
    maxHashtags: 20,
    requiresMedia: true,
    requiredMediaTypes: ['video', 'image'],
    supportedAspectRatios: ['9:16', '1:1'],
    maxVideoDurationSec: 600,
    requiredScopes: ['user.info.basic', 'video.publish', 'video.upload'],
    notes: 'TikTok Direct Post API requires vertical video (9:16 recommended) or photo carousel.',
  },
  youtube: {
    provider: 'youtube',
    displayName: 'YouTube Channel',
    isMockAdapter: true,
    integrationMode: 'MOCK_DEV_ADAPTER',
    textPost: false,
    imagePost: false,
    videoPost: true,
    carouselPost: false,
    storyPost: false,
    reelPost: false,
    shortVideo: true,
    nativeScheduling: true,
    appWorkerScheduling: true,
    maxCaptionLength: 5000,
    maxHashtags: 15,
    requiresMedia: true,
    requiredMediaTypes: ['video'],
    supportedAspectRatios: ['16:9', '9:16'],
    maxVideoDurationSec: 43200,
    requiredScopes: ['https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube.readonly'],
    notes: 'YouTube Data API v3 strictly requires a video file asset (Shorts 9:16 or Long-form 16:9).',
  },
  linkedin: {
    provider: 'linkedin',
    displayName: 'LinkedIn Company Page',
    isMockAdapter: true,
    integrationMode: 'MOCK_DEV_ADAPTER',
    textPost: true,
    imagePost: true,
    videoPost: true,
    carouselPost: true,
    storyPost: false,
    reelPost: false,
    shortVideo: false,
    nativeScheduling: false,
    appWorkerScheduling: true,
    maxCaptionLength: 3000,
    maxHashtags: 15,
    requiresMedia: false,
    requiredMediaTypes: ['image', 'video'],
    supportedAspectRatios: ['1:1', '16:9', '4:5'],
    maxVideoDurationSec: 600,
    requiredScopes: ['w_organization_social', 'r_organization_social', 'rw_organization_admin'],
    notes: 'Supports professional text posts, single/multi-image posts, and native video.',
  },
  x: {
    provider: 'x',
    displayName: 'X (Twitter)',
    isMockAdapter: true,
    integrationMode: 'MOCK_DEV_ADAPTER',
    textPost: true,
    imagePost: true,
    videoPost: true,
    carouselPost: false,
    storyPost: false,
    reelPost: false,
    shortVideo: true,
    nativeScheduling: false,
    appWorkerScheduling: true,
    maxCaptionLength: 280,
    maxHashtags: 10,
    requiresMedia: false,
    requiredMediaTypes: ['image', 'video'],
    supportedAspectRatios: ['16:9', '1:1', '4:5'],
    maxVideoDurationSec: 140,
    requiredScopes: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
    notes: 'Standard X API v2 enforces a 280-character limit per post and up to 4 images or 1 video.',
  },
  threads: {
    provider: 'threads',
    displayName: 'Threads by Meta',
    isMockAdapter: true,
    integrationMode: 'MOCK_DEV_ADAPTER',
    textPost: true,
    imagePost: true,
    videoPost: true,
    carouselPost: true,
    storyPost: false,
    reelPost: false,
    shortVideo: true,
    nativeScheduling: false,
    appWorkerScheduling: true,
    maxCaptionLength: 500,
    maxHashtags: 5,
    requiresMedia: false,
    requiredMediaTypes: ['image', 'video'],
    supportedAspectRatios: ['1:1', '4:5', '9:16'],
    maxVideoDurationSec: 300,
    requiredScopes: ['threads_basic', 'threads_content_publish'],
    notes: 'Threads API enforces a 500-character limit and supports text, image, video, or carousel.',
  },
  pinterest: {
    provider: 'pinterest',
    displayName: 'Pinterest Business',
    isMockAdapter: true,
    integrationMode: 'MOCK_DEV_ADAPTER',
    textPost: false,
    imagePost: true,
    videoPost: true,
    carouselPost: true,
    storyPost: false,
    reelPost: false,
    shortVideo: true,
    nativeScheduling: false,
    appWorkerScheduling: true,
    maxCaptionLength: 500,
    maxHashtags: 20,
    requiresMedia: true,
    requiredMediaTypes: ['image', 'video'],
    supportedAspectRatios: ['2:3', '1:1', '9:16', '4:5'],
    maxVideoDurationSec: 900,
    requiredScopes: ['boards:read', 'pins:read', 'pins:write'],
    notes: 'Pinterest API v5 requires visual media (2:3 vertical Pin ratio recommended) and a destination board.',
  },
};

export interface MediaAssetItem {
  id: string;
  workspaceId: string;
  filename: string;
  mimeType: 'image/jpeg' | 'image/png' | 'video/mp4';
  mediaType: 'image' | 'video';
  fileSizeBytes: number;
  width: number;
  height: number;
  aspectRatio: string;
  durationSec?: number;
  checksumSha256: string;
  storageKey: string;
  uploadState: 'UPLOADED' | 'PROCESSING' | 'FAILED';
  validationState: 'VALID' | 'WARNING' | 'INVALID';
}

export interface SocialAccountRecord {
  id: string;
  workspaceId: string;
  provider: CoreProviderId;
  externalAccountId: string;
  accountName: string;
  username: string;
  accountType: 'Business' | 'Creator' | 'Company Page' | 'Channel';
  status: ConnectionState;
  isMockProvider: boolean;
  grantedScopes: string[];
  connectedAt: string;
  lastSyncAt: string;
  tokenExpiresAt: string;
  healthStatus: 'HEALTHY' | 'TOKEN_EXPIRING' | 'AUTH_EXPIRED' | 'RATE_LIMITED' | 'PROVIDER_OUTAGE';
  lastError?: string | null;
  simulatedFailureMode?: ProviderErrorCode | null;
}

export interface ConnectInput {
  workspaceId: string;
  provider: CoreProviderId;
  authCode: string;
  codeVerifier?: string;
}

export interface ConnectionResult {
  externalAccountId: string;
  accountName: string;
  username: string;
  grantedScopes: string[];
  tokenExpiresAt: string;
  encryptedTokenRef: string;
}

export interface TokenRefreshResult {
  success: boolean;
  newTokenExpiresAt?: string;
  errorCode?: ProviderErrorCode;
  humanMessage?: string;
}

export interface PublishInput {
  workspaceId: string;
  accountId: string;
  provider: CoreProviderId;
  caption: string;
  hashtags: string[];
  ctaUrl?: string;
  mediaAssets: MediaAssetItem[];
  idempotencyKey: string;
  simulatedFailure?: ProviderErrorCode | null;
}

export interface ValidationIssue {
  provider: CoreProviderId;
  accountId: string;
  severity: 'ERROR' | 'WARNING';
  code: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface PublishResult {
  success: boolean;
  provider: CoreProviderId;
  accountId: string;
  externalPostId?: string | null;
  publishedUrl?: string | null;
  publishedAt?: string | null;
  errorCode?: ProviderErrorCode | null;
  humanErrorMessage?: string | null;
  sanitizedProviderResponse: Record<string, unknown>;
}

export interface PublishedPostInfo {
  externalPostId: string;
  publishedUrl: string;
  status: 'LIVE' | 'DELETED' | 'NOT_FOUND';
}

/**
 * Official Provider Abstraction Contract (Section 2)
 */
export interface SocialProvider {
  readonly providerId: CoreProviderId;
  readonly isMock: boolean;
  connect(input: ConnectInput): Promise<ConnectionResult>;
  disconnect(accountId: string): Promise<void>;
  refreshToken(connectionId: string): Promise<TokenRefreshResult>;
  getAccount(connectionId: string): Promise<{ id: string; username: string; status: string }>;
  getCapabilities(connectionId: string): Promise<ProviderCapabilities>;
  validateContent(input: PublishInput): Promise<ValidationResult>;
  publish(input: PublishInput): Promise<PublishResult>;
  getPublishedPost(externalPostId: string): Promise<PublishedPostInfo | null>;
}

// ============================================================================
// PRE-SCHEDULE VALIDATION ENGINE (Section 7)
// ============================================================================

export function validatePublishInputForProvider(
  input: PublishInput,
  account?: SocialAccountRecord
): ValidationResult {
  const caps = PROVIDER_CAPABILITY_REGISTRY[input.provider];
  const issues: ValidationIssue[] = [];

  if (account) {
    if (account.status !== 'ACTIVE' && account.status !== 'EXPIRING') {
      issues.push({
        provider: input.provider,
        accountId: input.accountId,
        severity: 'ERROR',
        code: 'ACCOUNT_NOT_ACTIVE',
        message: `Cannot schedule to ${caps.displayName} (${account.username}): account state is ${account.status}. Please reconnect authorization.`,
      });
    }
  }

  const fullText = [input.caption.trim(), input.hashtags.join(' '), input.ctaUrl || '']
    .filter(Boolean)
    .join(' ')
    .trim();

  if (!fullText && input.mediaAssets.length === 0) {
    issues.push({
      provider: input.provider,
      accountId: input.accountId,
      severity: 'ERROR',
      code: 'EMPTY_CONTENT',
      message: `${caps.displayName}: Post must contain caption text or valid media.`,
    });
  }

  if (fullText.length > caps.maxCaptionLength) {
    issues.push({
      provider: input.provider,
      accountId: input.accountId,
      severity: 'ERROR',
      code: 'CAPTION_LIMIT_EXCEEDED',
      message: `${caps.displayName} caption limit exceeded: ${fullText.length} / ${caps.maxCaptionLength} characters.`,
    });
  }

  if (input.hashtags.length > caps.maxHashtags) {
    issues.push({
      provider: input.provider,
      accountId: input.accountId,
      severity: 'WARNING',
      code: 'HASHTAG_COUNT_HIGH',
      message: `${caps.displayName} recommends at most ${caps.maxHashtags} hashtags (currently ${input.hashtags.length}).`,
    });
  }

  if (caps.requiresMedia && input.mediaAssets.length === 0) {
    issues.push({
      provider: input.provider,
      accountId: input.accountId,
      severity: 'ERROR',
      code: 'MEDIA_REQUIRED',
      message: `${caps.displayName} requires at least one ${caps.requiredMediaTypes.join(' or ')} asset. Text-only publishing is not supported by this provider.`,
    });
  }

  for (const media of input.mediaAssets) {
    if (!caps.requiredMediaTypes.includes(media.mediaType)) {
      issues.push({
        provider: input.provider,
        accountId: input.accountId,
        severity: 'ERROR',
        code: 'UNSUPPORTED_MEDIA_TYPE',
        message: `${caps.displayName} does not support ${media.mediaType} files (${media.filename}). Allowed: ${caps.requiredMediaTypes.join(', ')}.`,
      });
    }

    if (!caps.supportedAspectRatios.includes(media.aspectRatio)) {
      issues.push({
        provider: input.provider,
        accountId: input.accountId,
        severity: 'WARNING',
        code: 'ASPECT_RATIO_WARNING',
        message: `${caps.displayName}: Media "${media.filename}" has aspect ratio ${media.aspectRatio}. Optimal ratios: ${caps.supportedAspectRatios.join(', ')}.`,
      });
    }

    if (
      media.mediaType === 'video' &&
      media.durationSec &&
      media.durationSec > caps.maxVideoDurationSec
    ) {
      issues.push({
        provider: input.provider,
        accountId: input.accountId,
        severity: 'ERROR',
        code: 'VIDEO_DURATION_EXCEEDED',
        message: `${caps.displayName}: Video "${media.filename}" duration (${media.durationSec}s) exceeds maximum ${caps.maxVideoDurationSec}s.`,
      });
    }
  }

  return {
    valid: issues.every((i) => i.severity !== 'ERROR'),
    issues,
  };
}

// ============================================================================
// TIMEZONE & CANONICAL UTC ENGINE (Section 8)
// ============================================================================

export interface CanonicalScheduleTime {
  scheduledAtUtc: string;
  ianaTimezone: string;
  originalLocalDatetime: string;
  utcOffsetLabel: string;
}

/**
 * Converts a local datetime string ("YYYY-MM-DDTHH:mm") in a specific IANA timezone
 * into a canonical UTC ISO-8601 timestamp, accurately accounting for DST transitions.
 */
export function convertLocalToCanonicalUtc(
  localDateTime: string,
  ianaTimezone: string
): CanonicalScheduleTime {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(
    localDateTime.trim()
  );
  if (!match) {
    const parsed = new Date(localDateTime);
    if (Number.isNaN(parsed.getTime())) {
      throw new Error(`Invalid datetime format: "${localDateTime}"`);
    }
    return {
      scheduledAtUtc: parsed.toISOString(),
      ianaTimezone,
      originalLocalDatetime: localDateTime,
      utcOffsetLabel: 'UTC',
    };
  }

  const [, yearStr, monthStr, dayStr, hourStr, minStr, secStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minStr);
  const second = Number(secStr || '0');

  // Guess UTC timestamp assuming UTC first, then compute offset in target IANA timezone
  const utcGuessMs = Date.UTC(year, month - 1, day, hour, minute, second);

  const getOffsetMsAt = (epochMs: number): number => {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: ianaTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    const parts = dtf.formatToParts(new Date(epochMs));
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== 'literal') {
        map[p.type] = Number(p.value);
      }
    }
    const zonedAsUtc = Date.UTC(
      map.year,
      (map.month || 1) - 1,
      map.day || 1,
      map.hour || 0,
      map.minute || 0,
      map.second || 0
    );
    return zonedAsUtc - epochMs;
  };

  // Two-pass refinement handles DST transitions accurately
  const offset1 = getOffsetMsAt(utcGuessMs);
  const adjusted1 = utcGuessMs - offset1;
  const offset2 = getOffsetMsAt(adjusted1);
  const canonicalUtcMs = utcGuessMs - offset2;

  const offsetMinutes = Math.round(offset2 / 60000);
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absMins = Math.abs(offsetMinutes);
  const offH = String(Math.floor(absMins / 60)).padStart(2, '0');
  const offM = String(absMins % 60).padStart(2, '0');

  return {
    scheduledAtUtc: new Date(canonicalUtcMs).toISOString(),
    ianaTimezone,
    originalLocalDatetime: localDateTime,
    utcOffsetLabel: `UTC${sign}${offH}:${offM}`,
  };
}

// ============================================================================
// IDEMPOTENCY, RETRY CLASSIFIER, BACKOFF & PARTIAL SUCCESS (Sections 8 & 9)
// ============================================================================

export function generateIdempotencyKey(
  workspaceId: string,
  contentId: string,
  socialAccountId: string,
  scheduledAtUtc: string
): string {
  return `idem_${workspaceId}_${contentId}_${socialAccountId}_${scheduledAtUtc.replace(/[^0-9A-Za-z]/g, '')}`;
}

export interface ErrorClassification {
  errorCode: ProviderErrorCode;
  retryable: boolean;
  requiresTokenRefresh: boolean;
  requiresReconciliation: boolean;
  requiresUserReconnect: boolean;
  maxAttempts: number;
  userFriendlyMessage: (providerName: string) => string;
}

export function classifyProviderError(
  errorCode: ProviderErrorCode
): ErrorClassification {
  switch (errorCode) {
    case 'AUTHENTICATION_ERROR':
      return {
        errorCode,
        retryable: false,
        requiresTokenRefresh: true,
        requiresReconciliation: false,
        requiresUserReconnect: true,
        maxAttempts: 1,
        userFriendlyMessage: (p) =>
          `We couldn't publish this post to ${p}. ${p} authorization appears to have expired or been revoked. Please reconnect your account.`,
      };
    case 'AUTHORIZATION_ERROR':
      return {
        errorCode,
        retryable: false,
        requiresTokenRefresh: false,
        requiresReconciliation: false,
        requiresUserReconnect: true,
        maxAttempts: 1,
        userFriendlyMessage: (p) =>
          `We couldn't publish to ${p} because publishing permissions (scopes) were missing. Please reauthorize your ${p} connection.`,
      };
    case 'RATE_LIMIT':
      return {
        errorCode,
        retryable: true,
        requiresTokenRefresh: false,
        requiresReconciliation: false,
        requiresUserReconnect: false,
        maxAttempts: 4,
        userFriendlyMessage: (p) =>
          `${p} rate limit reached. The worker has queued an automatic retry with exponential backoff.`,
      };
    case 'NETWORK_ERROR':
    case 'PROVIDER_ERROR':
      return {
        errorCode,
        retryable: true,
        requiresTokenRefresh: false,
        requiresReconciliation: false,
        requiresUserReconnect: false,
        maxAttempts: 4,
        userFriendlyMessage: (p) =>
          `Temporary network or API outage on ${p}. Automatic retry is scheduled safely.`,
      };
    case 'TIMEOUT_AMBIGUOUS':
      return {
        errorCode,
        retryable: false,
        requiresTokenRefresh: false,
        requiresReconciliation: true,
        requiresUserReconnect: false,
        maxAttempts: 1,
        userFriendlyMessage: (p) =>
          `${p} timed out after the request was sent. Blind retry is blocked to prevent duplicate posts; status reconciliation is required.`,
      };
    case 'VALIDATION_ERROR':
    case 'MEDIA_ERROR':
    case 'CONTENT_ERROR':
    case 'DUPLICATE_ERROR':
      return {
        errorCode,
        retryable: false,
        requiresTokenRefresh: false,
        requiresReconciliation: false,
        requiresUserReconnect: false,
        maxAttempts: 1,
        userFriendlyMessage: (p) =>
          `${p} rejected this post due to content/media format rules (${errorCode}). Please edit the content before retrying.`,
      };
    default:
      return {
        errorCode: 'UNKNOWN_ERROR',
        retryable: false,
        requiresTokenRefresh: false,
        requiresReconciliation: false,
        requiresUserReconnect: false,
        maxAttempts: 1,
        userFriendlyMessage: (p) =>
          `An unexpected error occurred while publishing to ${p}. Check job logs for details.`,
      };
  }
}

export function calculateBackoffWithJitter(
  attempt: number,
  baseDelayMs = 2000,
  jitterFactor = 0.15
): number {
  const safeAttempt = Math.max(1, Math.min(10, attempt));
  const exponential = baseDelayMs * Math.pow(2, safeAttempt - 1);
  const deterministicJitter = Math.round(exponential * jitterFactor);
  return exponential + deterministicJitter;
}

/**
 * Aggregates per-target job statuses into the Master ScheduledPost status (Section 9: Partial Success).
 */
export function aggregateMasterPostStatus(
  targetStatuses: PublishingState[]
): PublishingState {
  if (targetStatuses.length === 0) return 'DRAFT';

  if (targetStatuses.some((s) => s === 'RECONCILIATION_REQUIRED')) {
    return 'RECONCILIATION_REQUIRED';
  }
  if (targetStatuses.some((s) => s === 'PROCESSING' || s === 'RETRYING')) {
    return 'PROCESSING';
  }

  const publishedCount = targetStatuses.filter((s) => s === 'PUBLISHED').length;
  const failedCount = targetStatuses.filter((s) => s === 'FAILED').length;

  if (publishedCount === targetStatuses.length) {
    return 'PUBLISHED';
  }
  if (publishedCount > 0 && failedCount > 0) {
    return 'PARTIALLY_PUBLISHED';
  }
  if (failedCount === targetStatuses.length) {
    return 'FAILED';
  }
  if (targetStatuses.every((s) => s === 'CANCELLED')) {
    return 'CANCELLED';
  }
  return 'SCHEDULED';
}

// ============================================================================
// 8 ISOLATED MOCK PROVIDERS (Section 16)
// ============================================================================

abstract class BaseMockSocialProvider implements SocialProvider {
  abstract readonly providerId: CoreProviderId;
  readonly isMock = true;

  // Store published idempotency keys for reconciliation & duplicate prevention
  protected publishedByIdempotency = new Map<
    string,
    { externalPostId: string; publishedUrl: string; publishedAt: string }
  >();

  async connect(input: ConnectInput): Promise<ConnectionResult> {
    const caps = PROVIDER_CAPABILITY_REGISTRY[this.providerId];
    return {
      externalAccountId: `mock_${this.providerId}_${input.workspaceId.slice(0, 6)}`,
      accountName: `${caps.displayName} (Mock Dev)`,
      username: `@nusantara_${this.providerId}`,
      grantedScopes: caps.requiredScopes,
      tokenExpiresAt: new Date(Date.now() + 60 * 86400 * 1000).toISOString(),
      encryptedTokenRef: `enc_aes256gcm_${this.providerId}_token_ref`,
    };
  }

  async disconnect(_accountId: string): Promise<void> {
    return;
  }

  async refreshToken(_connectionId: string): Promise<TokenRefreshResult> {
    return {
      success: true,
      newTokenExpiresAt: new Date(Date.now() + 60 * 86400 * 1000).toISOString(),
    };
  }

  async getAccount(
    connectionId: string
  ): Promise<{ id: string; username: string; status: string }> {
    return {
      id: connectionId,
      username: `@nusantara_${this.providerId}`,
      status: 'ACTIVE (MOCK_PROVIDER)',
    };
  }

  async getCapabilities(_connectionId: string): Promise<ProviderCapabilities> {
    return PROVIDER_CAPABILITY_REGISTRY[this.providerId];
  }

  async validateContent(input: PublishInput): Promise<ValidationResult> {
    return validatePublishInputForProvider(input);
  }

  async publish(input: PublishInput): Promise<PublishResult> {
    const caps = PROVIDER_CAPABILITY_REGISTRY[this.providerId];

    // 1. Idempotency check: if already published under this idempotencyKey, return existing post!
    const existing = this.publishedByIdempotency.get(input.idempotencyKey);
    if (existing) {
      return {
        success: true,
        provider: this.providerId,
        accountId: input.accountId,
        externalPostId: existing.externalPostId,
        publishedUrl: existing.publishedUrl,
        publishedAt: existing.publishedAt,
        sanitizedProviderResponse: {
          adapter: `Mock${caps.displayName.replace(/\s+/g, '')}Provider`,
          isMock: true,
          idempotentReplay: true,
          externalPostId: existing.externalPostId,
        },
      };
    }

    // 2. Check simulated failure mode for testing retry/partial-failure/reconciliation flows
    if (input.simulatedFailure) {
      const classification = classifyProviderError(input.simulatedFailure);
      // If TIMEOUT_AMBIGUOUS, simulate that the provider actually recorded the post behind the scenes
      // so reconciliation can discover it safely!
      if (input.simulatedFailure === 'TIMEOUT_AMBIGUOUS') {
        const extId = `mock_post_${this.providerId}_${Date.now().toString().slice(-5)}`;
        const url = `https://${this.providerId}.example.com/p/${extId}`;
        this.publishedByIdempotency.set(input.idempotencyKey, {
          externalPostId: extId,
          publishedUrl: url,
          publishedAt: new Date().toISOString(),
        });
      }

      return {
        success: false,
        provider: this.providerId,
        accountId: input.accountId,
        errorCode: input.simulatedFailure,
        humanErrorMessage: classification.userFriendlyMessage(caps.displayName),
        sanitizedProviderResponse: {
          adapter: `Mock${this.providerId.toUpperCase()}Provider`,
          isMock: true,
          errorCode: input.simulatedFailure,
          retryable: classification.retryable,
        },
      };
    }

    // 3. Validate content & capabilities
    const validation = await this.validateContent(input);
    if (!validation.valid) {
      const firstErr = validation.issues.find((i) => i.severity === 'ERROR');
      return {
        success: false,
        provider: this.providerId,
        accountId: input.accountId,
        errorCode: 'VALIDATION_ERROR',
        humanErrorMessage:
          firstErr?.message || `Validation failed for ${caps.displayName}.`,
        sanitizedProviderResponse: {
          adapter: `Mock${this.providerId.toUpperCase()}Provider`,
          isMock: true,
          validationIssues: validation.issues,
        },
      };
    }

    const externalPostId = `mock_${this.providerId}_${Math.random().toString(36).slice(2, 9)}`;
    const publishedUrl = `https://mock.${this.providerId}.dev/posts/${externalPostId}`;
    const publishedAt = new Date().toISOString();

    this.publishedByIdempotency.set(input.idempotencyKey, {
      externalPostId,
      publishedUrl,
      publishedAt,
    });

    return {
      success: true,
      provider: this.providerId,
      accountId: input.accountId,
      externalPostId,
      publishedUrl,
      publishedAt,
      sanitizedProviderResponse: {
        adapter: `Mock${this.providerId.toUpperCase()}Provider`,
        isMock: true,
        httpStatus: 200,
        externalPostId,
        publishedUrl,
      },
    };
  }

  async getPublishedPost(externalPostId: string): Promise<PublishedPostInfo | null> {
    for (const val of this.publishedByIdempotency.values()) {
      if (val.externalPostId === externalPostId) {
        return {
          externalPostId: val.externalPostId,
          publishedUrl: val.publishedUrl,
          status: 'LIVE',
        };
      }
    }
    return null;
  }

  async reconcileByIdempotencyKey(
    idempotencyKey: string
  ): Promise<PublishedPostInfo | null> {
    const found = this.publishedByIdempotency.get(idempotencyKey);
    if (!found) return null;
    return {
      externalPostId: found.externalPostId,
      publishedUrl: found.publishedUrl,
      status: 'LIVE',
    };
  }
}

export class MockInstagramProvider extends BaseMockSocialProvider {
  readonly providerId = 'instagram' as const;
}
export class MockFacebookProvider extends BaseMockSocialProvider {
  readonly providerId = 'facebook' as const;
}
export class MockTikTokProvider extends BaseMockSocialProvider {
  readonly providerId = 'tiktok' as const;
}
export class MockYouTubeProvider extends BaseMockSocialProvider {
  readonly providerId = 'youtube' as const;
}
export class MockLinkedInProvider extends BaseMockSocialProvider {
  readonly providerId = 'linkedin' as const;
}
export class MockXProvider extends BaseMockSocialProvider {
  readonly providerId = 'x' as const;
}
export class MockThreadsProvider extends BaseMockSocialProvider {
  readonly providerId = 'threads' as const;
}
export class MockPinterestProvider extends BaseMockSocialProvider {
  readonly providerId = 'pinterest' as const;
}

export const MOCK_PROVIDERS: Record<CoreProviderId, BaseMockSocialProvider> = {
  instagram: new MockInstagramProvider(),
  facebook: new MockFacebookProvider(),
  tiktok: new MockTikTokProvider(),
  youtube: new MockYouTubeProvider(),
  linkedin: new MockLinkedInProvider(),
  x: new MockXProvider(),
  threads: new MockThreadsProvider(),
  pinterest: new MockPinterestProvider(),
};

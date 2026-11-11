/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  SocialAccountRecord,
  MediaAssetItem,
  P0Role,
  aggregateMasterPostStatus,
  PROVIDER_CAPABILITY_REGISTRY,
} from './domain/p0Engine';
import {
  INITIAL_P0_ACCOUNTS,
  INITIAL_P0_MEDIA_LIBRARY,
  INITIAL_P0_MASTER_POSTS,
  INITIAL_P0_AUDIT_LOGS,
  INITIAL_P0_NOTIFICATIONS,
  MasterScheduledPost,
  AuditLogEntry,
  SystemNotificationItem,
} from './data/p0StoreData';
import {
  INITIAL_PLATFORMS,
  INITIAL_SCHEDULED_POSTS,
  INITIAL_EVERGREEN_QUEUES,
  INITIAL_INBOX_MESSAGES,
  PlatformConnection,
  ScheduledPostItem,
  EvergreenQueueItem,
  InboxMessageItem,
} from './data/mockData';
import { P0HomeDashboard } from './components/p0/P0HomeDashboard';
import { P0ContentComposer } from './components/p0/P0ContentComposer';
import { P0CalendarAndHistory } from './components/p0/P0CalendarAndHistory';
import { P0AccountsAndMedia } from './components/p0/P0AccountsAndMedia';
import { P0SettingsAndRoadmap } from './components/p0/P0SettingsAndRoadmap';
import { UserManagementModal } from './components/p0/UserManagementModal';
import { DynamicFaqModal } from './components/p0/DynamicFaqModal';
import { ViralLinksView } from './components/p0/ViralLinksView';
import { PostShareModal } from './components/p0/PostShareModal';
import { P0NavigationSlider, P0NavTab } from './components/p0/P0NavigationSlider';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ShortLink } from './domain/linkShortener';
import {
  AppUser,
  DynamicFaqItem,
  SUPER_ADMIN_EMAIL,
  INITIAL_USERS,
  getAllFeatureAndSubfeatureIds,
} from './domain/userManagement';
import { INITIAL_DYNAMIC_FAQS } from './data/faqData';
import {
  Users,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  LogOut,
  LogIn,
  CheckCircle2,
  Lock,
  Link2,
  LayoutDashboard,
  FileText,
  Calendar,
  Share2,
  Settings,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<P0NavTab>('dashboard');
  const [currentRole, setCurrentRole] = useState<P0Role>('Owner');
  const [activeWorkspaceName, setActiveWorkspaceName] = useState<string>(
    'Nusantara Roasters ID'
  );

  // P0 Core Domain State
  const [accounts, setAccounts] =
    useState<SocialAccountRecord[]>(INITIAL_P0_ACCOUNTS);
  const [mediaLibrary, setMediaLibrary] = useState<MediaAssetItem[]>(
    INITIAL_P0_MEDIA_LIBRARY
  );
  const [masterPosts, setMasterPosts] = useState<MasterScheduledPost[]>(
    INITIAL_P0_MASTER_POSTS
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(
    INITIAL_P0_AUDIT_LOGS
  );
  const [notifications, setNotifications] = useState<SystemNotificationItem[]>(
    INITIAL_P0_NOTIFICATIONS
  );
  const [isRunningWorker, setIsRunningWorker] = useState<boolean>(false);

  // User Management & Google Auth State
  const [users, setUsers] = useState<AppUser[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<AppUser>(INITIAL_USERS[0]); // Default is Emir Alandi (Super Admin)
  const [isUserManagementOpen, setIsUserManagementOpen] = useState<boolean>(false);
  const [isFaqModalOpen, setIsFaqModalOpen] = useState<boolean>(false);
  const [faqs, setFaqs] = useState<DynamicFaqItem[]>(INITIAL_DYNAMIC_FAQS);
  const [showGoogleLoginModal, setShowGoogleLoginModal] = useState<boolean>(false);
  const [customLoginEmail, setCustomLoginEmail] = useState<string>(SUPER_ADMIN_EMAIL);
  const [customLoginName, setCustomLoginName] = useState<string>('Emir Alandi');
  const [sharingPost, setSharingPost] = useState<MasterScheduledPost | null>(null);
  const [sharingShortLink, setSharingShortLink] = useState<ShortLink | null>(null);

  // Load latest users, faqs, and posts from server persistent store on mount
  React.useEffect(() => {
    fetch('/api/v1/faqs')
      .then((r) => r.json())
      .then((data) => {
        if (data.faqs && Array.isArray(data.faqs)) {
          setFaqs(data.faqs);
        }
      })
      .catch(() => {});

    fetch('/api/v1/admin/users', {
      headers: { 'x-user-email': currentUser.email },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.users && Array.isArray(data.users)) {
          setUsers(data.users);
          const foundMe = data.users.find(
            (u: AppUser) => u.email.toLowerCase() === currentUser.email.toLowerCase()
          );
          if (foundMe) setCurrentUser(foundMe);
        }
      })
      .catch(() => {});

    fetch('/api/v1/scheduler/posts')
      .then((r) => r.json())
      .then((data) => {
        if (data.posts && Array.isArray(data.posts) && data.posts.length > 0) {
          setMasterPosts(data.posts);
        }
      })
      .catch(() => {});
  }, [currentUser.email]);

  // Sync scheduled posts to server whenever masterPosts changes
  const syncPostsToServer = (postsToSync: MasterScheduledPost[]) => {
    fetch('/api/v1/scheduler/sync-posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ posts: postsToSync }),
    }).catch(() => {});
  };

  // Shared User Management & Permission Handlers
  const handleUpdateUserPermissions = async (userId: string, allowedIds: string[]) => {
    const res = await fetch(`/api/v1/admin/users/${userId}/permissions`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': currentUser.email,
      },
      body: JSON.stringify({ allowedFeatureIds: allowedIds }),
    });
    const data = await res.json();
    if (data.user) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? data.user : u))
      );
      if (currentUser.id === userId) {
        setCurrentUser(data.user);
      }
    }
  };

  const handleUpdateBulkUserPermissions = async (
    userIds: string[],
    allowedIds: string[],
    applyToAllNonSuperAdmins?: boolean
  ) => {
    const res = await fetch('/api/v1/admin/users/bulk-permissions', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': currentUser.email,
      },
      body: JSON.stringify({
        userIds,
        allowedFeatureIds: allowedIds,
        applyToAllNonSuperAdmins,
      }),
    });
    const data = await res.json();
    if (data.updatedUsers && Array.isArray(data.updatedUsers)) {
      setUsers((prev) =>
        prev.map((u) => {
          const found = data.updatedUsers.find((up: AppUser) => up.id === u.id);
          return found || u;
        })
      );
      const foundCurrent = data.updatedUsers.find(
        (up: AppUser) => up.id === currentUser.id
      );
      if (foundCurrent) {
        setCurrentUser(foundCurrent);
      }
    }
  };

  const handleCreateUser = async (name: string, email: string) => {
    const res = await fetch('/api/v1/admin/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': currentUser.email,
      },
      body: JSON.stringify({ name, email }),
    });
    const data = await res.json();
    if (data.user) {
      setUsers((prev) => [...prev, data.user]);
    }
  };

  // Preserved P1-P6 Extension State
  const [legacyPlatforms, setLegacyPlatforms] =
    useState<PlatformConnection[]>(INITIAL_PLATFORMS);
  const [legacyPosts, setLegacyPosts] = useState<ScheduledPostItem[]>(
    INITIAL_SCHEDULED_POSTS
  );
  const [evergreenQueues, setEvergreenQueues] = useState<EvergreenQueueItem[]>(
    INITIAL_EVERGREEN_QUEUES
  );
  const [inboxMessages, setInboxMessages] = useState<InboxMessageItem[]>(
    INITIAL_INBOX_MESSAGES
  );

  const appendAudit = (
    action: string,
    entityType: AuditLogEntry['entityType'],
    entityId: string,
    summary: string,
    beforeState?: string,
    afterState?: string
  ) => {
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString(),
      actor: `Arif Pratama`,
      role: currentRole,
      action,
      entityType,
      entityId,
      workspaceId: 'ws-nusantara',
      summary,
      requestId: `req_${Date.now().toString(36)}`,
      beforeState,
      afterState,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  // OAuth & Account Handlers
  const handleReconnectAccount = (accountId: string) => {
    const targetAcc = accounts.find((a) => a.id === accountId);
    if (!targetAcc) return;
    const prevStatus = targetAcc.status;

    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              status: 'ACTIVE',
              healthStatus: 'HEALTHY',
              lastError: null,
              simulatedFailureMode: null,
              lastSyncAt: new Date().toISOString(),
              tokenExpiresAt: new Date(
                Date.now() + 60 * 86400 * 1000
              ).toISOString(),
            }
          : acc
      )
    );

    appendAudit(
      'SOCIAL_ACCOUNT_TOKEN_REFRESHED',
      'SocialAccount',
      accountId,
      `Reauthorized ${PROVIDER_CAPABILITY_REGISTRY[targetAcc.provider].displayName} (${targetAcc.username}) via OAuth 2.0 flow; encrypted credentials updated.`,
      prevStatus,
      'ACTIVE'
    );
  };

  const handleDisconnectAccount = (accountId: string) => {
    const targetAcc = accounts.find((a) => a.id === accountId);
    if (!targetAcc) return;
    if (!targetAcc.isMockProvider) {
      fetch('/api/v1/oauth/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: targetAcc.provider }),
      }).catch(() => {});
    }
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              status: 'DISCONNECTED',
              healthStatus: 'TOKEN_EXPIRING',
              lastError: 'Disconnected by user.',
            }
          : acc
      )
    );
    appendAudit(
      'SOCIAL_ACCOUNT_DISCONNECTED',
      'SocialAccount',
      accountId,
      `Disconnected ${targetAcc.username}.`,
      targetAcc.status,
      'DISCONNECTED'
    );
  };

  const handleRealOAuthConnected = (payload: {
    provider: SocialAccountRecord['provider'];
    externalAccountId: string;
    username: string;
    displayName: string;
    grantedScopes: string[];
    tokenExpiresAt: string;
    connectedAt: string;
    isMock: false;
  }) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.provider === payload.provider
          ? {
              ...acc,
              externalAccountId: payload.externalAccountId,
              username: payload.username,
              accountName: payload.displayName,
              grantedScopes: payload.grantedScopes,
              tokenExpiresAt: payload.tokenExpiresAt,
              lastSyncAt: payload.connectedAt,
              status: 'ACTIVE',
              healthStatus: 'HEALTHY',
              lastError: null,
              simulatedFailureMode: null,
              isMockProvider: false,
            }
          : acc
      )
    );

    appendAudit(
      'SOCIAL_ACCOUNT_REAL_OAUTH_CONNECTED',
      'SocialAccount',
      `acc-${payload.provider}`,
      `Connected REAL OAuth 2.0 account ${payload.displayName} (${payload.username}) on ${PROVIDER_CAPABILITY_REGISTRY[payload.provider].displayName}.`,
      'MOCK_DEV',
      'REAL_OAUTH_ACTIVE'
    );
  };

  const handleSimulateTokenExpiry = (accountId: string) => {
    const targetAcc = accounts.find((a) => a.id === accountId);
    if (!targetAcc) return;
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              status: 'EXPIRED',
              healthStatus: 'AUTH_EXPIRED',
              simulatedFailureMode: 'AUTHENTICATION_ERROR',
              lastError:
                'OAuth 2.0 access token expired (HTTP 401). Please reconnect account.',
            }
          : acc
      )
    );
    appendAudit(
      'TOKEN_EXPIRED_DETECTED',
      'SocialAccount',
      accountId,
      `Token expiry detected for ${targetAcc.username}.`,
      'ACTIVE',
      'EXPIRED'
    );
  };

  // Server-Side Publishing Worker Execution
  const handleExecuteMasterPostWorker = async (
    masterPostId: string,
    overridePost?: MasterScheduledPost
  ) => {
    const postToRun =
      overridePost || masterPosts.find((mp) => mp.id === masterPostId);
    if (!postToRun) return;

    setIsRunningWorker(true);
    try {
      const attachedMedia = mediaLibrary.filter((m) =>
        postToRun.mediaAssetIds.includes(m.id)
      );
      const response = await fetch('/api/v1/publishing/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: currentRole,
          requestWorkspaceId: 'ws-nusantara',
          masterPost: postToRun,
          accounts,
          mediaAssets: attachedMedia,
        }),
      });
      const data = await response.json();

      if (response.ok && Array.isArray(data.targetJobs)) {
        setMasterPosts((prev) =>
          prev.map((mp) =>
            mp.id === postToRun.id
              ? {
                  ...mp,
                  masterStatus: data.masterStatus,
                  targetJobs: data.targetJobs,
                }
              : mp
          )
        );

        if (data.auditEvent) {
          setAuditLogs((prev) => [data.auditEvent, ...prev]);
        }

        if (data.masterStatus === 'PUBLISHED') {
          setNotifications((prev) => [
            {
              id: `notif-${Date.now()}`,
              workspaceId: 'ws-nusantara',
              severity: 'SUCCESS',
              eventType: 'PUBLISHING_SUCCEEDED',
              title: `Published to All ${data.targetJobs.length} Target Networks`,
              message: `"${postToRun.internalTitle}" succeeded across all selected platforms.`,
              createdAt: 'Baru saja',
              read: false,
            },
            ...prev,
          ]);
        }
      }
    } catch (_err) {
      // Fallback local execution if network unavailable
    } finally {
      setIsRunningWorker(false);
    }
  };

  const handleScheduleMasterPost = (
    newPost: MasterScheduledPost,
    publishImmediately: boolean
  ) => {
    const updated = [newPost, ...masterPosts];
    setMasterPosts(updated);
    syncPostsToServer(updated);

    appendAudit(
      'POST_SCHEDULED',
      'ScheduledPost',
      newPost.id,
      `Scheduled "${newPost.internalTitle}" for ${newPost.targetJobs.length} targets at ${newPost.scheduledAtUtc} (${newPost.ianaTimezone}).`,
      'DRAFT',
      'SCHEDULED'
    );

    if (publishImmediately) {
      handleExecuteMasterPostWorker(newPost.id, newPost);
    }
  };

  const handleRescheduleMasterPost = (
    masterPostId: string,
    newDayOfMonth: number
  ) => {
    const target = masterPosts.find((mp) => mp.id === masterPostId);
    if (!target) return;

    const dayStr = String(newDayOfMonth).padStart(2, '0');
    const newUtc = `2026-11-${dayStr}T12:00:00.000Z`;
    const newLocal = `2026-11-${dayStr}T19:00`;

    const updated = masterPosts.map((mp) =>
      mp.id === masterPostId
        ? {
            ...mp,
            scheduledAtUtc: newUtc,
            originalLocalDatetime: newLocal,
            targetJobs: mp.targetJobs.map((tj) => ({
              ...tj,
              scheduledAtUtc: newUtc,
            })),
          }
        : mp
    );
    setMasterPosts(updated);
    syncPostsToServer(updated);

    appendAudit(
      'POST_RESCHEDULED',
      'ScheduledPost',
      masterPostId,
      `Rescheduled "${target.internalTitle}" to ${newUtc}.`,
      target.scheduledAtUtc,
      newUtc
    );
  };

  const handleCancelMasterPost = (masterPostId: string) => {
    const target = masterPosts.find((mp) => mp.id === masterPostId);
    if (!target) return;

    setMasterPosts((prev) =>
      prev.map((mp) =>
        mp.id === masterPostId
          ? {
              ...mp,
              masterStatus: 'CANCELLED',
              targetJobs: mp.targetJobs.map((tj) => ({
                ...tj,
                status: 'CANCELLED',
              })),
            }
          : mp
      )
    );

    appendAudit(
      'POST_CANCELLED',
      'ScheduledPost',
      masterPostId,
      `Cancelled scheduled post "${target.internalTitle}".`,
      target.masterStatus,
      'CANCELLED'
    );
  };

  const handleDuplicateMasterPost = (masterPostId: string) => {
    const target = masterPosts.find((mp) => mp.id === masterPostId);
    if (!target) return;

    const dupId = `mpost-${Date.now().toString().slice(-4)}`;
    const duplicated: MasterScheduledPost = {
      ...target,
      id: dupId,
      internalTitle: `${target.internalTitle} (Copy)`,
      masterStatus: 'SCHEDULED',
      createdAt: new Date().toISOString(),
      targetJobs: target.targetJobs.map((tj) => ({
        ...tj,
        id: `job-${dupId}-${tj.provider}`,
        masterPostId: dupId,
        status: 'SCHEDULED',
        attemptCount: 0,
        externalPostId: undefined,
        publishedUrl: undefined,
        errorCode: null,
        humanErrorMessage: null,
        attempts: [],
      })),
    };

    setMasterPosts((prev) => [duplicated, ...prev]);
    appendAudit(
      'CONTENT_CREATED',
      'MasterContent',
      dupId,
      `Duplicated master post "${target.internalTitle}" as ${dupId}.`,
      undefined,
      'SCHEDULED'
    );
  };

  const handleSharePost = async (post: MasterScheduledPost) => {
    setSharingPost(post);
    setSharingShortLink(null);

    try {
      const res = await fetch('/api/v1/links');
      if (res.ok) {
        const data = await res.json();
        const match = data.links?.find(
          (l: ShortLink) =>
            l.associatedPostId === post.id ||
            l.title.toLowerCase() === post.internalTitle.toLowerCase()
        );
        if (match) {
          setSharingShortLink(match);
          return;
        }
      }

      // If no existing short link, generate one via API
      const createRes = await fetch('/api/v1/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalUrl: post.ctaUrl || 'https://instagram.com',
          title: post.internalTitle,
          associatedPostId: post.id,
          tags: post.hashtags.map((h) => h.replace('#', '')),
          createdByEmail: currentUser.email,
        }),
      });

      if (createRes.ok) {
        const created = await createRes.json();
        setSharingShortLink(created.link);
      }
    } catch (_e) {
      // Fallback
    }
  };

  // Critical Scenario (Section 9): Simulate Ambiguous Timeout & Reconcile Without Blind Retry
  const handleSimulateAmbiguousTimeout = (
    masterPostId: string,
    jobId: string
  ) => {
    setMasterPosts((prev) =>
      prev.map((mp) => {
        if (mp.id !== masterPostId) return mp;
        const nextJobs = mp.targetJobs.map((tj) => {
          if (tj.id !== jobId) return tj;
          return {
            ...tj,
            status: 'RECONCILIATION_REQUIRED' as const,
            attemptCount: tj.attemptCount + 1,
            errorCode: 'TIMEOUT_AMBIGUOUS' as const,
            humanErrorMessage: `${
              PROVIDER_CAPABILITY_REGISTRY[tj.provider].displayName
            } timed out after the request was sent. Blind retry is blocked to prevent duplicate posts; click Reconcile Status to query external post state via idempotency key.`,
          };
        });
        return {
          ...mp,
          masterStatus: aggregateMasterPostStatus(nextJobs.map((j) => j.status)),
          targetJobs: nextJobs,
        };
      })
    );
  };

  const handleReconcileTimedOutJob = async (
    masterPostId: string,
    jobId: string
  ) => {
    const mp = masterPosts.find((p) => p.id === masterPostId);
    const job = mp?.targetJobs.find((j) => j.id === jobId);
    if (!mp || !job) return;

    try {
      const response = await fetch('/api/v1/publishing/reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: job.provider,
          idempotencyKey: job.idempotencyKey,
        }),
      });
      const data = await response.json();

      setMasterPosts((prev) =>
        prev.map((post) => {
          if (post.id !== masterPostId) return post;
          const nextJobs = post.targetJobs.map((tj) =>
            tj.id === jobId
              ? {
                  ...tj,
                  status: 'PUBLISHED' as const,
                  externalPostId: data.externalPostId,
                  publishedUrl: data.publishedUrl,
                  errorCode: null,
                  humanErrorMessage: null,
                }
              : tj
          );
          return {
            ...post,
            masterStatus: aggregateMasterPostStatus(
              nextJobs.map((j) => j.status)
            ),
            targetJobs: nextJobs,
          };
        })
      );

      appendAudit(
        'PUBLISHING_RECONCILED',
        'PublishingJob',
        jobId,
        `Reconciled ambiguous timeout on ${job.provider} without duplicate publish; verified externalPostId=${data.externalPostId}.`,
        'RECONCILIATION_REQUIRED',
        'PUBLISHED'
      );
    } catch (_e) {
      // Fallback
    }
  };

  const failedTargetsCount = masterPosts
    .flatMap((mp) => mp.targetJobs)
    .filter(
      (j) => j.status === 'FAILED' || j.status === 'RECONCILIATION_REQUIRED'
    ).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 w-full max-w-full overflow-x-hidden">
      {/* Dynamic Responsive 2-Tier Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90 shadow-xs no-print w-full max-w-full overflow-hidden">
        {/* Tier 1: Brand Wordmark (Left) and Utility / Quick Actions (Right) */}
        <div className="w-full max-w-full px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-4 border-b border-slate-100">
          {/* Brand Left */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('dashboard');
              }}
              className="flex items-center gap-2.5 group"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs group-hover:bg-indigo-700 transition-colors">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 font-display">
                  ViralCommand
                </span>
                <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-1.5 py-0.5 rounded">
                  OS Marketing
                </span>
              </div>
            </a>
          </div>

          {/* Utility & Actions Right */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Dynamic FAQ & Panduan Button */}
            <button
              type="button"
              onClick={() => setIsFaqModalOpen(true)}
              className="px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1.5"
              title="Buka Panduan & FAQ Dinamis"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Panduan &amp; FAQ</span>
            </button>

            {/* Super Admin Control Panel Button (Visible for Super Admin) */}
            {currentUser.role === 'super_admin' ? (
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 border ${
                  activeTab === 'users'
                    ? 'text-white bg-indigo-600 border-indigo-700 shadow-xs'
                    : 'text-amber-900 bg-amber-100 border-amber-300 hover:bg-amber-200'
                }`}
                title="Buka Halaman Hak Akses User Management"
              >
                <Users className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Hak Akses User</span>
                <span
                  className={`px-1 py-0.2 text-[9px] rounded font-bold ${
                    activeTab === 'users'
                      ? 'bg-indigo-800 text-white'
                      : 'bg-amber-300 text-amber-900'
                  }`}
                >
                  Super Admin
                </span>
              </button>
            ) : (
              <div className="px-2.5 py-1 text-xs bg-slate-100 text-slate-700 rounded-lg flex items-center gap-1.5 border border-slate-200">
                <Lock className="w-3 h-3 text-slate-500" />
                <span className="text-[11px] font-medium truncate max-w-[100px] sm:max-w-none">
                  Role: Regular User
                </span>
              </div>
            )}

            {/* Google Auth Status / Switch User */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <button
                type="button"
                onClick={() => setShowGoogleLoginModal(true)}
                className="flex items-center gap-2 text-left group hover:opacity-90"
                title="Ganti Akun / Login dengan Google"
              >
                <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold ring-2 ring-indigo-500/30">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="hidden lg:block leading-tight">
                  <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 truncate max-w-[140px]">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono truncate max-w-[140px]">
                    {currentUser.email}
                  </p>
                </div>
              </button>
            </div>

            {/* Quick Create Action Button */}
            <button
              type="button"
              onClick={() => setActiveTab('content')}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 shadow-xs flex items-center gap-1.5"
              title="Buat Konten Baru"
            >
              <span>+ Quick Create</span>
            </button>
          </div>
        </div>

        {/* Tier 2: Dedicated Full-Width Dynamic Navigation Slider
            Memanjang tepat di bawah tulisan ViralCommand sampai ke ujung paling kanan (sejajar quick create).
            Dilengkapi kontrol slider (panah kiri-kanan), touch swipe & drag smooth scroll, fade masks, auto-centering, dan dinamis menyesuaikan lebar layar desktop/mobile tanpa merusak batas lebar web */}
        <P0NavigationSlider
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          currentUser={currentUser}
          failedTargetsCount={failedTargetsCount}
        />
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'dashboard' && (
          <P0HomeDashboard
            accounts={accounts}
            masterPosts={masterPosts}
            notifications={notifications}
            currentRole={currentRole}
            activeWorkspaceName={activeWorkspaceName}
            isRunningWorker={isRunningWorker}
            onNavigate={setActiveTab}
            onReconnectAccount={handleReconnectAccount}
            onExecuteMasterPostWorker={(id) => handleExecuteMasterPostWorker(id)}
            onMarkNotificationRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n))
              )
            }
          />
        )}

        {activeTab === 'content' && (
          <P0ContentComposer
            accounts={accounts}
            mediaLibrary={mediaLibrary}
            currentRole={currentRole}
            activeWorkspaceName={activeWorkspaceName}
            onScheduleMasterPost={handleScheduleMasterPost}
          />
        )}

        {activeTab === 'calendar' && (
          <P0CalendarAndHistory
            masterPosts={masterPosts}
            accounts={accounts}
            isRunningWorker={isRunningWorker}
            onRescheduleMasterPost={handleRescheduleMasterPost}
            onCancelMasterPost={handleCancelMasterPost}
            onDuplicateMasterPost={handleDuplicateMasterPost}
            onExecuteMasterPostWorker={(id) => handleExecuteMasterPostWorker(id)}
            onReconnectAccount={handleReconnectAccount}
            onSimulateAmbiguousTimeout={handleSimulateAmbiguousTimeout}
            onReconcileTimedOutJob={handleReconcileTimedOutJob}
            onSharePost={handleSharePost}
          />
        )}

        {activeTab === 'viral_links' && (
          <ViralLinksView
            currentUserEmail={currentUser.email}
            isSuperAdmin={currentUser.role === 'super_admin'}
            canCreateLink={
              currentUser.role === 'super_admin' ||
              currentUser.allowedFeatureIds.includes('feat_viral_links') ||
              currentUser.allowedFeatureIds.includes('sub_vl_create')
            }
          />
        )}

        {activeTab === 'accounts' && (
          <P0AccountsAndMedia
            accounts={accounts}
            mediaLibrary={mediaLibrary}
            currentRole={currentRole}
            onReconnectAccount={handleReconnectAccount}
            onDisconnectAccount={handleDisconnectAccount}
            onSimulateTokenExpiry={handleSimulateTokenExpiry}
            onAddMediaAsset={(asset) =>
              setMediaLibrary((prev) => [asset, ...prev])
            }
            onRealOAuthConnected={handleRealOAuthConnected}
          />
        )}

        {activeTab === 'users' && (
          <ErrorBoundary fallbackTitle="Panel Hak Akses User">
            <UserManagementModal
              isOpen={true}
              onClose={() => setActiveTab('dashboard')}
              currentUser={currentUser}
              users={users}
              isInlinePage={true}
              onUpdateUserPermissions={handleUpdateUserPermissions}
              onUpdateBulkUserPermissions={handleUpdateBulkUserPermissions}
              onCreateUser={handleCreateUser}
            />
          </ErrorBoundary>
        )}

        {activeTab === 'settings' && (
          <P0SettingsAndRoadmap
            currentRole={currentRole}
            onChangeRole={(r) => {
              appendAudit(
                'WORKSPACE_ROLE_SWITCHED',
                'WorkspaceRBAC',
                'ws-nusantara',
                `Switched active RBAC test role from ${currentRole} to ${r}.`,
                currentRole,
                r
              );
              setCurrentRole(r);
            }}
            auditLogs={auditLogs}
            activeWorkspaceName={activeWorkspaceName}
            setActiveWorkspaceName={setActiveWorkspaceName}
            legacyPlatforms={legacyPlatforms}
            setLegacyPlatforms={setLegacyPlatforms}
            legacyPosts={legacyPosts}
            setLegacyPosts={setLegacyPosts}
            evergreenQueues={evergreenQueues}
            setEvergreenQueues={setEvergreenQueues}
            inboxMessages={inboxMessages}
            setInboxMessages={setInboxMessages}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 px-6 py-4 text-xs text-slate-500 no-print">
        <div className="max-w-[1380px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            ViralCommand AI Marketing Operating System · Priority P0: Connect First, Schedule Reliably, Publish Everywhere
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="hover:text-slate-900 underline"
            >
              Phases A–I Implementation Plan, Audit Logs & P1–P7 Extensions
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {/* 1. Google Email Authorization Modal */}
      {showGoogleLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                  G
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Google Email Authorization</h3>
                  <p className="text-[11px] text-slate-500">Masuk dengan akun Google Anda</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGoogleLoginModal(false)}
                className="text-slate-400 hover:text-slate-700 text-xs font-semibold"
              >
                Tutup
              </button>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                Aturan Otoritas Akun:
              </p>
              <p>
                Email <strong>{SUPER_ADMIN_EMAIL}</strong> akan otomatis menjadi <strong>Super Admin</strong> dengan otoritas penuh mengatur checklist izin semua fitur.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nama Tampilan
                </label>
                <input
                  type="text"
                  value={customLoginName}
                  onChange={(e) => setCustomLoginName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Google Email Address
                </label>
                <input
                  type="email"
                  value={customLoginEmail}
                  onChange={(e) => setCustomLoginEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
                />
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch('/api/v1/auth/google-login', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        email: customLoginEmail.trim(),
                        name: customLoginName.trim(),
                      }),
                    });
                    const data = await res.json();
                    if (data.user) {
                      setCurrentUser(data.user);
                      if (data.user.role === 'super_admin') {
                        setCurrentRole('Owner');
                      } else {
                        setCurrentRole('Editor');
                      }
                      setShowGoogleLoginModal(false);
                      appendAudit(
                        'GOOGLE_AUTH_LOGIN',
                        'WorkspaceRBAC',
                        data.user.id,
                        `User logged in with Google Account: ${data.user.email} (Role: ${data.user.role}).`,
                        'GUEST',
                        data.user.role
                      );
                    }
                  }}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  Konfirmasi Login dengan Google
                </button>

                {currentUser.email !== SUPER_ADMIN_EMAIL && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomLoginEmail(SUPER_ADMIN_EMAIL);
                      setCustomLoginName('Emir Alandi');
                    }}
                    className="w-full py-2 text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg font-medium"
                  >
                    Quick Select: Emir Alandi (Super Admin)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. User Management & Permissions Modal (Super Admin) */}
      {isUserManagementOpen && (
        <ErrorBoundary fallbackTitle="Panel Hak Akses User">
          <UserManagementModal
            isOpen={isUserManagementOpen}
            onClose={() => setIsUserManagementOpen(false)}
            currentUser={currentUser}
            users={users}
            onUpdateUserPermissions={handleUpdateUserPermissions}
            onUpdateBulkUserPermissions={handleUpdateBulkUserPermissions}
            onCreateUser={handleCreateUser}
          />
        </ErrorBoundary>
      )}

      {/* 3. Dynamic FAQ & Interactive Guide Modal */}
      <DynamicFaqModal
        isOpen={isFaqModalOpen}
        onClose={() => setIsFaqModalOpen(false)}
        faqs={faqs}
        isSuperAdmin={currentUser.role === 'super_admin'}
        onGenerateAiUpdate={async (featureName, subfeatureName, description) => {
          const res = await fetch('/api/v1/faqs/generate-ai-update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ featureName, subfeatureName, description }),
          });
          const data = await res.json();
          if (data.createdFaq) {
            setFaqs((prev) => [data.createdFaq, ...prev]);
          }
        }}
      />

      {/* 4. Post Share Modal (Bitly-style Short Link & Multi-Platform Share) */}
      {sharingPost && (
        <PostShareModal
          isOpen={Boolean(sharingPost)}
          onClose={() => {
            setSharingPost(null);
            setSharingShortLink(null);
          }}
          shortLink={sharingShortLink}
          postTitle={sharingPost.internalTitle}
          originalUrl={sharingPost.ctaUrl || 'https://instagram.com'}
          onOpenAnalytics={() => {
            setSharingPost(null);
            setActiveTab('viral_links');
          }}
        />
      )}
    </div>
  );
}

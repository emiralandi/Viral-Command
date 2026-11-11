import { CoreProviderId } from './p0Engine';

export interface ProviderOAuthSpec {
  provider: CoreProviderId;
  displayName: string;
  developerPortalName: string;
  developerPortalUrl: string;
  clientIdEnvVars: string[];
  clientSecretEnvVars: string[];
  authorizeUrl: string;
  tokenUrl: string;
  profileUrl: string;
  scopes: string[];
  scopeSeparator: ' ' | ',';
  usePkce: boolean;
  clientIdParamName: 'client_id' | 'client_key';
  setupSteps: string[];
  notes: string;
}

export const PROVIDER_OAUTH_SPECS: Record<CoreProviderId, ProviderOAuthSpec> = {
  instagram: {
    provider: 'instagram',
    displayName: 'Instagram Business / Creator',
    developerPortalName: 'Meta for Developers',
    developerPortalUrl: 'https://developers.facebook.com/',
    clientIdEnvVars: ['INSTAGRAM_CLIENT_ID', 'META_CLIENT_ID', 'CLIENT_ID'],
    clientSecretEnvVars: ['INSTAGRAM_CLIENT_SECRET', 'META_CLIENT_SECRET', 'CLIENT_SECRET'],
    authorizeUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    profileUrl:
      'https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username,name}',
    scopes: [
      'instagram_basic',
      'instagram_content_publish',
      'pages_show_list',
      'pages_read_engagement',
    ],
    scopeSeparator: ',',
    usePkce: false,
    clientIdParamName: 'client_id',
    setupSteps: [
      'Buka portal Meta for Developers (https://developers.facebook.com/). Pastikan sudah login ke akun Facebook Anda dan klik "Get Started" di pojok kanan atas untuk verifikasi akun pengembang (jika belum terdaftar).',
      'Buka menu "My Apps" di kanan atas → klik tombol "Create App" → pilih use case "Other" → pilih tipe "Business".',
      'Tambahkan produk "Facebook Login for Business" dan "Instagram Graph API". Pada menu Facebook Login → Settings → "Valid OAuth Redirect URIs", tempelkan URL Callback di bawah ini.',
      'Salin App ID dan App Secret dari Settings → Basic, lalu masukkan ke panel Secrets di ViralCommand sebagai INSTAGRAM_CLIENT_ID dan INSTAGRAM_CLIENT_SECRET (atau META_CLIENT_ID & META_CLIENT_SECRET).',
    ],
    notes:
      'Penting: Jika link https://developers.facebook.com/apps/ menampilkan pesan "Page may have been removed", hal itu karena Anda belum login atau belum menyelesaikan registrasi awal di https://developers.facebook.com/. Akun Instagram juga harus bertipe Business atau Creator dan ditautkan ke Facebook Page.',
  },
  facebook: {
    provider: 'facebook',
    displayName: 'Facebook Pages',
    developerPortalName: 'Meta for Developers',
    developerPortalUrl: 'https://developers.facebook.com/',
    clientIdEnvVars: ['FACEBOOK_CLIENT_ID', 'META_CLIENT_ID', 'CLIENT_ID'],
    clientSecretEnvVars: ['FACEBOOK_CLIENT_SECRET', 'META_CLIENT_SECRET', 'CLIENT_SECRET'],
    authorizeUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    profileUrl: 'https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,category',
    scopes: ['pages_show_list', 'pages_manage_posts', 'pages_read_engagement'],
    scopeSeparator: ',',
    usePkce: false,
    clientIdParamName: 'client_id',
    setupSteps: [
      'Buka portal Meta for Developers (https://developers.facebook.com/). Pastikan Anda login Facebook dan selesaikan registrasi awal (klik "Get Started" jika belum terdaftar).',
      'Buka menu "My Apps" → pilih aplikasi yang sudah ada atau buat aplikasi tipe "Business".',
      'Aktifkan "Facebook Login for Business" → buka Settings → masukkan URL Callback di kolom "Valid OAuth Redirect URIs".',
      'Tambahkan FACEBOOK_CLIENT_ID dan FACEBOOK_CLIENT_SECRET (atau META_CLIENT_ID & META_CLIENT_SECRET) pada panel Secrets di ViralCommand.',
    ],
    notes:
      'Mengambil Page Access Token resmi untuk menerbitkan postingan ke Facebook Page milik Anda.',
  },
  tiktok: {
    provider: 'tiktok',
    displayName: 'TikTok Business / Creator',
    developerPortalName: 'TikTok for Developers',
    developerPortalUrl: 'https://developers.tiktok.com/apps',
    clientIdEnvVars: ['TIKTOK_CLIENT_KEY', 'CLIENT_ID'],
    clientSecretEnvVars: ['TIKTOK_CLIENT_SECRET', 'CLIENT_SECRET'],
    authorizeUrl: 'https://www.tiktok.com/v2/auth/authorize/',
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    profileUrl:
      'https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,display_name,username',
    scopes: ['user.info.basic', 'video.publish', 'video.upload'],
    scopeSeparator: ',',
    usePkce: true,
    clientIdParamName: 'client_key',
    setupSteps: [
      'Buka TikTok Developer Portal (developers.tiktok.com/apps) → buat aplikasi baru.',
      'Aktifkan produk "Login Kit" dan "Content Posting API (Direct Post)".',
      'Pada bagian Web/Desktop Redirect URI di Login Kit, tempelkan URL Callback di bawah ini.',
      'Masukkan Client Key sebagai TIKTOK_CLIENT_KEY dan Client Secret sebagai TIKTOK_CLIENT_SECRET di panel Secrets ViralCommand.',
    ],
    notes:
      'TikTok v2 menggunakan parameter client_key serta mendukung PKCE S256 untuk keamanan OAuth.',
  },
  youtube: {
    provider: 'youtube',
    displayName: 'YouTube Channel',
    developerPortalName: 'Google Cloud Console',
    developerPortalUrl: 'https://console.cloud.google.com/apis/credentials',
    clientIdEnvVars: ['YOUTUBE_CLIENT_ID', 'CLIENT_ID'],
    clientSecretEnvVars: ['YOUTUBE_CLIENT_SECRET', 'CLIENT_SECRET'],
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    profileUrl: 'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
    scopes: [
      'https://www.googleapis.com/auth/youtube.upload',
      'https://www.googleapis.com/auth/youtube.readonly',
    ],
    scopeSeparator: ' ',
    usePkce: false,
    clientIdParamName: 'client_id',
    setupSteps: [
      'Buka Google Cloud Console → APIs & Services → Library → aktifkan "YouTube Data API v3".',
      'Buka Credentials → Create Credentials → OAuth client ID → pilih "Web application".',
      'Pada bagian "Authorized redirect URIs", tambahkan URL Callback di bawah ini.',
      'Simpan Client ID dan Client Secret ke panel Secrets ViralCommand sebagai YOUTUBE_CLIENT_ID dan YOUTUBE_CLIENT_SECRET.',
    ],
    notes:
      'Menggunakan parameter access_type=offline & prompt=consent agar memperoleh refresh_token jangka panjang.',
  },
  linkedin: {
    provider: 'linkedin',
    displayName: 'LinkedIn Profile & Company Page',
    developerPortalName: 'LinkedIn Developer Portal',
    developerPortalUrl: 'https://www.linkedin.com/developers/apps',
    clientIdEnvVars: ['LINKEDIN_CLIENT_ID', 'CLIENT_ID'],
    clientSecretEnvVars: ['LINKEDIN_CLIENT_SECRET', 'CLIENT_SECRET'],
    authorizeUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    profileUrl: 'https://api.linkedin.com/v2/userinfo',
    scopes: ['openid', 'profile', 'email', 'w_member_social'],
    scopeSeparator: ' ',
    usePkce: false,
    clientIdParamName: 'client_id',
    setupSteps: [
      'Buka LinkedIn Developers (linkedin.com/developers/apps) → Create App dan tautkan ke LinkedIn Page Anda.',
      'Pada tab Products, aktifkan "Share on LinkedIn" dan "Sign In with LinkedIn using OpenID Connect".',
      'Pada tab Auth → OAuth 2.0 settings → "Authorized redirect URLs for your app", tambahkan URL Callback di bawah ini.',
      'Masukkan Client ID dan Primary Client Secret ke panel Secrets ViralCommand sebagai LINKEDIN_CLIENT_ID dan LINKEDIN_CLIENT_SECRET.',
    ],
    notes:
      'Mendukung publikasi post langsung via LinkedIn ugcPosts / Posts API v2 menggunakan URN anggota/organisasi.',
  },
  x: {
    provider: 'x',
    displayName: 'X (Twitter) API v2',
    developerPortalName: 'X Developer Portal',
    developerPortalUrl: 'https://developer.x.com/en/portal/dashboard',
    clientIdEnvVars: ['X_CLIENT_ID', 'CLIENT_ID'],
    clientSecretEnvVars: ['X_CLIENT_SECRET', 'CLIENT_SECRET'],
    authorizeUrl: 'https://twitter.com/i/oauth2/authorize',
    tokenUrl: 'https://api.twitter.com/2/oauth2/token',
    profileUrl: 'https://api.twitter.com/2/users/me?user.fields=id,name,username,profile_image_url',
    scopes: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
    scopeSeparator: ' ',
    usePkce: true,
    clientIdParamName: 'client_id',
    setupSteps: [
      'Buka X Developer Portal (developer.x.com/en/portal/dashboard) → pilih Project & App Anda.',
      'Pada User authentication settings → aktifkan OAuth 2.0, pilih App permissions: "Read and write", dan Type of App: "Web App, Automated App or Bot".',
      'Masukkan URL Callback di bawah ini pada kolom "Callback URI / Redirect URL".',
      'Salin OAuth 2.0 Client ID dan Client Secret (bukan API Key v1.1) ke panel Secrets ViralCommand sebagai X_CLIENT_ID dan X_CLIENT_SECRET.',
    ],
    notes:
      'Menggunakan alur OAuth 2.0 Authorization Code dengan PKCE (S256) dan endpoint POST https://api.twitter.com/2/tweets.',
  },
  threads: {
    provider: 'threads',
    displayName: 'Threads by Meta',
    developerPortalName: 'Meta for Developers (Threads API)',
    developerPortalUrl: 'https://developers.facebook.com/',
    clientIdEnvVars: ['THREADS_CLIENT_ID', 'META_CLIENT_ID', 'CLIENT_ID'],
    clientSecretEnvVars: ['THREADS_CLIENT_SECRET', 'META_CLIENT_SECRET', 'CLIENT_SECRET'],
    authorizeUrl: 'https://threads.net/oauth/authorize',
    tokenUrl: 'https://graph.threads.net/oauth/access_token',
    profileUrl: 'https://graph.threads.net/v1.0/me?fields=id,username,name,threads_profile_picture_url',
    scopes: ['threads_basic', 'threads_content_publish'],
    scopeSeparator: ',',
    usePkce: false,
    clientIdParamName: 'client_id',
    setupSteps: [
      'Buka Meta for Developers (https://developers.facebook.com/) → My Apps → Create App → pilih use case "Access the Threads API".',
      'Pada menu Threads API → Settings → bagian "Redirect Callback URLs", tempelkan URL Callback di bawah ini.',
      'Tambahkan akun Threads Anda sebagai "Threads Tester" di menu App Roles → Roles jika aplikasi masih dalam mode Development.',
      'Masukkan Threads App ID dan Threads App Secret (diambil dari menu Threads API → Settings) ke Secrets ViralCommand sebagai THREADS_CLIENT_ID dan THREADS_CLIENT_SECRET.',
    ],
    notes:
      'Mendukung pembuatan container post Threads (`/{user-id}/threads`) dan publikasi otomatis (`/{user-id}/threads_publish`).',
  },
  pinterest: {
    provider: 'pinterest',
    displayName: 'Pinterest Business API v5',
    developerPortalName: 'Pinterest Developers',
    developerPortalUrl: 'https://developers.pinterest.com/apps/',
    clientIdEnvVars: ['PINTEREST_CLIENT_ID', 'CLIENT_ID'],
    clientSecretEnvVars: ['PINTEREST_CLIENT_SECRET', 'CLIENT_SECRET'],
    authorizeUrl: 'https://www.pinterest.com/oauth/',
    tokenUrl: 'https://api.pinterest.com/v5/oauth/token',
    profileUrl: 'https://api.pinterest.com/v5/user_account',
    scopes: ['boards:read', 'boards:write', 'pins:read', 'pins:write', 'user_accounts:read'],
    scopeSeparator: ',',
    usePkce: false,
    clientIdParamName: 'client_id',
    setupSteps: [
      'Buka Pinterest Developers (developers.pinterest.com/apps) → Connect app.',
      'Pada bagian Redirect URIs di halaman konfigurasi aplikasi, tambahkan URL Callback di bawah ini.',
      'Salin App ID dan App secret ke panel Secrets ViralCommand sebagai PINTEREST_CLIENT_ID dan PINTEREST_CLIENT_SECRET.',
    ],
    notes:
      'Menerbitkan Pin visual beserta tautan tujuan (destination link) melalui Pinterest API v5.',
  },
};

export interface BuildAuthUrlOptions {
  provider: CoreProviderId;
  clientId: string;
  redirectUri: string;
  state: string;
  codeChallenge?: string;
}

export function buildProviderAuthorizeUrl(options: BuildAuthUrlOptions): string {
  const spec = PROVIDER_OAUTH_SPECS[options.provider];
  const params = new URLSearchParams();

  params.set(spec.clientIdParamName, options.clientId);
  params.set('redirect_uri', options.redirectUri);
  params.set('response_type', 'code');
  params.set('scope', spec.scopes.join(spec.scopeSeparator));
  params.set('state', options.state);

  if (options.provider === 'youtube') {
    params.set('access_type', 'offline');
    params.set('prompt', 'consent');
    params.set('include_granted_scopes', 'true');
  }

  if (spec.usePkce && options.codeChallenge) {
    params.set('code_challenge', options.codeChallenge);
    params.set('code_challenge_method', 'S256');
  }

  return `${spec.authorizeUrl}?${params.toString()}`;
}

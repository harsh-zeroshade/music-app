import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.musium.music',
  appName: 'Musium',
  webDir: 'dist',

  // ── Server ──────────────────────────────────────────────
  server: {
    // Allow cleartext HTTP for YouTube embeds on Android
    androidScheme: 'https',
    // Allow external URLs (YouTube, iTunes, Supabase)
    allowNavigation: [
      '*.youtube.com',
      '*.ytimg.com',
      '*.itunes.apple.com',
      '*.mzstatic.com',
      '*.supabase.co',
      '*.lyrics.ovh',
      '*.invidious.*',
    ],
  },

  // ── iOS ─────────────────────────────────────────────────
  ios: {
    contentInset: 'automatic',
    scrollEnabled: true,
    backgroundColor: '#0a0a0a',
    preferredContentMode: 'mobile',
    limitsNavigationsToAppBoundDomains: false,
  },

  // ── Android ─────────────────────────────────────────────
  android: {
    backgroundColor: '#0a0a0a',
    allowMixedContent: true,      // needed for YouTube iframe
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },

  // ── Plugins ─────────────────────────────────────────────
  plugins: {
    SplashScreen: {
      launchShowDuration: 2800,
      launchAutoHide: true,
      backgroundColor: '#0a0a0a',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
      layoutName: 'launch_screen',
      useDialog: false,
    },
    StatusBar: {
      style: 'Dark',
      backgroundColor: '#0a0a0a',
      overlaysWebView: false,
    },
    Keyboard: {
      resize: 'body',
      style: 'dark',
      resizeOnFullScreen: true,
    },
  },
};

export default config;

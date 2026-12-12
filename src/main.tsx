import { StrictMode, useState, useCallback, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { handleGoogleRedirect } from './lib/googleAuth';
import SplashScreen from './components/SplashScreen.tsx';

handleGoogleRedirect();

/* ── Capacitor native plugin setup (only runs inside the native app) ── */
async function setupNative() {
  try {
    const { Capacitor } = await import('@capacitor/core');
    if (!Capacitor.isNativePlatform()) return;

    const [{ StatusBar, Style }, { SplashScreen: CapSplash }, { Keyboard }] =
      await Promise.all([
        import('@capacitor/status-bar'),
        import('@capacitor/splash-screen'),
        import('@capacitor/keyboard'),
      ]);

    // Dark status bar matching app background
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0a0a0a' });

    // Hide the native splash after our custom one plays
    // (we call this after the web splash finishes)
    window.__hideNativeSplash = async () => {
      await CapSplash.hide({ fadeOutDuration: 400 });
    };

    // Keyboard pushes content up instead of overlaying it
    await Keyboard.setAccessoryBarVisible({ isVisible: false });

  } catch {
    // Not in Capacitor environment — ignore
  }
}

setupNative();

declare global {
  interface Window {
    __hideNativeSplash?: () => Promise<void>;
  }
}

function Root() {
  const [ready, setReady] = useState(false);

  const onDone = useCallback(() => {
    setReady(true);
    // Hide native splash screen after our web splash finishes
    window.__hideNativeSplash?.();
  }, []);

  return (
    <>
      {!ready && <SplashScreen onDone={onDone} />}
      <div style={{ visibility: ready ? 'visible' : 'hidden', pointerEvents: ready ? 'auto' : 'none' }}>
        <App />
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);

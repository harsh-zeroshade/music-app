import { StrictMode, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { handleGoogleRedirect } from './lib/googleAuth';
import SplashScreen from './components/SplashScreen.tsx';

handleGoogleRedirect();

function Root() {
  const [ready, setReady] = useState(false);
  const onDone = useCallback(() => setReady(true), []);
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

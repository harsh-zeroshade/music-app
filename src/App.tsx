import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { LibraryProvider } from './contexts/LibraryContext';
import { PlayerProvider } from './contexts/PlayerContext';
import { StreakProvider } from './contexts/StreakContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Search from './pages/Search';
import Library from './pages/Library';
import Login from './pages/Login';
import Profile from './pages/Profile';
import ForYou from './pages/ForYou';
import Trending from './pages/Trending';
import Settings from './pages/Settings';
import Wrapped from './pages/Wrapped';

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <ToastProvider>
          <ThemeProvider>
            <StreakProvider>
              <LibraryProvider>
                <PlayerProvider>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route element={<Layout />}>
                      <Route path="/" element={<Home />} />
                      <Route path="/search" element={<Search />} />
                      <Route path="/for-you" element={<ForYou />} />
                      <Route path="/trending" element={<Trending />} />
                      <Route path="/library" element={<ProtectedRoute><Library /></ProtectedRoute>} />
                      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/wrapped" element={<Wrapped />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </PlayerProvider>
              </LibraryProvider>
            </StreakProvider>
          </ThemeProvider>
        </ToastProvider>
      </AuthProvider>
    </HashRouter>
  );
}

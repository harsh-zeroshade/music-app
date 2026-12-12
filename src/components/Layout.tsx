import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileHeader from './MobileHeader';
import BottomNav from './BottomNav';
import PlayerDock from './PlayerDock';

export default function Layout() {
  return (
    <div className="min-h-screen font-body bg-sp-900">
      <Sidebar />
      <MobileHeader />
      <div className="md:pl-64">
        <main className="mx-auto w-full max-w-7xl px-4 pb-48 pt-4 md:px-8 md:pb-32 md:pt-8">
          <Outlet />
        </main>
      </div>
      <PlayerDock />
      <BottomNav />
    </div>
  );
}

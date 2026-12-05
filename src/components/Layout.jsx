import { Outlet, useLocation } from 'react-router-dom'
import BottomNav from './BottomNav'

export default function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="w-full min-w-0 h-full flex-1 flex flex-col overflow-hidden relative bg-[var(--bg-canvas)]">
      {/* ── SCROLLABLE PAGE CONTENT (FLOWS UNDER FLOATING TABBAR) ── */}
      <main key={pathname} className="w-full min-w-0 flex-1 overflow-y-auto no-scrollbar page-enter pb-24">
        <Outlet />
      </main>

      {/* ── FLOATING TRANSLUCENT BOTTOM NAVIGATION ── */}
      <BottomNav />
    </div>
  )
}

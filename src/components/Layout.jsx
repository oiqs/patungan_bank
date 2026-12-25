import { Outlet, useLocation } from 'react-router-dom'
import BottomNav from './BottomNav'

export default function Layout() {
  const { pathname } = useLocation()
  const isAiPage = pathname === '/ai-asisten'

  return (
    <div className="w-full min-w-0 h-full flex-1 flex flex-col overflow-hidden relative bg-[var(--bg-canvas)]">
      {/* ── SCROLLABLE PAGE CONTENT (FLOWS UNDER FLOATING TABBAR) ── */}
      <main
        key={pathname}
        className={`w-full min-w-0 flex-1 no-scrollbar page-enter ${
          isAiPage ? 'overflow-hidden flex flex-col' : 'overflow-y-auto pb-24'
        }`}
      >
        <Outlet />
      </main>

      {/* ── FLOATING TRANSLUCENT BOTTOM NAVIGATION ── */}
      <BottomNav />
    </div>
  )
}

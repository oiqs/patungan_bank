import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Home, Landmark, Handshake, Wallet, User } from 'lucide-react'
import { useI18n } from '../lib/i18n'
import { useBankStore } from '../store/useBankStore'

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function springResponse(t, omega0, zeta) {
  if (t <= 0) return 0
  const wd = omega0 * Math.sqrt(1 - zeta * zeta)
  const decay = Math.exp(-zeta * omega0 * t)
  return 1 - decay * (Math.cos(wd * t) + ((zeta * omega0) / wd) * Math.sin(wd * t))
}

function mixRgb(fromRgb, toRgb, k) {
  const t = clamp(k, 0, 1)
  const r = Math.round(fromRgb[0] + (toRgb[0] - fromRgb[0]) * t)
  const g = Math.round(fromRgb[1] + (toRgb[1] - fromRgb[1]) * t)
  const b = Math.round(fromRgb[2] + (toRgb[2] - fromRgb[2]) * t)
  return `rgb(${r}, ${g}, ${b})`
}

function getTabIndexFromPath(pathname) {
  if (pathname.startsWith('/kas')) return 1
  if (pathname.startsWith('/layanan')) return 2
  if (pathname.startsWith('/dompet')) return 3
  if (
    pathname.startsWith('/profil') ||
    pathname.startsWith('/pengaturan') ||
    pathname.startsWith('/notifikasi') ||
    pathname.startsWith('/pengurus')
  ) {
    return 4
  }
  return 0
}

export default function BottomNav() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const theme = useBankStore((state) => state.theme)
  const isDark = theme === 'dark'
  const isHidden = pathname === '/ai-asisten'

  const menu = [
    { to: '/beranda', icon: Home,      label: t('nav.beranda') },
    { to: '/kas',     icon: Landmark,  label: t('nav.kas') },
    { to: '/layanan', icon: Handshake, label: t('nav.layanan') },
    { to: '/dompet',  icon: Wallet,    label: t('nav.dompet') },
    { to: '/profil',  icon: User,      label: t('nav.profil') },
  ]

  const activeIdx = getTabIndexFromPath(pathname)
  const barRef = useRef(null)
  const tabRefs = useRef([])
  const [tabRects, setTabRects] = useState([])

  const animRef = useRef({
    fromIdx: activeIdx,
    toIdx: activeIdx,
    startTime: 0,
    rippleIdx: -1,
    rippleStart: 0,
  })
  const prevIdxRef = useRef(activeIdx)
  const rafRef = useRef(null)

  const [pillState, setPillState] = useState({
    ready: false,
    left: 5,
    width: 66,
    midX: 38,
    rippleIdx: -1,
    rippleProgress: 0,
  })

  const measureTabs = useCallback(() => {
    const rects = []
    for (let i = 0; i < 5; i++) {
      const el = tabRefs.current[i]
      if (!el) return
      rects.push({
        left: el.offsetLeft,
        width: el.offsetWidth,
        right: el.offsetLeft + el.offsetWidth,
        center: el.offsetLeft + el.offsetWidth / 2,
      })
    }
    setTabRects(rects)
  }, [])

  // Re-attach ResizeObserver setiap kali bar muncul kembali (mis. setelah keluar dari /ai-asisten)
  useLayoutEffect(() => {
    if (isHidden) return
    const el = barRef.current
    if (!el) return
    measureTabs()
    const observer = new ResizeObserver(measureTabs)
    observer.observe(el)
    return () => observer.disconnect()
  }, [isHidden, measureTabs])

  useEffect(() => {
    if (isHidden || tabRects.length < 5) return

    const prevIdx = prevIdxRef.current
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    const minEdge = tabRects[0].left
    const maxEdge = tabRects[4].right
    const activeRect = tabRects[activeIdx]

    if (prevIdx !== activeIdx) {
      prevIdxRef.current = activeIdx
      if (reducedMotion) {
        rafRef.current = requestAnimationFrame(() => {
          setPillState({
            ready: true,
            left: activeRect.left,
            width: activeRect.width,
            midX: activeRect.center,
            rippleIdx: -1,
            rippleProgress: 0,
          })
        })
        return () => {
          if (rafRef.current) cancelAnimationFrame(rafRef.current)
        }
      }

      const now = performance.now()
      animRef.current = {
        fromIdx: prevIdx,
        toIdx: activeIdx,
        startTime: now,
        rippleIdx: activeIdx,
        rippleStart: now,
      }
    } else if (animRef.current.startTime === 0) {
      rafRef.current = requestAnimationFrame(() => {
        setPillState({
          ready: true,
          left: activeRect.left,
          width: activeRect.width,
          midX: activeRect.center,
          rippleIdx: -1,
          rippleProgress: 0,
        })
      })
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current)
      }
    }

    if (reducedMotion) return

    const step = (now) => {
      const { fromIdx, toIdx, startTime, rippleIdx, rippleStart } = animRef.current
      const fromRect = tabRects[fromIdx] || activeRect
      const toRect = tabRects[toIdx] || activeRect
      const elapsedSec = (now - startTime) / 1000
      const rippleSec = (now - rippleStart) / 1000
      const movingRight = toIdx >= fromIdx

      // Leading edge fast spring (w0=19, z=0.55); trailing edge slower spring (w0=11, z=0.72)
      const leftSpring = movingRight
        ? springResponse(elapsedSec, 11, 0.72)
        : springResponse(elapsedSec, 19, 0.55)
      const rightSpring = movingRight
        ? springResponse(elapsedSec, 19, 0.55)
        : springResponse(elapsedSec, 11, 0.72)

      const rawLeft = clamp(
        fromRect.left + (toRect.left - fromRect.left) * leftSpring,
        minEdge,
        maxEdge,
      )
      const rawRight = clamp(
        fromRect.right + (toRect.right - fromRect.right) * rightSpring,
        minEdge,
        maxEdge,
      )

      const left = Math.min(rawLeft, rawRight)
      const width = Math.max(toRect.width * 0.72, Math.abs(rawRight - rawLeft))
      const midX = left + width / 2

      const rippleActive = rippleIdx >= 0 && rippleSec >= 0 && rippleSec <= 0.34

      setPillState({
        ready: true,
        left,
        width,
        midX,
        rippleIdx: rippleActive ? rippleIdx : -1,
        rippleProgress: rippleActive ? clamp(rippleSec / 0.32, 0, 1) : 0,
      })

      if (elapsedSec < 0.9 || rippleActive) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        animRef.current.startTime = 0
        setPillState({
          ready: true,
          left: toRect.left,
          width: toRect.width,
          midX: toRect.center,
          rippleIdx: -1,
          rippleProgress: 0,
        })
      }
    }

    rafRef.current = requestAnimationFrame(step)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [activeIdx, isHidden, tabRects])

  const inactiveRgb = isDark ? [180, 188, 200] : [28, 44, 37]
  const activeRgb = [255, 255, 255]

  const triggerTabRipple = (idx) => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (reducedMotion || idx !== activeIdx) return

    const now = performance.now()
    animRef.current.rippleIdx = idx
    animRef.current.rippleStart = now
    if (animRef.current.startTime === 0) {
      animRef.current.fromIdx = idx
      animRef.current.toIdx = idx
      animRef.current.startTime = now - 900
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    const tick = (tNow) => {
      const rSec = (tNow - animRef.current.rippleStart) / 1000
      if (rSec <= 0.34) {
        setPillState((prev) => ({
          ...prev,
          rippleIdx: idx,
          rippleProgress: clamp(rSec / 0.32, 0, 1),
        }))
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setPillState((prev) => ({ ...prev, rippleIdx: -1, rippleProgress: 0 }))
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  if (isHidden) return null

  const rippleRect = pillState.rippleIdx >= 0 ? tabRects[pillState.rippleIdx] : null

  return (
    <nav
      aria-label="Navigasi Utama"
      className="absolute bottom-0 inset-x-0 w-full z-40 px-3 pb-2.5 pt-2 bg-transparent pointer-events-none"
    >
      <div
        ref={barRef}
        className="pointer-events-auto relative w-full h-[58px] px-[5px] rounded-full backdrop-blur-md backdrop-saturate-150 grid grid-cols-5 items-center overflow-hidden transition-colors"
        style={{
          backgroundColor: isDark ? 'rgba(20, 23, 28, 0.80)' : 'rgba(255, 255, 255, 0.76)',
          border: isDark
            ? '1px solid rgba(255, 255, 255, 0.11)'
            : '1px solid rgba(255, 255, 255, 0.8)',
          boxShadow: isDark
            ? '0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.07)'
            : '0 8px 28px rgba(22, 35, 29, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.88)',
        }}
      >
        {/* ── STRETCH-AND-SNAP HIGHLIGHT PILL (PIXEL-ALIGNED TO EACH TAB) ── */}
        {pillState.ready && (
          <div
            aria-hidden="true"
            className="absolute top-[5px] bottom-[5px] rounded-full pointer-events-none"
            style={{
              left: `${pillState.left}px`,
              width: `${pillState.width}px`,
              background: isDark
                ? 'linear-gradient(90deg, #0D3B2B 0%, #13543D 55%, #196D50 100%)'
                : 'linear-gradient(90deg, #124E37 0%, #165B40 55%, #22805B 100%)',
              boxShadow: isDark
                ? '0 4px 14px rgba(13, 59, 43, 0.55)'
                : '0 3px 12px rgba(22, 91, 64, 0.28)',
            }}
          />
        )}

        {/* ── SUBTLE TAP PULSE (CENTERED EXACTLY ON TAPPED TAB) ── */}
        {rippleRect && (
          <div
            aria-hidden="true"
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none border-[1.5px] border-white/55"
            style={{
              left: `${rippleRect.center}px`,
              width: `${24 + pillState.rippleProgress * 22}px`,
              height: `${24 + pillState.rippleProgress * 22}px`,
              opacity: 0.5 * (1 - pillState.rippleProgress),
            }}
          />
        )}

        {/* ── 5 NAVIGATION TABS ── */}
        {menu.map((m, idx) => {
          const Icon = m.icon
          const rect = tabRects[idx]
          const isCurrent = idx === activeIdx
          const mixK = rect
            ? clamp(1 - Math.abs(pillState.midX - rect.center) / (rect.width * 0.85), 0, 1)
            : (isCurrent ? 1 : 0)
          const color = mixRgb(inactiveRgb, activeRgb, mixK)

          return (
            <NavLink
              key={m.to}
              ref={(el) => {
                tabRefs.current[idx] = el
              }}
              to={m.to}
              end={m.to === '/beranda'}
              onClick={() => triggerTabRipple(idx)}
              className="relative z-10 flex flex-col items-center justify-center gap-[2px] h-[48px] rounded-full select-none active:scale-95 transition-transform focus-visible:outline-offset-[-3px]"
              style={{ color }}
            >
              <Icon
                aria-hidden="true"
                className="w-[18px] h-[18px]"
                style={{ strokeWidth: isCurrent ? 2.25 : 1.85 }}
              />
              <span
                className={`text-[10px] leading-none tracking-tight ${
                  isCurrent ? 'font-bold' : 'font-semibold'
                }`}
              >
                {m.label}
              </span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

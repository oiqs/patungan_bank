import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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

  const menu = [
    { to: '/beranda', icon: Home,      label: t('nav.beranda') },
    { to: '/kas',     icon: Landmark,  label: t('nav.kas') },
    { to: '/layanan', icon: Handshake, label: t('nav.layanan') },
    { to: '/dompet',  icon: Wallet,    label: t('nav.dompet') },
    { to: '/profil',  icon: User,      label: t('nav.profil') },
  ]

  const activeIdx = getTabIndexFromPath(pathname)
  const barRef = useRef(null)
  const [barWidth, setBarWidth] = useState(366)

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
    left: 0,
    width: 64,
    midX: 32,
    rippleIdx: -1,
    rippleProgress: 0,
  })

  useLayoutEffect(() => {
    const el = barRef.current
    if (!el) return
    const updateWidth = () => {
      const w = el.getBoundingClientRect().width
      if (w > 0) setBarWidth(w)
    }
    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const prevIdx = prevIdxRef.current
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    const tabW = barWidth / 5
    const halfPill = Math.max(28, (tabW - 8) / 2)
    const cx = (idx) => tabW * (idx + 0.5)

    if (prevIdx !== activeIdx) {
      prevIdxRef.current = activeIdx
      if (reducedMotion) {
        const targetMid = cx(activeIdx)
        rafRef.current = requestAnimationFrame(() => {
          setPillState({
            left: clamp(targetMid - halfPill, 6, barWidth - 6 - halfPill * 2),
            width: halfPill * 2,
            midX: targetMid,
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
      const targetMid = cx(activeIdx)
      rafRef.current = requestAnimationFrame(() => {
        setPillState({
          left: clamp(targetMid - halfPill, 6, barWidth - 6 - halfPill * 2),
          width: halfPill * 2,
          midX: targetMid,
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
      const elapsedSec = (now - startTime) / 1000
      const rippleSec = (now - rippleStart) / 1000
      const movingRight = toIdx >= fromIdx

      // Leading edge uses fast spring (w0=19, z=0.55); trailing edge uses slower spring (w0=11, z=0.72)
      const leftSpring = movingRight
        ? springResponse(elapsedSec, 11, 0.72)
        : springResponse(elapsedSec, 19, 0.55)
      const rightSpring = movingRight
        ? springResponse(elapsedSec, 19, 0.55)
        : springResponse(elapsedSec, 11, 0.72)

      const posLeft = fromIdx + (toIdx - fromIdx) * leftSpring
      const posRight = fromIdx + (toIdx - fromIdx) * rightSpring

      const minEdge = 6
      const maxEdge = barWidth - 6
      const rawLeft = clamp(cx(posLeft) - halfPill, minEdge, maxEdge)
      const rawRight = clamp(cx(posRight) + halfPill, minEdge, maxEdge)

      const left = Math.min(rawLeft, rawRight)
      const width = Math.max(24, Math.abs(rawRight - rawLeft))
      const midX = left + width / 2

      const rippleActive = rippleIdx >= 0 && rippleSec >= 0 && rippleSec <= 0.42

      setPillState({
        left,
        width,
        midX,
        rippleIdx: rippleActive ? rippleIdx : -1,
        rippleProgress: rippleActive ? clamp(rippleSec / 0.4, 0, 1) : 0,
      })

      if (elapsedSec < 0.95 || rippleActive) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        const restMid = cx(toIdx)
        animRef.current.startTime = 0
        setPillState({
          left: clamp(restMid - halfPill, minEdge, maxEdge - halfPill * 2),
          width: halfPill * 2,
          midX: restMid,
          rippleIdx: -1,
          rippleProgress: 0,
        })
      }
    }

    rafRef.current = requestAnimationFrame(step)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [activeIdx, barWidth])

  const tabWidth = barWidth / 5
  const inactiveRgb = isDark ? [222, 232, 226] : [28, 44, 37]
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
      animRef.current.startTime = now - 950
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    const tick = (tNow) => {
      const rSec = (tNow - animRef.current.rippleStart) / 1000
      if (rSec <= 0.42) {
        setPillState((prev) => ({
          ...prev,
          rippleIdx: idx,
          rippleProgress: clamp(rSec / 0.4, 0, 1),
        }))
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setPillState((prev) => ({ ...prev, rippleIdx: -1, rippleProgress: 0 }))
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  if (pathname === '/ai-asisten') return null

  return (
    <nav
      aria-label="Navigasi Utama"
      className="absolute bottom-0 inset-x-0 w-full z-40 px-3 pb-2.5 pt-2 bg-transparent pointer-events-none"
    >
      <div
        ref={barRef}
        className="pointer-events-auto relative w-full h-[62px] rounded-full backdrop-blur-md backdrop-saturate-150 grid grid-cols-5 items-center overflow-hidden transition-colors"
        style={{
          backgroundColor: isDark ? 'rgba(21, 34, 28, 0.72)' : 'rgba(255, 255, 255, 0.72)',
          border: isDark
            ? '1px solid rgba(255, 255, 255, 0.14)'
            : '1px solid rgba(255, 255, 255, 0.75)',
          boxShadow: isDark
            ? '0 10px 30px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
            : '0 8px 28px rgba(22, 35, 29, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        }}
      >
        {/* ── STRETCH-AND-SNAP HIGHLIGHT PILL (CONCENTRIC FULL PILL) ── */}
        <div
          aria-hidden="true"
          className="absolute top-[5px] bottom-[5px] rounded-full pointer-events-none"
          style={{
            left: `${pillState.left}px`,
            width: `${pillState.width}px`,
            background: 'linear-gradient(90deg, #124E37 0%, #165B40 55%, #22805B 100%)',
            boxShadow: isDark
              ? '0 4px 16px rgba(102, 212, 155, 0.24)'
              : '0 4px 16px rgba(22, 91, 64, 0.32)',
          }}
        />

        {/* ── TAP RIPPLE INDICATOR (UNDER ICON, LINEAR EXPAND & FADE) ── */}
        {pillState.rippleIdx >= 0 && (
          <div
            aria-hidden="true"
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none border-[2.5px] border-white/80"
            style={{
              left: `${tabWidth * (pillState.rippleIdx + 0.5)}px`,
              width: `${34 + pillState.rippleProgress * 44}px`,
              height: `${34 + pillState.rippleProgress * 44}px`,
              opacity: 0.65 * (1 - pillState.rippleProgress),
            }}
          />
        )}

        {/* ── 5 NAVIGATION TABS ── */}
        {menu.map((m, idx) => {
          const Icon = m.icon
          const tabCenterX = tabWidth * (idx + 0.5)
          const mixK = clamp(1 - Math.abs(pillState.midX - tabCenterX) / (tabWidth * 0.85), 0, 1)
          const color = mixRgb(inactiveRgb, activeRgb, mixK)
          const isCurrent = idx === activeIdx

          if (pathname === '/ai-asisten') return null

  return (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.to === '/beranda'}
              onClick={() => triggerTabRipple(idx)}
              className="relative z-10 flex flex-col items-center justify-center h-full min-h-[44px] py-1 select-none active:scale-95 transition-transform"
              style={{ color }}
            >
              <Icon
                aria-hidden="true"
                className="w-[19px] h-[19px]"
                style={{ strokeWidth: isCurrent ? 2.3 : 1.9 }}
              />
              <span
                className={`text-[10.5px] mt-0.5 leading-none tracking-tight ${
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

import { useState, useEffect } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { Sprout, Smartphone } from 'lucide-react'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'
import AIAssistantModal from './AIAssistantModal'
import GlobalVirtualKeyboard from './GlobalVirtualKeyboard'
import NailongAvatar from './NailongAvatar'

export default function PhoneMockup({ children }) {
  const [useFrame, setUseFrame] = useState(true)
  const [currentTime, setCurrentTime] = useState('09:41')
  const [isVkOpen, setIsVkOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { isAiModalOpen, closeAiModal, theme } = useBankStore()
  const { t } = useI18n()

  const isDedicatedAiPage = pathname === '/ai-asisten'
  const isDarkPage = ['/', '/splash', '/beranda', '/pengurus', '/kas/qris', '/dompet/scan'].includes(pathname)
  const isDarkTheme = theme === 'dark'
  const hideFloatingAi = isDedicatedAiPage || ['/', '/splash', '/daftar', '/otp', '/buat-pin', '/login'].includes(pathname)

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      setCurrentTime(`${hours}:${minutes}`)
    }
    updateTime()
    const timer = setInterval(updateTime, 10000)
    return () => clearInterval(timer)
  }, [])

  const floatingAiButton = !hideFloatingAi && (
    <button
      type="button"
      onClick={() => navigate('/ai-asisten')}
      aria-label={t('ai.headerTitle')}
      title={t('ai.headerTitle')}
      className="absolute bottom-[88px] right-4 z-50 min-h-[44px] bg-gradient-to-r from-[var(--hero-start)] to-[var(--hero-end)] text-white pl-2.5 pr-3.5 py-2 rounded-full shadow-[var(--shadow-float)] flex items-center gap-1.5 text-xs font-bold active:scale-90 hover:scale-105 transition-all border border-white/20"
    >
      <NailongAvatar className="w-5 h-5" animated />
      <span className="tracking-wide">patuAI</span>
      <span className="w-2 h-2 rounded-full bg-[#45C896] shadow-[0_0_8px_#45C896]" />
    </button>
  )

  return (
    <div className="min-h-screen bg-[var(--bg-backdrop)] flex flex-col items-center justify-center p-0 sm:py-6 sm:px-4 transition-colors">

      {/* Top Floating Bar on Desktop (Tools & Toggle) */}
      <div className="hidden sm:flex items-center justify-between w-full max-w-[420px] mb-2 px-2 text-xs text-[var(--text-secondary)]">
        <Link
          to="/"
          className="flex items-center gap-1.5 hover:opacity-80 transition-opacity min-h-[44px] px-1"
          title={t('common.homeTooltip')}
        >
          <Sprout aria-hidden="true" className="w-4 h-4 stroke-[2.2] text-[var(--brand-ink)]" />
          <span className="tracking-tight text-xs">
            <span className="font-extrabold text-[var(--brand-ink)]">{t('common.appNameFirst')}</span>{' '}
            <span className="font-normal text-[var(--text-secondary)]">{t('common.appNameSecond')}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setUseFrame(prev => !prev)}
          className="min-h-[44px] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] px-3.5 py-1.5 rounded-xl text-[11px] font-semibold text-[var(--text-primary)] active:scale-[0.98] transition-colors flex items-center gap-1.5 whitespace-nowrap"
        >
          <Smartphone aria-hidden="true" className="w-3.5 h-3.5 text-[var(--brand-ink)] stroke-[2]" />
          <span>{useFrame ? t('common.hideCover') : t('common.showCover')}</span>
        </button>
      </div>

      {/* Main Container: When on desktop with frame ON, wraps in realistic iPhone chassis */}
      {useFrame ? (
        <div className="relative group w-full sm:w-auto">

          {/* ════ PHYSICAL PHONE HARDWARE BUTTONS (LEFT) ════ */}
          <div className="hidden sm:block absolute -left-[3px] top-[115px] w-[3px] h-[28px] bg-[#2E3130] rounded-l-[2px]" />
          <div className="hidden sm:block absolute -left-[3px] top-[160px] w-[3px] h-[50px] bg-[#2E3130] rounded-l-[2px]" />
          <div className="hidden sm:block absolute -left-[3px] top-[225px] w-[3px] h-[50px] bg-[#2E3130] rounded-l-[2px]" />

          {/* ════ PHYSICAL PHONE HARDWARE BUTTON (RIGHT) ════ */}
          <div className="hidden sm:block absolute -right-[3px] top-[170px] w-[3px] h-[75px] bg-[#2E3130] rounded-r-[2px]" />

          {/* ════ IPHONE TITANIUM OUTER CASING ════ */}
          <div className="w-full sm:w-[396px] sm:rounded-[56px] p-0 sm:p-[12px] bg-gradient-to-b from-[#424544] via-[#2A2C2B] to-[#1E201F] shadow-none sm:shadow-[0_24px_60px_rgba(0,0,0,0.28)] transition-all relative">

            {/* Inner Dark Bezel */}
            <div className="w-full sm:rounded-[46px] overflow-hidden bg-black relative sm:border-[3px] sm:border-[#0E100F] flex flex-col">

              {/* Speaker Earpiece Slot (Micro Line) */}
              <div className="hidden sm:block absolute top-[6px] left-1/2 -translate-x-1/2 w-[54px] h-[3.5px] bg-[#161716] rounded-full z-[85] border border-[#252827]/40" />

              {/* ════ IPHONE TOP STATUS BAR & DYNAMIC ISLAND ════ */}
              <div className="absolute top-0 inset-x-0 h-[48px] z-[80] pointer-events-none flex items-center justify-between px-7 pt-1">

                {/* Clock (Left) */}
                <span className={`font-num text-[14px] font-semibold ${isDarkPage || isDarkTheme ? 'text-white' : 'text-[var(--text-primary)]'} tracking-tight select-none`}>
                  {currentTime}
                </span>

                {/* ── DYNAMIC ISLAND (CENTER) ── */}
                <div className="absolute top-[10px] left-1/2 -translate-x-1/2 w-[114px] h-[32px] bg-black rounded-full flex items-center justify-between px-3 border border-[#222]/40">
                  <div className="w-[10px] h-[10px] rounded-full bg-[#0a0d14] border border-[#1b253b]/80 relative flex items-center justify-center">
                    <div className="w-[3px] h-[3px] rounded-full bg-[#1e3a5f]/60" />
                  </div>
                  <div className="w-[8px] h-[8px] rounded-full bg-[#080808]" />
                </div>

                {/* Status Icons (Right): Cellular, WiFi, Battery */}
                <div aria-hidden="true" className={`flex items-center gap-1.5 ${isDarkPage || isDarkTheme ? 'text-white' : 'text-[var(--text-primary)]'} select-none`}>
                  <svg className="w-4 h-3.5 fill-current" viewBox="0 0 17 12">
                    <rect x="0" y="9" width="2.5" height="3" rx="0.8" />
                    <rect x="4" y="6" width="2.5" height="6" rx="0.8" />
                    <rect x="8" y="3" width="2.5" height="9" rx="0.8" />
                    <rect x="12" y="0" width="2.5" height="12" rx="0.8" />
                  </svg>

                  <svg className="w-4 h-3.5 fill-current" viewBox="0 0 16 12">
                    <path d="M8 2.5C10.6 2.5 12.9 3.6 14.6 5.3L16 3.9C13.9 1.8 11.1 0.5 8 0.5C4.9 0.5 2.1 1.8 0 3.9L1.4 5.3C3.1 3.6 5.4 2.5 8 2.5ZM8 6.5C9.6 6.5 11.1 7.2 12.1 8.2L13.5 6.8C12.1 5.4 10.1 4.5 8 4.5C5.9 4.5 3.9 5.4 2.5 6.8L3.9 8.2C4.9 7.2 6.4 6.5 8 6.5ZM8 10C8.8 10 9.5 10.7 9.5 11.5C9.5 12.3 8.8 13 8 13C7.2 13 6.5 12.3 6.5 11.5C6.5 10.7 7.2 10 8 10Z" />
                  </svg>

                  <div className="flex items-center">
                    <div className="w-[22px] h-[11px] rounded-[3.5px] border-[1.5px] border-current p-[1.5px] flex items-center">
                      <div className="w-full h-full bg-current rounded-[1.5px]" />
                    </div>
                    <div className="w-[1.5px] h-[4px] bg-current rounded-r-[1px] -ml-[0.5px]" />
                  </div>
                </div>

              </div>

              {/* ════ SCREEN CONTENT (The App Itself - FIXED HEIGHT & FLEX CONTAINER) ════ */}
              <div
                id="phone-screen-portal"
                data-vk-open={isVkOpen ? 'true' : undefined}
                className="w-full min-w-0 h-[100dvh] sm:h-[780px] bg-[var(--bg-canvas)] relative select-text flex flex-col overflow-hidden"
              >
                {children}
                {floatingAiButton}
                <GlobalVirtualKeyboard onOpenChange={setIsVkOpen} />
              </div>

              {/* ════ IPHONE HOME INDICATOR (BOTTOM BAR) ════ */}
              <div className="hidden sm:flex absolute bottom-[3px] inset-x-0 h-[10px] z-[80] pointer-events-none items-center justify-center">
                <div className={`w-[130px] h-[4px] ${isDarkPage || isDarkTheme ? 'bg-white/65' : 'bg-[var(--text-primary)]/45'} rounded-full transition-colors`} />
              </div>

            </div>
          </div>
        </div>
      ) : (
        /* Full width mode without mockup frame */
        <div
          id="phone-screen-portal"
          data-vk-open={isVkOpen ? 'true' : undefined}
          className="w-full max-w-md h-[100dvh] bg-[var(--bg-canvas)] border-x border-[var(--border-subtle)] relative flex flex-col overflow-hidden"
        >
          {children}
          {floatingAiButton}
          <GlobalVirtualKeyboard onOpenChange={setIsVkOpen} />
        </div>
      )}

      {/* Global AI Assistant Modal */}
      <AIAssistantModal
        isOpen={isAiModalOpen}
        onClose={closeAiModal}
      />

    </div>
  )
}

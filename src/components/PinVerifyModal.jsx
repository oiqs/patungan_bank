import { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import {
  ChevronLeft,
  MoreHorizontal,
  ArrowLeft,
  Check,
  Fingerprint,
  Info,
} from 'lucide-react'
import { rp } from '../lib/format'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

const NUMPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del']

function ShieldEmblem({ status, progress, isDark }) {
  const isError = status === 'error'
  const isSuccess = status === 'success'

  const outerStroke = isError
    ? (isDark ? 'rgba(245, 137, 137, 0.34)' : 'rgba(198, 40, 40, 0.25)')
    : (isDark ? 'rgba(69, 200, 150, 0.30)' : 'rgba(22, 91, 64, 0.22)')

  const gradStart = isError
    ? (isDark ? '#2B181A' : '#FDECEC')
    : isSuccess
      ? (isDark ? '#143328' : '#D3F4E2')
      : (isDark ? '#181E24' : '#EDF7F2')
  const gradEnd = isError
    ? (isDark ? '#422024' : '#F7D2D2')
    : isSuccess
      ? (isDark ? '#1D523E' : '#9CE7BE')
      : (isDark ? '#1B362C' : '#CBE6D7')

  const iconFill = isError
    ? (isDark ? '#F58989' : '#C62828')
    : (isDark ? '#45C896' : '#165B40')

  const glowColor = isError
    ? 'rgba(198, 54, 54, 0.24)'
    : isSuccess
      ? 'rgba(20, 120, 84, 0.36)'
      : `rgba(${isDark ? '69, 200, 150' : '22, 91, 64'}, ${0.10 + progress * 0.025})`

  return (
    <div
      className="relative flex items-center justify-center w-24 h-24 select-none transition-transform duration-200"
      style={{
        transform: isSuccess ? 'scale(1.06)' : 'scale(1)',
      }}
    >
      {/* Ambient soft glow behind shield */}
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full blur-xl transition-all duration-300"
        style={{ backgroundColor: glowColor }}
      />

      {/* Layered translucent glass shield */}
      <svg
        viewBox="0 0 88 94"
        className="w-[74px] h-[78px] relative z-10 drop-shadow-[0_10px_18px_rgba(16,69,48,0.14)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pinShieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={gradStart} />
            <stop offset="100%" stopColor={gradEnd} />
          </linearGradient>
          <linearGradient id="pinShieldShine" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.26' : '0.85'} />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.06' : '0.12'} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer soft shield */}
        <path
          d="M44 5 L76 17.5 C78.5 18.5 80 20.8 80 23.4 V45.5 C80 65.8 65.4 81.2 46.8 88.2 C45 88.9 43 88.9 41.2 88.2 C22.6 81.2 8 65.8 8 45.5 V23.4 C8 20.8 9.5 18.5 12 17.5 Z"
          fill="url(#pinShieldGrad)"
          stroke={outerStroke}
          strokeWidth="2.2"
        />

        {/* Inner specular highlight */}
        <path
          d="M44 10 L71.5 20.8 C73.2 21.5 74.3 23.1 74.3 25 V44.5 C74.3 61.5 62.1 74.5 46.2 80.7 C44.8 81.2 43.2 81.2 41.8 80.7 C25.9 74.5 13.7 61.5 13.7 44.5 V25 C13.7 23.1 14.8 21.5 16.5 20.8 Z"
          fill="url(#pinShieldShine)"
        />

        {!isSuccess && (
          <g fill={iconFill}>
            {/* User head */}
            <circle cx="44" cy="36" r="8.2" />
            {/* User shoulders */}
            <path d="M29 58.2 C29 50.6 35.7 46.5 44 46.5 C52.3 46.5 59 50.6 59 58.2 C59 60.4 57.2 62 55 62 H33 C30.8 62 29 60.4 29 58.2 Z" />
          </g>
        )}
      </svg>

      {isSuccess && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-[var(--brand)] text-white flex items-center justify-center shadow-md animate-pin-pop">
            <Check aria-hidden="true" className="w-6 h-6 stroke-[2.8]" />
          </div>
        </div>
      )}
    </div>
  )
}

export default function PinVerifyModal({
  isOpen,
  onClose,
  onVerified,
  title,
  subtitle,
  amount,
}) {
  const currentUser = useBankStore((state) => state.currentUser)
  const theme = useBankStore((state) => state.theme)
  const isDark = theme === 'dark'
  const { isEn, t } = useI18n()

  const [pinInput, setPinInput] = useState('')
  const [status, setStatus] = useState('idle') // 'idle' | 'error' | 'success'
  const [errorMsg, setErrorMsg] = useState('')
  const [showInfoMenu, setShowInfoMenu] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)

  const handleClose = useCallback(() => {
    if (status === 'success') return
    setPinInput('')
    setStatus('idle')
    setErrorMsg('')
    setShowInfoMenu(false)
    onClose?.()
  }, [onClose, status])

  const triggerSuccess = useCallback(() => {
    setStatus('success')
    setErrorMsg('')
    setTimeout(() => {
      setPinInput('')
      setStatus('idle')
      setShowInfoMenu(false)
      onVerified?.()
    }, 320)
  }, [onVerified])

  const handleKeyPress = useCallback((key) => {
    if (status === 'success') return
    setShowInfoMenu(false)

    if (key === 'del') {
      setErrorMsg('')
      setStatus('idle')
      setPinInput((prev) => prev.slice(0, -1))
      return
    }

    if (key === 'bio') {
      if (!currentUser?.fingerprintAktif) {
        setStatus('error')
        setShakeKey((k) => k + 1)
        setErrorMsg(
          isEn
            ? 'Biometric auth is disabled. Please enter your 6-digit PIN.'
            : 'Biometrik belum aktif. Masukkan 6 digit PIN Anda.',
        )
        return
      }
      setPinInput('••••••')
      triggerSuccess()
      return
    }

    if (/^\d$/.test(key)) {
      setErrorMsg('')
      setStatus('idle')
      setPinInput((prev) => {
        if (prev.length >= 6) return prev
        const next = prev + key
        if (next.length === 6) {
          if (next === currentUser?.pin) {
            setTimeout(() => triggerSuccess(), 70)
          } else {
            setTimeout(() => {
              setStatus('error')
              setShakeKey((k) => k + 1)
              setErrorMsg(t('scan.wrongPin'))
              setPinInput('')
            }, 130)
          }
        }
        return next
      })
    }
  }, [currentUser?.fingerprintAktif, currentUser?.pin, isEn, status, t, triggerSuccess])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        handleClose()
      } else if (e.key >= '0' && e.key <= '9') {
        e.preventDefault()
        handleKeyPress(e.key)
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        handleKeyPress('del')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, handleClose, handleKeyPress])

  if (!isOpen) return null

  const portalTarget = typeof document !== 'undefined'
    ? document.getElementById('phone-screen-portal')
    : null

  const overlayContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-verify-title"
      onClick={(e) => e.stopPropagation()}
      className={`${
        portalTarget ? 'absolute inset-0 z-[70]' : 'fixed inset-0 z-[70]'
      } bg-[var(--bg-surface)] text-[var(--text-primary)] flex flex-col justify-between pt-12 pb-7 px-5 select-none animate-slide-up overflow-y-auto no-scrollbar`}
    >
      {/* ── TOP HEADER BAR ── */}
      <div className="relative flex items-center justify-between min-h-[44px]">
        <button
          type="button"
          onClick={handleClose}
          aria-label={t('common.back')}
          className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] active:scale-90 transition-all"
        >
          <ChevronLeft aria-hidden="true" className="w-6 h-6 stroke-[2]" />
        </button>

        <h2
          id="pin-verify-title"
          className="text-[17px] font-bold tracking-tight text-[var(--text-primary)] text-center flex-1 px-2"
        >
          {title || (isEn ? 'Enter PIN Code' : 'Masukkan Kode PIN')}
        </h2>

        <button
          type="button"
          onClick={() => setShowInfoMenu((prev) => !prev)}
          aria-label={isEn ? 'Security info' : 'Info keamanan PIN'}
          aria-expanded={showInfoMenu}
          className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] active:scale-90 transition-all"
        >
          <MoreHorizontal aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* Popover Info Keamanan */}
        {showInfoMenu && (
          <div className="absolute right-0 top-12 z-30 w-64 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-3.5 shadow-[var(--shadow-float)] text-left animate-scale-up">
            <div className="flex items-start gap-2.5">
              <Info aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] flex-shrink-0 mt-0.5 stroke-[2]" />
              <div className="space-y-1 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                <p className="font-bold text-[var(--text-primary)]">
                  {isEn ? 'Tarunesha Transaction Guard' : 'Pengamanan Transaksi Tarunesha'}
                </p>
                <p>
                  {isEn
                    ? `Active account: ${currentUser?.nama}. Biometrics: ${currentUser?.fingerprintAktif ? 'Enabled' : 'Disabled'}.`
                    : `Akun aktif: ${currentUser?.nama}. Biometrik: ${currentUser?.fingerprintAktif ? 'Aktif' : 'Nonaktif'}.`}
                </p>
                <p className="text-[var(--text-muted)]">
                  {isEn
                    ? 'Forgot PIN? Contact Secretary RT 05 (+62 813-4567-8901).'
                    : 'Lupa PIN? Hubungi Sekretaris RT 05 (+62 813-4567-8901).'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── CENTER SHIELD + TRANSACTION SUMMARY + 6 DOTS ── */}
      <div className="flex flex-col items-center justify-center my-auto py-3 gap-4">
        <ShieldEmblem status={status} progress={pinInput.length} isDark={isDark} />

        {(subtitle || Number(amount) > 0) && (
          <div className="flex flex-col items-center gap-1 max-w-[290px] text-center">
            {subtitle && (
              <p className="text-xs font-semibold text-[var(--text-secondary)] line-clamp-1">
                {subtitle}
              </p>
            )}
            {Number(amount) > 0 && (
              <span className="font-num text-sm font-extrabold text-[var(--brand-ink)] bg-[var(--brand-soft)] border border-[var(--border-subtle)] px-3.5 py-1 rounded-full">
                {rp(Number(amount))}
              </span>
            )}
          </div>
        )}

        {/* 6 PIN Dots */}
        <div
          key={shakeKey}
          aria-label={isEn ? 'PIN indicator' : 'Indikator PIN'}
          className={`flex items-center justify-center gap-4 pt-1 ${
            status === 'error' ? 'animate-pin-shake' : ''
          }`}
        >
          {Array.from({ length: 6 }).map((_, i) => {
            const filled = i < pinInput.length
            return (
              <span
                key={i}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                  status === 'error'
                    ? 'bg-[var(--danger)]'
                    : status === 'success'
                      ? 'bg-[#22805B] scale-110'
                      : filled
                        ? 'bg-[var(--brand)] dark:bg-[#45C896] animate-pin-pop shadow-[0_0_0_3px_var(--brand-soft)]'
                        : 'bg-[var(--border-strong)]/40'
                }`}
              />
            )
          })}
        </div>

        {/* Fixed-height status / error line so numpad never jumps */}
        <div className="min-h-[20px] flex items-center justify-center">
          {errorMsg ? (
            <p role="alert" className="text-xs font-bold text-[var(--danger-ink)] text-center">
              {errorMsg}
            </p>
          ) : status === 'success' ? (
            <p role="status" className="text-xs font-bold text-[var(--brand-ink)] text-center">
              {isEn ? 'PIN verified, processing...' : 'PIN terverifikasi, memproses...'}
            </p>
          ) : (
            <p className="text-[11px] font-medium text-[var(--text-muted)] text-center">
              {isEn ? 'Enter your 6-digit security PIN' : 'Masukkan 6 digit PIN keamanan Anda'}
            </p>
          )}
        </div>
      </div>

      {/* ── MINIMAL CIRCULAR NUMPAD (3×4) ── */}
      <div className="grid grid-cols-3 gap-x-5 gap-y-3.5 w-full max-w-[274px] mx-auto justify-items-center pb-2">
        {NUMPAD.map((key) => {
          const isBio = key === 'bio'
          const isDel = key === 'del'
          const bioDisabled = isBio && !currentUser?.fingerprintAktif

          const label = isBio
            ? (isEn ? 'Verify with fingerprint' : 'Verifikasi dengan sidik jari')
            : isDel
              ? (isEn ? 'Delete PIN digit' : 'Hapus digit PIN')
              : key

          return (
            <button
              key={key}
              type="button"
              aria-label={label}
              onClick={() => handleKeyPress(key)}
              className={`w-[68px] h-[68px] rounded-full flex items-center justify-center font-num text-[22px] font-semibold transition-all duration-150 active:scale-90 ${
                bioDisabled
                  ? 'bg-[var(--bg-subtle)]/55 text-[var(--text-muted)] opacity-55'
                  : 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] active:bg-[var(--brand-soft)] active:text-[var(--brand-ink)] text-[var(--text-primary)]'
              }`}
            >
              {isBio ? (
                <Fingerprint aria-hidden="true" className="w-6 h-6 text-[var(--brand-ink)] stroke-[1.9]" />
              ) : isDel ? (
                <ArrowLeft aria-hidden="true" className="w-5 h-5 text-[var(--text-secondary)] stroke-[2]" />
              ) : (
                key
              )}
            </button>
          )
        })}
      </div>
    </div>
  )

  return portalTarget ? createPortal(overlayContent, portalTarget) : overlayContent
}

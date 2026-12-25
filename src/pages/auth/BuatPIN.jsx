import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, MoreHorizontal, ArrowLeft, Fingerprint, Check } from 'lucide-react'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const NUMPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del']

export default function BuatPIN() {
  const navigate = useNavigate()
  const { setPin, updateProfil, theme } = useBankStore()
  const isDark = theme === 'dark'
  const { isEn, t } = useI18n()

  const [pinDigits, setPinDigits] = useState('')
  const [fingerprint, setFingerprint] = useState(true)
  const [pinError, setPinError] = useState('')
  const [saved, setSaved] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)

  const handleCompletePin = useCallback((fullPin) => {
    const res = setPin(fullPin)
    if (res && res.success === false) {
      setPinError(res.message)
      setShakeKey((k) => k + 1)
      setPinDigits('')
      return
    }
    updateProfil({ fingerprintAktif: fingerprint })
    setSaved(true)
    setTimeout(() => {
      navigate('/beranda')
    }, 400)
  }, [fingerprint, navigate, setPin, updateProfil])

  const handleKeyPress = useCallback((key) => {
    if (saved) return
    setPinError('')

    if (key === 'del') {
      setPinDigits((prev) => prev.slice(0, -1))
      return
    }
    if (key === 'bio') {
      setFingerprint((prev) => !prev)
      return
    }
    if (/^\d$/.test(key)) {
      setPinDigits((prev) => {
        if (prev.length >= 6) return prev
        const next = prev + key
        if (next.length === 6) {
          setTimeout(() => handleCompletePin(next), 100)
        }
        return next
      })
    }
  }, [handleCompletePin, saved])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault()
        handleKeyPress(e.key)
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        handleKeyPress('del')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleKeyPress])

  return (
    <div className="w-full flex-1 flex flex-col justify-between bg-[var(--bg-surface)] text-[var(--text-primary)] pt-12 pb-7 px-5 select-none overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between min-h-[44px]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] active:scale-90 transition-all"
        >
          <ChevronLeft aria-hidden="true" className="w-6 h-6 stroke-[2]" />
        </button>

        <h1 className="text-[17px] font-bold tracking-tight text-[var(--text-primary)] text-center flex-1">
          {t('auth.createPinTitle')}
        </h1>

        <button
          type="button"
          onClick={() => setFingerprint((f) => !f)}
          aria-label={t('auth.enableFingerprint')}
          title={t('auth.enableFingerprint')}
          className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] active:scale-90 transition-all"
        >
          <MoreHorizontal aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
        </button>
      </div>

      {/* Shield & Dots */}
      <div className="flex flex-col items-center justify-center my-auto py-3 gap-4">
        <div className="relative flex items-center justify-center w-24 h-24">
          <div
            aria-hidden="true"
            className="absolute inset-2 rounded-full blur-xl transition-all duration-300"
            style={{ backgroundColor: `rgba(${isDark ? '69, 200, 150' : '22, 91, 64'}, ${0.10 + pinDigits.length * 0.025})` }}
          />
          <svg
            viewBox="0 0 88 94"
            className="w-[74px] h-[78px] relative z-10 drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="createPinShield" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={isDark ? '#181E24' : '#EDF7F2'} />
                <stop offset="100%" stopColor={isDark ? '#1B362C' : '#CBE6D7'} />
              </linearGradient>
              <linearGradient id="createPinShine" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.28' : '0.85'} />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M44 5 L76 17.5 C78.5 18.5 80 20.8 80 23.4 V45.5 C80 65.8 65.4 81.2 46.8 88.2 C45 88.9 43 88.9 41.2 88.2 C22.6 81.2 8 65.8 8 45.5 V23.4 C8 20.8 9.5 18.5 12 17.5 Z"
              fill="url(#createPinShield)"
              stroke={isDark ? 'rgba(69, 200, 150, 0.30)' : 'rgba(22, 91, 64, 0.22)'}
              strokeWidth="2.2"
            />
            <path
              d="M44 10 L71.5 20.8 C73.2 21.5 74.3 23.1 74.3 25 V44.5 C74.3 61.5 62.1 74.5 46.2 80.7 C44.8 81.2 43.2 81.2 41.8 80.7 C25.9 74.5 13.7 61.5 13.7 44.5 V25 C13.7 23.1 14.8 21.5 16.5 20.8 Z"
              fill="url(#createPinShine)"
            />
            {!saved && (
              <g fill={isDark ? '#45C896' : '#165B40'}>
                <circle cx="44" cy="36" r="8.2" />
                <path d="M29 58.2 C29 50.6 35.7 46.5 44 46.5 C52.3 46.5 59 50.6 59 58.2 C59 60.4 57.2 62 55 62 H33 C30.8 62 29 60.4 29 58.2 Z" />
              </g>
            )}
          </svg>
          {saved && (
            <div className="absolute inset-0 z-20 flex items-center justify-center">
              <div className="w-10 h-10 rounded-full bg-[var(--brand)] text-white flex items-center justify-center shadow-md animate-pin-pop">
                <Check aria-hidden="true" className="w-6 h-6 stroke-[2.8]" />
              </div>
            </div>
          )}
        </div>

        {/* 6 Dots */}
        <div
          key={shakeKey}
          aria-label="Indikator PIN"
          className={`flex items-center justify-center gap-4 pt-1 ${pinError ? 'animate-pin-shake' : ''}`}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                pinError
                  ? 'bg-[var(--danger)]'
                  : i < pinDigits.length
                    ? 'bg-[var(--brand)] dark:bg-[#45C896] animate-pin-pop shadow-[0_0_0_3px_var(--brand-soft)]'
                    : 'bg-[var(--border-strong)]/40'
              }`}
            />
          ))}
        </div>

        <div className="min-h-[20px] flex items-center justify-center px-4 text-center">
          {pinError ? (
            <p role="alert" className="text-xs font-bold text-[var(--danger-ink)]">{pinError}</p>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              {t('auth.createPinDesc')}
            </p>
          )}
        </div>

        {/* Biometric pill toggle */}
        <button
          type="button"
          role="switch"
          aria-checked={fingerprint}
          onClick={() => setFingerprint((f) => !f)}
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition-colors ${
            fingerprint
              ? 'bg-[var(--brand-soft)] border-[var(--border-subtle)] text-[var(--brand-ink)]'
              : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)]'
          }`}
        >
          <Fingerprint aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
          <span>
            {fingerprint
              ? (isEn ? 'Biometrics enabled' : 'Sidik jari aktif')
              : (isEn ? 'Biometrics off' : 'Sidik jari nonaktif')}
          </span>
        </button>
      </div>

      {/* Circular Numpad */}
      <div className="grid grid-cols-3 gap-x-5 gap-y-3.5 w-full max-w-[274px] mx-auto justify-items-center pb-2">
        {NUMPAD.map((key) => {
          const isBio = key === 'bio'
          const isDel = key === 'del'
          return (
            <button
              key={key}
              type="button"
              aria-label={isBio ? t('auth.enableFingerprint') : isDel ? 'Hapus digit PIN' : key}
              onClick={() => handleKeyPress(key)}
              className={`w-[68px] h-[68px] rounded-full flex items-center justify-center font-num text-[22px] font-semibold transition-all duration-150 active:scale-90 ${
                isBio && fingerprint
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                  : 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] active:bg-[var(--brand-soft)] active:text-[var(--brand-ink)] text-[var(--text-primary)]'
              }`}
            >
              {isBio ? (
                <Fingerprint aria-hidden="true" className="w-6 h-6 stroke-[1.9]" />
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
}

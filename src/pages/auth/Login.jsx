import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Fingerprint,
  Delete,
  Sprout,
  Loader2,
} from 'lucide-react'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const NUMPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del']

export default function Login() {
  const navigate = useNavigate()
  const { currentUser, loginUserByPin, loginAsPreset } = useBankStore()
  const { lang, t, setLanguage } = useI18n()

  const [pin, setPin] = useState([])
  const [errorMessage, setErrorMessage] = useState('')
  const [isBiometricScanning, setIsBiometricScanning] = useState(false)

  const handlePress = (key) => {
    setErrorMessage('')

    if (key === 'del') {
      setPin(p => p.slice(0, -1))
    } else if (key === 'bio') {
      triggerBiometricLogin()
    } else if (pin.length < 6) {
      const nextPin = [...pin, key]
      setPin(nextPin)

      if (nextPin.length === 6) {
        verifyPin(nextPin.join(''))
      }
    }
  }

  const verifyPin = (enteredPin) => {
    const result = loginUserByPin(enteredPin)

    if (result.success) {
      navigate('/beranda')
    } else {
      setErrorMessage(t('auth.wrongPin'))
      setTimeout(() => {
        setPin([])
      }, 900)
    }
  }

  const triggerBiometricLogin = () => {
    setIsBiometricScanning(true)
    setErrorMessage('')
    setTimeout(() => {
      setIsBiometricScanning(false)
      if (!currentUser?.id) {
        loginAsPreset('anggota')
      }
      navigate('/beranda')
    }, 600)
  }

  return (
    <div className="w-full flex-1 flex flex-col justify-between bg-[var(--bg-surface)] select-none">

      {/* ── HEADER IDENTITAS BANK ── */}
      <div className="pt-20 sm:pt-24 pb-3 px-5 flex flex-col items-center">
        <div className="mb-3 w-14 h-14 rounded-2xl bg-[var(--brand-soft)] border border-[var(--border-subtle)] flex items-center justify-center">
          <Sprout aria-hidden="true" className="w-8 h-8 text-[var(--brand-ink)] stroke-[2.1]" />
        </div>

        <h1 className="text-2xl tracking-tight flex items-center justify-center">
          <span className="font-extrabold text-[var(--brand-ink)]">Patungan</span>
          <span className="font-light text-[var(--text-secondary)] ml-1.5">Bank</span>
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-0.5 font-medium tracking-wide">
          {t('common.communityName')}
        </p>
      </div>

      {/* ── AREA INPUT PIN ── */}
      <div className="px-5 py-2 flex flex-col items-center flex-1 justify-center">
        {errorMessage ? (
          <div
            role="alert"
            className="bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger-ink)] text-xs font-semibold px-4 py-2.5 rounded-xl mb-3"
          >
            {errorMessage}
          </div>
        ) : isBiometricScanning ? (
          <div
            role="status"
            className="bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-ink)] text-xs font-semibold px-4 py-2.5 rounded-xl mb-3 flex items-center gap-2"
          >
            <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin stroke-[2]" />
            <span>{t('auth.scanningFingerprint')}</span>
          </div>
        ) : (
          <p className="text-xs font-semibold text-[var(--text-secondary)] mb-3 text-center">
            {t('auth.enterSecurityPin')}
          </p>
        )}

        {/* PIN 6 Dots */}
        <div className="flex gap-3.5 mb-6" aria-label="Indikator PIN">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                i < pin.length
                  ? 'bg-[var(--brand-ink)] scale-110'
                  : 'bg-[var(--border-subtle)]'
              }`}
            />
          ))}
        </div>

        {/* Interactive Numpad dengan Tombol Bulat */}
        <div className="grid grid-cols-3 gap-3.5 sm:gap-4 w-full max-w-[270px] justify-items-center">
          {NUMPAD.map(key => {
            const label =
              key === 'bio'
                ? 'Masuk dengan sidik jari'
                : key === 'del'
                  ? 'Hapus digit PIN'
                  : key
            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePress(key)}
                aria-label={label}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full text-xl font-num font-bold flex items-center justify-center active:scale-95 transition-colors bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--brand-ink)] hover:bg-[var(--brand-soft)]"
              >
                {key === 'bio' ? (
                  <Fingerprint aria-hidden="true" className="w-6 h-6 text-[var(--brand-ink)] stroke-[2]" />
                ) : key === 'del' ? (
                  <Delete aria-hidden="true" className="w-6 h-6 text-[var(--text-secondary)] stroke-[2]" />
                ) : (
                  key
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── FOOTER HELP ── */}
      <div className="py-4 px-5 text-center flex flex-col gap-1 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <button
          type="button"
          onClick={() => alert(t('auth.forgotPinAlert'))}
          className="min-h-[44px] text-xs text-[var(--brand-ink)] hover:underline font-semibold transition-colors"
        >
          {t('auth.forgotPin')}
        </button>
        <p className="text-[11px] text-[var(--text-muted)]">
          {t('auth.notRegistered')}{' '}
          <button
            type="button"
            onClick={() => navigate('/daftar')}
            className="text-[var(--brand-ink)] font-bold underline hover:opacity-80 transition-opacity py-1"
          >
            {t('auth.registerNewMember')}
          </button>
        </p>
        <div className="flex items-center justify-center gap-2 pt-0.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setLanguage('id')}
            className={`min-h-[36px] px-2 rounded-lg ${lang === 'id' ? 'text-[var(--brand-ink)] underline' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
          >
            Bahasa Indonesia
          </button>
          <span className="text-[var(--border-strong)]">·</span>
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`min-h-[36px] px-2 rounded-lg ${lang === 'en' ? 'text-[var(--brand-ink)] underline' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
          >
            English
          </button>
        </div>
      </div>

    </div>
  )
}

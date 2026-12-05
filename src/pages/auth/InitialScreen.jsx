import { useNavigate } from 'react-router-dom'
import { Sprout } from 'lucide-react'
import { useI18n } from '../../lib/i18n'

export default function InitialScreen() {
  const navigate = useNavigate()
  const { t } = useI18n()

  return (
    <button
      type="button"
      onClick={() => navigate('/login')}
      aria-label={t('auth.tapToLogin')}
      title={t('auth.tapToLogin')}
      className="relative w-full h-full min-h-[100dvh] sm:min-h-full flex flex-col items-center justify-center select-none bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] p-6 active:scale-[0.99] transition-transform duration-150 overflow-hidden text-center"
    >
      {/* ── LOGO TUNAS KOMUNITAS ── */}
      <div className="relative flex items-center justify-center animate-splash-logo-in">
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center">
          <Sprout aria-hidden="true" className="w-16 h-16 sm:w-20 sm:h-20 text-white stroke-[2]" />
        </div>
      </div>

      {/* ── NAMA BANK ── */}
      <h1 className="text-3xl sm:text-4xl tracking-tight mt-6 flex items-center justify-center animate-splash-text-in select-none">
        <span className="font-extrabold text-white">
          Patungan
        </span>
        <span className="font-light ml-2 text-[#9CE7BE]">
          Bank
        </span>
      </h1>
    </button>
  )
}

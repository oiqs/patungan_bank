import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, Users, Landmark, Sprout } from 'lucide-react'
import { useI18n } from '../../lib/i18n'

export default function Splash() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const navigate = useNavigate()
  const { t } = useI18n()

  const slides = [
    { icon: CreditCard, title: t('auth.slide1Title'), desc: t('auth.slide1Desc') },
    { icon: Users,      title: t('auth.slide2Title'), desc: t('auth.slide2Desc') },
    { icon: Landmark,   title: t('auth.slide3Title'), desc: t('auth.slide3Desc') },
  ]

  const CurrentIcon = slides[currentSlide].icon

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] flex flex-col items-center justify-between px-6 py-10 pt-12">
      {/* Logo */}
      <div className="flex flex-col items-center gap-3 mt-6">
        <div className="w-20 h-20 rounded-2xl bg-white/12 flex items-center justify-center text-white border border-white/20">
          <Sprout aria-hidden="true" className="w-10 h-10 stroke-[2]" />
        </div>
        <h1 className="text-3xl tracking-tight">
          <span className="font-extrabold text-white">Patungan</span>{' '}
          <span className="font-light text-[#9CE7BE]">Bank</span>
        </h1>
        <p className="text-[var(--hero-muted)] text-sm text-center">{t('auth.tagline')}</p>
      </div>

      {/* Slide Content */}
      <div className="flex flex-col items-center gap-4 w-full">
        <div className="w-20 h-20 rounded-2xl bg-white/12 flex items-center justify-center text-white border border-white/20">
          <CurrentIcon aria-hidden="true" className="w-10 h-10 stroke-[2]" />
        </div>
        <h2 className="text-white text-xl font-bold text-center">{slides[currentSlide].title}</h2>
        <p className="text-[var(--hero-muted)] text-sm text-center max-w-xs">{slides[currentSlide].desc}</p>

        {/* Dots */}
        <div className="flex gap-1 mt-1" role="tablist" aria-label="Slide pengenalan">
          {slides.map((s, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === currentSlide}
              aria-label={s.title}
              onClick={() => setCurrentSlide(i)}
              className="min-h-[44px] min-w-[28px] flex items-center justify-center px-1"
            >
              <span
                className={`h-2 rounded-full transition-all ${
                  i === currentSlide ? 'w-6 bg-white' : 'w-2 bg-white/40'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-4 w-full">
        <button
          type="button"
          onClick={() => navigate('/daftar')}
          className="w-full min-h-[48px] py-3.5 rounded-xl bg-white text-[#165B40] font-bold text-base hover:bg-[#F6F4EF] active:scale-[0.98] transition-colors"
        >
          {t('auth.registerCitizen')}
        </button>

        <p className="text-[var(--hero-muted)] text-sm">
          {t('auth.alreadyRegistered')}{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-white font-bold underline active:opacity-80 min-h-[44px] px-1"
          >
            {t('auth.loginNow')}
          </button>
        </p>
      </div>
    </div>
  )
}

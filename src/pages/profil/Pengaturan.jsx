import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Sun,
  Moon,
  Bell,
  Calendar,
  ShieldCheck,
  HelpCircle,
  RotateCcw,
  ChevronRight,
  Check,
} from 'lucide-react'
import Card from '../../components/Card'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function Pengaturan() {
  const navigate = useNavigate()
  const {
    theme,
    setTheme,
    toggleTheme,
    pengingatIuranAktif,
    notifikasiKegiatanAktif,
    togglePengingatIuran,
    toggleNotifikasiKegiatan,
    resetStateKeAwal,
  } = useBankStore()
  const { lang, t, setLanguage } = useI18n()

  const isDark = theme === 'dark'

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pt-12 pb-24">
      {/* Header */}
      <div className="bg-[var(--bg-surface)] px-5 py-3 border-b border-[var(--border-subtle)] flex items-center gap-2 sticky top-0 z-10">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-11 h-11 -ml-2 rounded-xl flex items-center justify-center text-[var(--brand-ink)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
        </button>
        <h1 className="text-[var(--text-primary)] font-bold text-base flex-1">{t('settings.title')}</h1>
      </div>

      <div className="p-4 space-y-5">
        {/* ── TAMPILAN APLIKASI ── */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('settings.appearance')}
          </p>
          <Card className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {/* Pilihan Terang */}
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-pressed={!isDark}
                className={`p-3 rounded-2xl border-2 text-left transition-colors active:scale-[0.98] ${
                  !isDark
                    ? 'border-[var(--brand-ink)] bg-[var(--brand-soft)]'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)]'
                }`}
              >
                <div
                  className="w-full h-16 rounded-xl p-2 mb-2.5 border flex flex-col justify-between"
                  style={{ backgroundColor: '#F6F4EF', borderColor: '#DDD8CC' }}
                >
                  <div className="h-2.5 w-12 rounded" style={{ backgroundColor: '#165B40' }} />
                  <div className="space-y-1">
                    <div className="h-2 w-full rounded" style={{ backgroundColor: '#FFFFFF' }} />
                    <div className="h-2 w-2/3 rounded" style={{ backgroundColor: '#DDD8CC' }} />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sun aria-hidden="true" className="w-4 h-4 text-[var(--accent-ink)] stroke-[2]" />
                    <span className="text-xs font-bold text-[var(--text-primary)]">{t('settings.light')}</span>
                  </div>
                  {!isDark && (
                    <span className="w-4 h-4 rounded-full bg-[var(--brand)] text-white flex items-center justify-center">
                      <Check aria-hidden="true" className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
              </button>

              {/* Pilihan Gelap */}
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-pressed={isDark}
                className={`p-3 rounded-2xl border-2 text-left transition-colors active:scale-[0.98] ${
                  isDark
                    ? 'border-[var(--brand-ink)] bg-[var(--brand-soft)]'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)]'
                }`}
              >
                <div
                  className="w-full h-16 rounded-xl p-2 mb-2.5 border flex flex-col justify-between"
                  style={{ backgroundColor: '#0E1612', borderColor: '#2A4036' }}
                >
                  <div className="h-2.5 w-12 rounded" style={{ backgroundColor: '#66D49B' }} />
                  <div className="space-y-1">
                    <div className="h-2 w-full rounded" style={{ backgroundColor: '#15221C' }} />
                    <div className="h-2 w-2/3 rounded" style={{ backgroundColor: '#2A4036' }} />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Moon aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2]" />
                    <span className="text-xs font-bold text-[var(--text-primary)]">{t('settings.dark')}</span>
                  </div>
                  {isDark && (
                    <span className="w-4 h-4 rounded-full bg-[var(--brand)] text-white flex items-center justify-center">
                      <Check aria-hidden="true" className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
              </button>
            </div>

            {/* Toggle Cepat Mode Gelap */}
            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('settings.darkMode')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {isDark ? t('settings.darkModeActiveDesc') : t('settings.darkModeInactiveDesc')}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                onClick={toggleTheme}
                aria-label={t('settings.darkMode')}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                  isDark ? 'bg-[var(--brand)]' : 'bg-[var(--border-strong)]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                    isDark ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </Card>
        </div>

        {/* ── BAHASA / LANGUAGE ── */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('settings.languageSection')}
          </p>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            <button
              type="button"
              onClick={() => setLanguage('id')}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)] font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                  ID
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{t('settings.langId')}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('settings.langIdSub')}</p>
                </div>
              </div>
              {lang === 'id' ? (
                <span className="w-5 h-5 rounded-full bg-[var(--brand)] text-white flex items-center justify-center flex-shrink-0">
                  <Check aria-hidden="true" className="w-3 h-3 stroke-[3]" />
                </span>
              ) : (
                <span className="w-5 h-5 rounded-full border border-[var(--border-strong)] flex-shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setLanguage('en')}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                  EN
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{t('settings.langEn')}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('settings.langEnSub')}</p>
                </div>
              </div>
              {lang === 'en' ? (
                <span className="w-5 h-5 rounded-full bg-[var(--brand)] text-white flex items-center justify-center flex-shrink-0">
                  <Check aria-hidden="true" className="w-3 h-3 stroke-[3]" />
                </span>
              ) : (
                <span className="w-5 h-5 rounded-full border border-[var(--border-strong)] flex-shrink-0" />
              )}
            </button>
          </Card>
        </div>

        {/* ── PREFERENSI NOTIFIKASI ── */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('settings.notifPrefs')}
          </p>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)] flex items-center justify-center flex-shrink-0">
                  <Bell aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{t('settings.duesReminder')}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('settings.duesReminderSub')}</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={pengingatIuranAktif}
                onClick={togglePengingatIuran}
                aria-label={t('settings.duesReminder')}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                  pengingatIuranAktif ? 'bg-[var(--brand)]' : 'bg-[var(--border-strong)]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                    pengingatIuranAktif ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
                  <Calendar aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{t('settings.activityNews')}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('settings.activityNewsSub')}</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifikasiKegiatanAktif}
                onClick={toggleNotifikasiKegiatan}
                aria-label={t('settings.activityNews')}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                  notifikasiKegiatanAktif ? 'bg-[var(--brand)]' : 'bg-[var(--border-strong)]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                    notifikasiKegiatanAktif ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </Card>
        </div>

        {/* ── KEAMANAN & BANTUAN ── */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('settings.others')}
          </p>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            <button
              type="button"
              onClick={() => navigate('/profil/keamanan')}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--brand-soft)] text-[var(--brand-ink)] rounded-xl flex items-center justify-center flex-shrink-0">
                <ShieldCheck aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('settings.securityPin')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('settings.securityPinSub')}</p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/profil/bantuan')}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--bg-subtle)] text-[var(--text-primary)] rounded-xl flex items-center justify-center flex-shrink-0">
                <HelpCircle aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('settings.helpAbout')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('settings.helpAboutSub')}</p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (confirm(t('profil.resetConfirm'))) {
                  resetStateKeAwal()
                }
              }}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--danger-soft)] text-[var(--danger-ink)] rounded-xl flex items-center justify-center flex-shrink-0">
                <RotateCcw aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--danger-ink)]">{t('settings.resetData')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('settings.resetDataSub')}</p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--danger-ink)] stroke-[2]" />
            </button>
          </Card>
        </div>
      </div>
    </div>
  )
}

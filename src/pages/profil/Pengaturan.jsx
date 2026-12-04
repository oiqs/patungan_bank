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
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[#F4F7F5] flex flex-col pt-12 pb-24">
      {/* Header */}
      <div className="bg-white px-5 py-4 border-b border-[#E2EBE7] flex items-center gap-3 sticky top-0 z-10">
        <button
          onClick={() => navigate(-1)}
          className="p-1 -ml-1 text-[#1A6B4A] active:scale-95 transition-transform"
          title={t('common.back')}
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
        </button>
        <h1 className="text-[#111F1A] font-bold text-base flex-1">{t('settings.title')}</h1>
      </div>

      <div className="p-4 space-y-5">
        {/* ── TAMPILAN APLIKASI ── */}
        <div>
          <p className="text-[11px] font-bold text-[#4A6358] uppercase tracking-widest mb-2 px-1">
            {t('settings.appearance')}
          </p>
          <Card className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {/* Pilihan Terang */}
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`p-3 rounded-2xl border-2 text-left transition-all active:scale-[0.98] ${
                  !isDark
                    ? 'border-[#1A6B4A] bg-[#E6F4EE]/50'
                    : 'border-[#E2EBE7] hover:border-[#8FA89E]'
                }`}
              >
                {/* Mini Preview Terang (tetap terang di semua mode) */}
                <div
                  className="w-full h-16 rounded-xl p-2 mb-2.5 border flex flex-col justify-between"
                  style={{ backgroundColor: '#F4F7F5', borderColor: '#E2EBE7' }}
                >
                  <div className="h-2.5 w-12 rounded" style={{ backgroundColor: '#1A6B4A' }} />
                  <div className="space-y-1">
                    <div className="h-2 w-full rounded" style={{ backgroundColor: '#FFFFFF' }} />
                    <div className="h-2 w-2/3 rounded" style={{ backgroundColor: '#D5E2DC' }} />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sun className="w-4 h-4 text-[#F5A623] stroke-[2]" />
                    <span className="text-xs font-bold text-[#111F1A]">{t('settings.light')}</span>
                  </div>
                  {!isDark && (
                    <span className="w-4 h-4 rounded-full bg-[#1A6B4A] text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
              </button>

              {/* Pilihan Gelap */}
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`p-3 rounded-2xl border-2 text-left transition-all active:scale-[0.98] ${
                  isDark
                    ? 'border-[#4DB87F] bg-[#E6F4EE]/50'
                    : 'border-[#E2EBE7] hover:border-[#8FA89E]'
                }`}
              >
                {/* Mini Preview Gelap (tetap gelap di semua mode) */}
                <div
                  className="w-full h-16 rounded-xl p-2 mb-2.5 border flex flex-col justify-between"
                  style={{ backgroundColor: '#0D1512', borderColor: '#23352E' }}
                >
                  <div className="h-2.5 w-12 rounded" style={{ backgroundColor: '#4DB87F' }} />
                  <div className="space-y-1">
                    <div className="h-2 w-full rounded" style={{ backgroundColor: '#14211C' }} />
                    <div className="h-2 w-2/3 rounded" style={{ backgroundColor: '#23352E' }} />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Moon className="w-4 h-4 text-[#1A6B4A] stroke-[2]" />
                    <span className="text-xs font-bold text-[#111F1A]">{t('settings.dark')}</span>
                  </div>
                  {isDark && (
                    <span className="w-4 h-4 rounded-full bg-[#1A6B4A] text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
              </button>
            </div>

            {/* Toggle Cepat Mode Gelap */}
            <div className="pt-3 border-t border-[#F4F7F5] flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#111F1A]">{t('settings.darkMode')}</p>
                <p className="text-xs text-[#8FA89E] mt-0.5">
                  {isDark ? t('settings.darkModeActiveDesc') : t('settings.darkModeInactiveDesc')}
                </p>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={t('settings.darkMode')}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                  isDark ? 'bg-[#1A6B4A]' : 'bg-[#C0CCC8]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                    isDark ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </Card>
        </div>

        {/* ── BAHASA / LANGUAGE ── */}
        <div>
          <p className="text-[11px] font-bold text-[#4A6358] uppercase tracking-widest mb-2 px-1">
            {t('settings.languageSection')}
          </p>
          <Card className="divide-y divide-[#F4F7F5]">
            <button
              type="button"
              onClick={() => setLanguage('id')}
              className="w-full p-4 flex items-center justify-between gap-3 text-left active:bg-[#F4F7F5] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#E6F4EE] text-[#1A6B4A] font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                  ID
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111F1A]">{t('settings.langId')}</p>
                  <p className="text-xs text-[#8FA89E] mt-0.5">{t('settings.langIdSub')}</p>
                </div>
              </div>
              {lang === 'id' ? (
                <span className="w-5 h-5 rounded-full bg-[#1A6B4A] text-white flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              ) : (
                <span className="w-5 h-5 rounded-full border border-[#C0CCC8] flex-shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setLanguage('en')}
              className="w-full p-4 flex items-center justify-between gap-3 text-left active:bg-[#F4F7F5] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#E8EEF9] text-[#2B6CB0] font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                  EN
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111F1A]">{t('settings.langEn')}</p>
                  <p className="text-xs text-[#8FA89E] mt-0.5">{t('settings.langEnSub')}</p>
                </div>
              </div>
              {lang === 'en' ? (
                <span className="w-5 h-5 rounded-full bg-[#1A6B4A] text-white flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              ) : (
                <span className="w-5 h-5 rounded-full border border-[#C0CCC8] flex-shrink-0" />
              )}
            </button>
          </Card>
        </div>

        {/* ── PREFERENSI NOTIFIKASI ── */}
        <div>
          <p className="text-[11px] font-bold text-[#4A6358] uppercase tracking-widest mb-2 px-1">
            {t('settings.notifPrefs')}
          </p>
          <Card className="divide-y divide-[#F4F7F5]">
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FEF3DC] text-[#B7791F] flex items-center justify-center flex-shrink-0">
                  <Bell className="w-4 h-4 stroke-[2]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111F1A]">{t('settings.duesReminder')}</p>
                  <p className="text-xs text-[#8FA89E] mt-0.5">{t('settings.duesReminderSub')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={togglePengingatIuran}
                aria-label={t('settings.duesReminder')}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                  pengingatIuranAktif ? 'bg-[#1A6B4A]' : 'bg-[#C0CCC8]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                    pengingatIuranAktif ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#E6F4EE] text-[#1A6B4A] flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-4 h-4 stroke-[2]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111F1A]">{t('settings.activityNews')}</p>
                  <p className="text-xs text-[#8FA89E] mt-0.5">{t('settings.activityNewsSub')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleNotifikasiKegiatan}
                aria-label={t('settings.activityNews')}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                  notifikasiKegiatanAktif ? 'bg-[#1A6B4A]' : 'bg-[#C0CCC8]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                    notifikasiKegiatanAktif ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </Card>
        </div>

        {/* ── KEAMANAN & BANTUAN ── */}
        <div>
          <p className="text-[11px] font-bold text-[#4A6358] uppercase tracking-widest mb-2 px-1">
            {t('settings.others')}
          </p>
          <Card className="divide-y divide-[#F4F7F5]">
            <button
              type="button"
              onClick={() => navigate('/profil/keamanan')}
              className="w-full flex items-center gap-3 p-4 text-left active:bg-[#F4F7F5] transition-colors"
            >
              <div className="w-9 h-9 bg-[#E8EEF9] text-[#2B6CB0] rounded-xl flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#111F1A]">{t('settings.securityPin')}</p>
                <p className="text-xs text-[#8FA89E] mt-0.5">{t('settings.securityPinSub')}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C0CCC8] stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/profil/bantuan')}
              className="w-full flex items-center gap-3 p-4 text-left active:bg-[#F4F7F5] transition-colors"
            >
              <div className="w-9 h-9 bg-[#EEE8F9] text-[#7C3AED] rounded-xl flex items-center justify-center flex-shrink-0">
                <HelpCircle className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#111F1A]">{t('settings.helpAbout')}</p>
                <p className="text-xs text-[#8FA89E] mt-0.5">{t('settings.helpAboutSub')}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C0CCC8] stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (confirm(t('profil.resetConfirm'))) {
                  resetStateKeAwal()
                }
              }}
              className="w-full flex items-center gap-3 p-4 text-left active:bg-[#F4F7F5] transition-colors"
            >
              <div className="w-9 h-9 bg-[#FAEAEA] text-[#E84040] rounded-xl flex items-center justify-center flex-shrink-0">
                <RotateCcw className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#E84040]">{t('settings.resetData')}</p>
                <p className="text-xs text-[#8FA89E] mt-0.5">{t('settings.resetDataSub')}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#E84040] stroke-[2]" />
            </button>
          </Card>
        </div>
      </div>
    </div>
  )
}

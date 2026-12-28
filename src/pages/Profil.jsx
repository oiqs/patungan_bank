import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  User,
  Check,
  Pencil,
  ShieldCheck,
  Award,
  HelpCircle,
  LogOut,
  ChevronRight,
  Settings,
  Sun,
  Moon,
  X,
} from 'lucide-react'
import Card from '../components/Card'
import Button from '../components/Button'
import Modal from '../components/Modal'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

export default function Profil() {
  const navigate = useNavigate()
  const {
    currentUser,
    tagihanIuran,
    pinjamanList,
    notifikasi,
    theme,
    resetStateKeAwal,
  } = useBankStore()
  const { lang, t, trRole, trText } = useI18n()

  const [modalEdit, setModalEdit] = useState(false)
  const [namaEdit, setNamaEdit] = useState(currentUser.nama)
  const [telpEdit, setTelpEdit] = useState(currentUser.telepon)

  const unreadCount = notifikasi.filter(n => !n.dibaca).length
  const lunasCount = tagihanIuran.filter(item => item.status === 'lunas').length
  const isPengurus = ['Ketua', 'Bendahara', 'Sekretaris'].includes(currentUser?.peran)

  const handleSimpanEdit = (e) => {
    e.preventDefault()
    useBankStore.getState().updateProfil({ nama: namaEdit, telepon: telpEdit })
    setModalEdit(false)
  }

  return (
    <div className="w-full">

      {/* ── HEADER ── */}
      <div className="bg-[var(--bg-canvas)] pt-12 pb-3 px-5 flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-[var(--text-primary)] tracking-tight">{t('profil.title')}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/profil/pengaturan')}
            className="w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-transform shadow-xs"
            title={t('profil.settings')}
            aria-label={t('profil.settings')}
          >
            <Settings aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/notifikasi')}
            className="relative w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-transform shadow-xs"
            title={t('beranda.notifications')}
            aria-label={t('beranda.notifications')}
          >
            <Bell aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[var(--danger)] rounded-full border-2 border-[var(--bg-surface)]" />
            )}
          </button>
        </div>
      </div>

      <div className="px-4 space-y-4 pb-24">

        {/* ── METAL EMERALD PROFILE CARD ── */}
        <div
          className="relative overflow-hidden rounded-[22px] p-5 text-white border border-white/15 shadow-[0_12px_30px_rgba(11,38,28,0.22)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
          style={{
            background: 'linear-gradient(135deg, #0A241B 0%, #124231 55%, #0E3426 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 w-40 h-40 rounded-full opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(232,188,102,0.55) 0%, transparent 70%)',
            }}
          />
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-full bg-white/15 border border-white/25 flex items-center justify-center flex-shrink-0 text-white">
              <User aria-hidden="true" className="w-7 h-7 stroke-[2]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-extrabold text-white tracking-tight truncate">{currentUser.nama}</p>
              <p className="font-num text-xs text-[#A9CEBE] mt-0.5 truncate">{currentUser.telepon}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="inline-flex items-center gap-1 bg-white/12 border border-white/20 text-[#F0C875] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  <Check aria-hidden="true" className="w-3 h-3 stroke-[2.5]" /> {trRole(currentUser.peran)} · RT 05
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setNamaEdit(currentUser.nama)
                setTelpEdit(currentUser.telepon)
                setModalEdit(true)
              }}
              className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 flex items-center justify-center text-white flex-shrink-0 active:scale-90 transition-all"
              title={t('profil.editProfile')}
              aria-label={t('profil.editProfile')}
            >
              <Pencil aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* ── STATS STRIP ── */}
        <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden shadow-[var(--shadow-card)]">
          <button
            type="button"
            onClick={() => navigate('/profil/skor')}
            className="flex flex-col items-center py-4 hover:bg-[var(--bg-surface-hover)] transition-colors"
          >
            <p className="font-num text-xl font-extrabold text-[var(--text-primary)]">{currentUser.skor}</p>
            <p className="text-[11px] text-[var(--text-muted)] font-semibold mt-0.5">{t('profil.myScore')}</p>
          </button>
          <button
            type="button"
            onClick={() => navigate('/kas')}
            className="flex flex-col items-center py-4 hover:bg-[var(--bg-surface-hover)] transition-colors"
          >
            <p className="font-num text-xl font-extrabold text-[var(--text-primary)]">{lunasCount}/{tagihanIuran.length}</p>
            <p className="text-[11px] text-[var(--text-muted)] font-semibold mt-0.5">{t('profil.paidDues')}</p>
          </button>
          <button
            type="button"
            onClick={() => navigate('/layanan')}
            className="flex flex-col items-center py-4 hover:bg-[var(--bg-surface-hover)] transition-colors"
          >
            <p className="font-num text-xl font-extrabold text-[var(--text-primary)]">{pinjamanList.length}</p>
            <p className="text-[11px] text-[var(--text-muted)] font-semibold mt-0.5">{t('profil.loans')}</p>
          </button>
        </div>

        {/* ── MENU SECTIONS ── */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('profil.accountSecurity')}
          </p>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setNamaEdit(currentUser.nama)
                setTelpEdit(currentUser.telepon)
                setModalEdit(true)
              }}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--brand-soft)] text-[var(--brand-ink)] rounded-full flex items-center justify-center flex-shrink-0">
                <User aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('profil.personalData')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{trText(currentUser.alamat)}</p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/profil/keamanan')}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--bg-subtle)] text-[var(--text-primary)] rounded-full flex items-center justify-center flex-shrink-0">
                <ShieldCheck aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('profil.accountSecurityItem')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('profil.accountSecuritySub')}</p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2]" />
            </button>

            {isPengurus && (
              <button
                type="button"
                onClick={() => navigate('/pengurus')}
                className="w-full flex items-center gap-3 p-4 text-left bg-[var(--brand-soft)]/60 hover:bg-[var(--brand-soft)] transition-colors"
              >
                <div className="w-9 h-9 bg-[var(--hero-start)] text-[#F4BC52] rounded-full flex items-center justify-center flex-shrink-0">
                  <ShieldCheck aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[var(--text-primary)]">{t('profil.adminAccess')}</p>
                    <span className="text-[10px] bg-[var(--accent)] text-[var(--accent-on)] font-extrabold px-2 py-0.5 rounded-full">
                      {trRole(currentUser?.peran || 'Pengurus')}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('profil.adminAccessSub')}</p>
                </div>
                <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2]" />
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/notifikasi')}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--accent-soft)] text-[var(--accent-ink)] rounded-full flex items-center justify-center flex-shrink-0">
                <Bell aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('profil.notifTitle')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('profil.notifSub')}</p>
              </div>
              {unreadCount > 0 && (
                <span className="font-num bg-[var(--danger)] text-white text-[11px] font-bold px-2 py-0.5 rounded-full mr-1">
                  {unreadCount}
                </span>
              )}
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/profil/pengaturan')}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--brand-soft)] text-[var(--brand-ink)] rounded-full flex items-center justify-center flex-shrink-0">
                {theme === 'dark' ? (
                  <Moon aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                ) : (
                  <Sun aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('profil.settings')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {t('profil.settingsSub', {
                    theme: theme === 'dark' ? t('common.darkMode') : t('common.lightMode'),
                    lang: lang === 'en' ? 'English' : 'Indonesia',
                  })}
                </p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2]" />
            </button>
          </Card>
        </div>

        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('profil.helpInfo')}
          </p>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            <button
              type="button"
              onClick={() => navigate('/profil/skor')}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--brand-soft)] text-[var(--brand-ink)] rounded-full flex items-center justify-center flex-shrink-0">
                <Award aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('profil.eligibilityScore')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('profil.eligibilityScoreSub')}</p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/profil/bantuan')}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--bg-subtle)] text-[var(--text-primary)] rounded-full flex items-center justify-center flex-shrink-0">
                <HelpCircle aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('profil.helpContact')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('profil.helpContactSub')}</p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (confirm(t('profil.logoutConfirm'))) {
                  navigate('/login')
                }
              }}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-[var(--bg-surface-hover)] transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--danger-soft)] rounded-full flex items-center justify-center flex-shrink-0 text-[var(--danger-ink)]">
                <LogOut aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--danger-ink)]">{t('profil.logout')}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t('profil.logoutSub')}</p>
              </div>
              <ChevronRight aria-hidden="true" className="w-4 h-4 text-[var(--danger-ink)] stroke-[2]" />
            </button>
          </Card>
        </div>

        {/* Tombol Reset Data Demo */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => {
              if (confirm(t('profil.resetConfirm'))) {
                resetStateKeAwal()
              }
            }}
            className="min-h-[44px] px-3 text-xs text-[var(--text-muted)] hover:text-[var(--brand-ink)] underline transition-colors"
          >
            {t('profil.resetDemo')}
          </button>
        </div>

        {/* Disclaimer */}
        <p className="text-center text-[11px] text-[var(--text-muted)] leading-relaxed pb-4 px-4">
          {t('profil.disclaimer')}
        </p>

      </div>

      {/* MODAL EDIT DATA DIRI */}
      <Modal
        isOpen={modalEdit}
        onClose={() => setModalEdit(false)}
        labelledBy="modal-edit-profil-title"
      >
        <div className="flex items-center justify-between">
          <h3 id="modal-edit-profil-title" className="font-bold text-base text-[var(--text-primary)]">
            {t('profil.editModalTitle')}
          </h3>
          <button
            type="button"
            onClick={() => setModalEdit(false)}
            aria-label={t('common.close')}
            className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-90 transition-all"
          >
            <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        <form onSubmit={handleSimpanEdit} className="space-y-3">
          <div>
            <label htmlFor="profil-edit-nama" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('auth.fullName')}
            </label>
            <input
              id="profil-edit-nama"
              type="text"
              value={namaEdit}
              onChange={e => setNamaEdit(e.target.value)}
              className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              required
            />
          </div>

          <div>
            <label htmlFor="profil-edit-telp" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('profil.phoneNumber')}
            </label>
            <input
              id="profil-edit-telp"
              type="text"
              value={telpEdit}
              onChange={e => setTelpEdit(e.target.value)}
              className="font-num w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              required
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" full onClick={() => setModalEdit(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary" full>
              {t('profil.saveChanges')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

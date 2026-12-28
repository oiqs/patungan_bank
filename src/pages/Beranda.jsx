import { useNavigate } from 'react-router-dom'
import {
  CreditCard,
  Dices,
  Landmark,
  Heart,
  Bell,
  User,
  AlertTriangle,
  Check,
  ShieldCheck,
  Clock,
  Megaphone,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
} from 'lucide-react'
import { rp, shortRp } from '../lib/format'
import Card from '../components/Card'
import Button from '../components/Button'
import NailongAvatar from '../components/NailongAvatar'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

export default function Beranda() {
  const navigate = useNavigate()
  const {
    currentUser,
    kasSaldo,
    kasBulanIniMasuk,
    kasBulanIniKeluar,
    tagihanIuran,
    transaksi,
    notifikasi,
    pengumumanList = [],
  } = useBankStore()
  const { t, trRole, trText } = useI18n()

  const tagihanTertunggak = tagihanIuran.find(item => item.status === 'belum')
  const unreadNotif = notifikasi.filter(n => !n.dibaca).length

  const pintasan = [
    { icon: CreditCard, label: t('beranda.shortcutPay'),      bg: 'bg-[var(--brand-soft)]',  color: 'text-[var(--brand-ink)]',  to: '/kas' },
    { icon: Dices,      label: t('beranda.shortcutArisan'),   bg: 'bg-[var(--accent-soft)]', color: 'text-[var(--accent-ink)]', to: '/layanan/arisan' },
    { icon: Landmark,   label: t('beranda.shortcutLoan'),     bg: 'bg-[var(--bg-subtle)]',   color: 'text-[var(--text-primary)]', to: '/layanan/ajukan-pinjaman' },
    { icon: Heart,      label: t('beranda.shortcutDonation'), bg: 'bg-[var(--danger-soft)]', color: 'text-[var(--danger-ink)]', to: '/layanan/kegiatan' },
  ]

  const isPengurus = ['Bendahara', 'Ketua', 'Sekretaris'].includes(currentUser?.peran)

  return (
    <div className="w-full">

      {/* ── HEADER HERO ── */}
      <div className="bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] pt-12 pb-7 px-5 rounded-b-[28px]">

        {/* Top row */}
        <div className="flex items-center justify-between mb-5">
          <div className="min-w-0 pr-3">
            <p className="text-[var(--hero-muted)] text-xs font-medium">{t('beranda.hello')}</p>
            <p className="text-white text-lg font-extrabold leading-tight mt-0.5 truncate">{currentUser.nama}</p>
            <p className="text-[var(--hero-muted)] text-[11px] font-medium mt-0.5">
              {trRole(currentUser.peran)} · RT 05
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <button
              type="button"
              onClick={() => navigate('/notifikasi')}
              className="relative w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white active:scale-90 transition-transform"
              title={t('beranda.notifications')}
              aria-label={t('beranda.notifications')}
            >
              <Bell aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              {unreadNotif > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[#F5A623] rounded-full border-2 border-[var(--hero-end)]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/profil')}
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 border-2 border-white/40 flex items-center justify-center text-white active:scale-90 transition-transform"
              title={t('beranda.myProfile')}
              aria-label={t('beranda.myProfile')}
            >
              <User aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* Balance card */}
        <div className="bg-[var(--hero-surface)] border border-[var(--hero-border)] rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="text-[var(--hero-muted)] text-[11px] font-semibold uppercase tracking-wider">
              {t('beranda.kasLabel')}
            </p>
            {tagihanTertunggak ? (
              <button
                type="button"
                onClick={() => navigate('/kas')}
                className="text-[#FDE09B] hover:text-white text-[11px] font-semibold whitespace-nowrap active:opacity-75 transition-colors flex items-center gap-1 min-h-[32px]"
              >
                <AlertTriangle aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
                <span>{t('beranda.hasBills')}</span>
                <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
              </button>
            ) : (
              <span className="text-[#9CE7BE] text-[11px] font-semibold whitespace-nowrap flex items-center gap-1">
                <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{t('beranda.allPaid')}</span>
              </span>
            )}
          </div>

          <p className="font-num text-white text-3xl font-extrabold tracking-tight mt-1 mb-1">{rp(kasSaldo)}</p>
          <p className="text-[var(--hero-muted)] text-xs">{t('beranda.transparentDesc')}</p>

          <div className="flex gap-4 mt-4 pt-4 border-t border-white/20">
            <div className="flex-1">
              <p className="text-[var(--hero-muted)] text-[10px] font-semibold uppercase tracking-wider mb-1">
                {t('beranda.incomeMonth')}
              </p>
              <p className="font-num text-[var(--hero-in)] text-sm font-bold flex items-center gap-1">
                <ArrowDownLeft aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
                {shortRp(kasBulanIniMasuk)}
              </p>
            </div>
            <div className="w-px bg-white/20" />
            <div className="flex-1">
              <p className="text-[var(--hero-muted)] text-[10px] font-semibold uppercase tracking-wider mb-1">
                {t('beranda.expenseMonth')}
              </p>
              <p className="font-num text-[var(--hero-out)] text-sm font-bold flex items-center gap-1">
                <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
                {shortRp(kasBulanIniKeluar)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 mt-5 space-y-4 pb-20">

        {/* ── BANNER KHUSUS PENGURUS ── */}
        {isPengurus && (
          <button
            type="button"
            onClick={() => navigate('/pengurus')}
            className="w-full text-left bg-[var(--hero-start)] hover:bg-[var(--hero-end)] rounded-2xl p-4 text-white flex items-center justify-between active:scale-[0.99] transition-colors border border-[var(--hero-border)]"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/12 flex items-center justify-center flex-shrink-0 text-[#F4BC52]">
                <ShieldCheck aria-hidden="true" className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#F4BC52] tracking-wider">{t('beranda.adminAccess')}</p>
                <p className="text-sm font-bold text-white">{t('beranda.openAdminPanel')}</p>
              </div>
            </div>
            <span className="text-white font-bold text-sm flex items-center gap-1">
              {t('beranda.enter')} <ChevronRight aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </span>
          </button>
        )}

        {/* ── PINTASAN ── */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2.5 px-1">
            {t('beranda.shortcuts')}
          </p>
          <div className="grid grid-cols-4 gap-3">
            {pintasan.map((p) => {
              const Icon = p.icon
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => navigate(p.to)}
                  className="flex flex-col items-center gap-1.5 min-h-[44px] active:scale-95 transition-transform"
                >
                  <div className={`w-14 h-14 ${p.bg} ${p.color} border border-[var(--border-subtle)] rounded-2xl flex items-center justify-center`}>
                    <Icon aria-hidden="true" className="w-6 h-6 stroke-[1.9]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)] text-center leading-tight">
                    {p.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* ── FITUR AI ASSISTANT CARD ── */}
        <button
          type="button"
          onClick={() => navigate('/ai-asisten')}
          className="w-full text-left bg-gradient-to-r from-[var(--hero-start)] to-[var(--hero-end)] hover:brightness-110 rounded-2xl p-3.5 text-white flex items-center gap-3 active:scale-[0.99] transition-all border border-[var(--hero-border)] shadow-[var(--shadow-card)]"
        >
          <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center p-1.5 flex-shrink-0 border border-white/15">
            <NailongAvatar className="w-8 h-8" animated />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="font-bold text-sm text-white tracking-tight">patuAI Asisten</span>
              <span className="text-[10px] bg-[var(--accent)] text-[var(--accent-on)] font-extrabold px-2 py-0.5 rounded-md whitespace-nowrap leading-none">
                AI
              </span>
            </div>
            <p className="text-[11px] text-[var(--hero-muted)] leading-tight truncate">
              {t('beranda.aiSub')}
            </p>
          </div>
          <div className="flex-shrink-0 bg-white/10 border border-white/18 rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-1 text-white">
            <span>{t('beranda.ask')}</span>
            <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
        </button>

        {/* ── ALERT TAGIHAN JATUH TEMPO ── */}
        {tagihanTertunggak && (
          <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0 text-[var(--accent-ink)]">
              <Clock aria-hidden="true" className="w-5 h-5 stroke-[2]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[var(--accent-ink)]">{trText(tagihanTertunggak.judul)}</p>
              <p className="font-num text-xs text-[var(--text-primary)] mt-0.5">
                {t('common.dueDate')}: {trText(tagihanTertunggak.jatuhTempo)} ({rp(tagihanTertunggak.nominal)})
              </p>
            </div>
            <Button
              variant="accent"
              size="sm"
              onClick={() => navigate('/kas')}
            >
              {t('common.pay')}
            </Button>
          </div>
        )}

        {/* ── PENGUMUMAN RAPAT / AGENDA (DINAMIS DARI PENGURUS) ── */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2.5 px-1">
            {t('beranda.announcements')}
          </p>
          {pengumumanList.length === 0 ? (
            <Card className="p-4 text-center">
              <p className="text-xs text-[var(--text-muted)]">Belum ada pengumuman atau jadwal rapat terbaru.</p>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {pengumumanList.slice(0, 2).map((pg) => (
                <Card key={pg.id} className="p-4 flex gap-3 items-start">
                  <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center flex-shrink-0 text-[var(--brand-ink)]">
                    <Megaphone aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-sm font-bold text-[var(--text-primary)]">{pg.judul}</p>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                        {pg.kategori}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {pg.tanggal} · {pg.lokasi}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                      {pg.isi}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* ── AKTIVITAS TERBARU ── */}
        <div>
          <div className="flex items-center justify-between mb-2.5 px-1">
            <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              {t('beranda.recentActivity')}
            </p>
            <button
              type="button"
              onClick={() => navigate('/kas')}
              className="min-h-[36px] text-xs font-bold text-[var(--brand-ink)] hover:underline active:scale-95 flex items-center gap-0.5"
            >
              {t('beranda.seeOfficialCash')} <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
            </button>
          </div>
          <Card>
            {transaksi.length === 0 ? (
              <div className="p-6 text-center flex flex-col items-center gap-2">
                <ReceiptText aria-hidden="true" className="w-8 h-8 text-[var(--text-muted)] stroke-[1.6]" />
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  Belum ada transaksi tercatat.
                </p>
              </div>
            ) : (
              transaksi.slice(0, 4).map((a, i) => (
                <div
                  key={a.id || i}
                  className={`flex items-center gap-3 p-4 ${i < Math.min(transaksi.length, 4) - 1 ? 'border-b border-[var(--border-subtle)]' : ''}`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    a.amount > 0
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                      : 'bg-[var(--danger-soft)] text-[var(--danger-ink)]'
                  }`}>
                    {a.amount > 0 ? (
                      <ArrowDownLeft aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
                    ) : (
                      <ArrowUpRight aria-hidden="true" className="w-5 h-5 stroke-[2.2]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{trText(a.judul)}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{trText(a.sub)}</p>
                  </div>
                  <p className={`font-num text-sm font-bold flex-shrink-0 ${a.amount > 0 ? 'text-[var(--brand-ink)]' : 'text-[var(--danger-ink)]'}`}>
                    {a.amount > 0 ? '+' : '-'}{shortRp(Math.abs(a.amount))}
                  </p>
                </div>
              ))
            )}
          </Card>
        </div>

      </div>
    </div>
  )
}

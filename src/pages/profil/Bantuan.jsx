import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronDown,
  MessageCircle,
  ShieldAlert,
} from 'lucide-react'
import Card from '../../components/Card'
import { PENGURUS_RESMI } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function Bantuan() {
  const navigate = useNavigate()
  const [openIndex, setOpenIndex] = useState(0)
  const { lang, t, trRole } = useI18n()

  const faqList = lang === 'en' ? [
    {
      q: 'Is Patungan Bank a commercial bank?',
      a: 'No. Patungan Bank is a digital mutual-cooperation financial platform exclusively for Tarunesha residents. It transparently manages mandatory dues, voluntary savings, arisan, and micro-financing.',
    },
    {
      q: 'How do I pay monthly dues?',
      a: 'You can pay dues directly using your Tarunesha Pay wallet balance or by scanning the dynamic QRIS code in the Treasury menu.',
    },
    {
      q: 'How are arisan winners drawn fairly?',
      a: 'Arisan winners are drawn using a transparent digital randomizer during the RT 05 neighborhood meeting, visible live to all residents.',
    },
    {
      q: 'What are the requirements for a capital loan?',
      a: 'Applicants must be registered RT 05 residents with an active reputation score of at least 70, submit the online form, and include 1 resident guarantor.',
    },
    {
      q: 'What if a resident does not own a smartphone?',
      a: 'Officers provide a Cash Assistance Mode where the treasurer accepts physical cash and records it directly to the resident’s account.',
    },
  ] : [
    {
      q: 'Apakah Patungan Bank adalah bank umum?',
      a: 'Bukan. Patungan Bank adalah aplikasi tata kelola keuangan gotong royong digital khusus warga Tarunesha. Sistem ini mengelola iuran wajib, tabungan sukarela, arisan, serta pinjaman mikro produktif secara transparan.',
    },
    {
      q: 'Bagaimana cara membayar iuran bulanan?',
      a: 'Anda dapat membayar iuran secara langsung melalui saldo Dompet Tarunesha Pay atau memindai kode QRIS dinamis yang disediakan di menu Kas.',
    },
    {
      q: 'Bagaimana arisan dikocok secara adil?',
      a: 'Arisan dikocok menggunakan algoritma acak transparan digital saat pertemuan rapat warga RT 05. Seluruh warga dapat melihat layar undian secara langsung.',
    },
    {
      q: 'Apa syarat mengajukan pinjaman modal?',
      a: 'Syarat utama adalah warga terdaftar RT 05, memiliki skor reputasi keaktifan minimal 70, mengisi formulir online, dan mencantumkan 1 warga penjamin.',
    },
    {
      q: 'Bagaimana jika ada warga yang tidak punya HP?',
      a: 'Pengurus menyediakan fitur Mode Bantuan Tunai, di mana bendahara dapat menerima uang tunai fisik dan langsung membukukannya ke akun warga terkait.',
    },
  ]

  const kontakPengurus = [
    { nama: PENGURUS_RESMI.ketua.nama, peran: PENGURUS_RESMI.ketua.peran, no: PENGURUS_RESMI.ketua.telepon, wa: PENGURUS_RESMI.ketua.wa },
    { nama: PENGURUS_RESMI.bendahara.nama, peran: PENGURUS_RESMI.bendahara.peran, no: PENGURUS_RESMI.bendahara.telepon, wa: PENGURUS_RESMI.bendahara.wa },
    { nama: PENGURUS_RESMI.sekretaris.nama, peran: PENGURUS_RESMI.sekretaris.peran, no: PENGURUS_RESMI.sekretaris.telepon, wa: PENGURUS_RESMI.sekretaris.wa },
  ]

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pb-24">
      {/* Sticky Header */}
      <div className="bg-[var(--bg-surface)] pt-12 pb-3 px-4 border-b border-[var(--border-subtle)] flex items-center gap-2.5 sticky top-0 z-10">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-all flex-shrink-0"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
        </button>
        <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight flex-1 truncate">{t('help.title')}</h1>
      </div>

      <div className="p-4 space-y-5">
        {/* Banner */}
        <div
          className="rounded-[22px] p-5 text-white border border-white/15"
          style={{
            background: 'linear-gradient(135deg, #0A241B 0%, #124231 55%, #0E3426 100%)',
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#A9CEBE] font-semibold mb-1">{t('help.bannerTag')}</p>
          <h2 className="text-lg font-extrabold">{t('help.bannerTitle')}</h2>
          <p className="text-xs text-[#A9CEBE] mt-1 leading-relaxed">
            {t('help.bannerDesc')}
          </p>
        </div>

        {/* FAQ Accordion */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3 px-1">
            {t('help.faqSection')}
          </p>
          <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
            {faqList.map((item, idx) => {
              const isOpen = openIndex === idx
              return (
                <div key={idx} className="p-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full min-h-[36px] flex items-center justify-between text-left gap-3"
                  >
                    <span className="text-sm font-bold text-[var(--text-primary)]">{item.q}</span>
                    <span className={`text-sm text-[var(--brand-ink)] transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                      <ChevronDown aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                    </span>
                  </button>
                  {isOpen && (
                    <p className="text-xs text-[var(--text-secondary)] mt-2.5 leading-relaxed bg-[var(--bg-subtle)] p-3 rounded-xl">
                      {item.a}
                    </p>
                  )}
                </div>
              )
            })}
          </Card>
        </div>

        {/* Kontak Pengurus */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3 px-1">
            {t('help.contactSection')}
          </p>
          <div className="space-y-2">
            {kontakPengurus.map((p, i) => (
              <Card key={i} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{p.nama}</p>
                  <p className="text-xs text-[var(--text-muted)]">{trRole(p.peran)}</p>
                  <p className="font-num text-xs text-[var(--brand-ink)] font-semibold mt-1">{p.no}</p>
                </div>
                <a
                  href={p.wa}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 active:scale-95 transition-colors"
                >
                  <MessageCircle aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  <span>WhatsApp</span>
                </a>
              </Card>
            ))}
          </div>
        </div>

        {/* Disclaimer Hukum */}
        <div className="bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-2xl p-4 text-xs text-[var(--text-primary)] leading-relaxed">
          <strong className="mb-1 text-sm flex items-center gap-1.5 text-[var(--accent-ink)]">
            <ShieldAlert aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            <span>{t('help.legalTitle')}</span>
          </strong>
          {t('help.legalDesc')}
        </div>
      </div>
    </div>
  )
}

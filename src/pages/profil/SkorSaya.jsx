import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Target, Award } from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import { rp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function SkorSaya() {
  const navigate = useNavigate()
  const { currentUser } = useBankStore()
  const { lang, t } = useI18n()

  const faktorList = lang === 'en' ? [
    { nama: 'Mandatory Dues Discipline', bobot: '35%', skor: 95, status: 'Excellent', desc: '9 out of 11 months paid on time before the 20th.' },
    { nama: 'Arisan & Event Participation', bobot: '25%', skor: 90, status: 'Active', desc: 'Regularly joins monthly arisan and social fund donations.' },
    { nama: 'Loan Installment History', bobot: '25%', skor: 85, status: 'Smooth', desc: 'Agricultural loan running 2 installments with zero late payments.' },
    { nama: 'Meeting & Mutual Aid Attendance', bobot: '15%', skor: 60, status: 'Needs Improvement', desc: 'Attended 2 out of 4 regular Tarunesha neighborhood meetings.' },
  ] : [
    { nama: 'Kedisiplinan Iuran Wajib', bobot: '35%', skor: 95, status: 'Sangat Baik', desc: '9 dari 11 bulan terbayar tepat waktu sebelum tanggal 20.' },
    { nama: 'Partisipasi Arisan & Patungan', bobot: '25%', skor: 90, status: 'Aktif', desc: 'Rutin ikut serta arisan bulanan dan sumbangan dana sosial.' },
    { nama: 'Riwayat Cicilan Pinjaman', bobot: '25%', skor: 85, status: 'Lancar', desc: 'Pinjaman Pertanian berjalan 2 kali cicilan tanpa keterlambatan.' },
    { nama: 'Kehadiran Musyawarah & Gotong Royong', bobot: '15%', skor: 60, status: 'Perlu Ditingkatkan', desc: 'Menghadiri 2 dari 4 agenda rapat rutin Tarunesha.' },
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
        <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight flex-1 truncate">{t('score.title')}</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Score Metal Emerald Hero Card */}
        <div
          className="rounded-[22px] p-6 text-white text-center relative overflow-hidden border border-white/15 shadow-[0_12px_30px_rgba(11,38,28,0.22)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
          style={{
            background: 'linear-gradient(135deg, #0A241B 0%, #124231 55%, #0E3426 100%)',
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#A9CEBE] font-semibold mb-2">{t('score.indexTitle')}</p>

          <div className="w-24 h-24 rounded-full bg-white/10 border-2 border-[#F0C875]/70 mx-auto flex flex-col items-center justify-center my-3">
            <span className="font-num text-3xl font-extrabold leading-none">{currentUser.skor}</span>
            <span className="text-[10px] text-[#F0C875] font-bold tracking-wider mt-1">{t('score.outOf100')}</span>
          </div>

          <span className="inline-flex items-center gap-1.5 bg-white/12 border border-white/20 text-[#F0C875] font-bold text-xs px-3.5 py-1 rounded-full mb-3">
            <Award aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>{t('score.category')}</span>
          </span>

          <div className="bg-white/8 rounded-2xl p-3 border border-white/15 mt-2">
            <p className="text-xs text-[#A9CEBE]">{t('score.activeLimit')}</p>
            <p className="font-num text-xl font-extrabold text-white mt-0.5">{rp(currentUser.plafonTersedia)}</p>
          </div>
        </div>

        {/* CREDIT SCORING INSIGHT */}
        <div className="bg-[var(--brand-soft)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2.2]" />
              <p className="text-xs font-bold text-[var(--brand-ink)] uppercase tracking-wider">{t('score.aiTitle')}</p>
            </div>
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Demo</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed" dangerouslySetInnerHTML={{ __html: t('score.aiDesc') }} />
          <div className="bg-[var(--bg-surface)] p-3 rounded-xl border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
            <span className="text-[var(--brand-ink)] font-bold">{t('score.aiRecLabel')}</span>
            <span className="bg-[var(--brand-soft)] text-[var(--brand-ink)] font-bold px-2.5 py-1 rounded-md text-[11px]">
              {t('score.aiRecBadge')}
            </span>
          </div>
        </div>

        {/* Rincian Faktor Penilaian */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3 px-1">
            {t('score.factorsSection')}
          </p>
          <div className="space-y-2.5">
            {faktorList.map((f, i) => (
              <Card key={i} className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{f.nama}</p>
                    <span className="font-num text-[11px] text-[var(--text-muted)] font-semibold">{t('score.weight', { w: f.bobot })}</span>
                  </div>
                  <span className={`font-num text-xs font-bold px-2.5 py-1 rounded-lg ${
                    f.skor >= 90
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                      : f.skor >= 75
                        ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                        : 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                  }`}>
                    {f.skor} · {f.status}
                  </span>
                </div>

                <div className="w-full h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden my-2">
                  <div
                    className={`h-full rounded-full transition-all ${
                      f.skor >= 75 ? 'bg-[var(--brand)]' : 'bg-[var(--accent)]'
                    }`}
                    style={{ width: `${f.skor}%` }}
                  />
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Saran Peningkatan Plafon */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3 px-1">
            {t('score.tipsSection')}
          </p>
          <Card className="p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center flex-shrink-0 mt-0.5">
                <Target aria-hidden="true" className="w-5 h-5 text-[var(--accent-ink)] stroke-[2]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">{t('score.targetLimit')}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed" dangerouslySetInnerHTML={{ __html: t('score.boostIntro') }} />
                <ul className="text-xs text-[var(--text-secondary)] list-disc list-inside mt-2 space-y-1">
                  <li>{t('score.tip1')}</li>
                  <li>{t('score.tip2')}</li>
                  <li>{t('score.tip3')}</li>
                </ul>
              </div>
            </div>

            <Button full size="sm" variant="primary" onClick={() => navigate('/kas')}>
              {t('score.payNow')}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  )
}

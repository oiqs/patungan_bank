import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Users,
  Dices,
  Trophy,
  Check,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import { rp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function Arisan() {
  const navigate = useNavigate()
  const { arisan, simpanPemenangArisan, bayarArisan } = useBankStore()
  const { t, trText } = useI18n()

  const [showUndian, setShowUndian] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [displayName, setDisplayName] = useState('?')
  const [winner, setWinner] = useState(null)
  const [notifBayar, setNotifBayar] = useState('')

  const handleUndian = () => {
    setShowUndian(true)
    setSpinning(true)
    setWinner(null)

    const list = arisan.peserta.filter(p => !p.menang).map(p => p.nama)
    const candidates = list.length > 0 ? list : arisan.peserta.map(p => p.nama)

    let counter = 0
    const interval = setInterval(() => {
      setDisplayName(candidates[counter % candidates.length])
      counter++
    }, 80)

    setTimeout(() => {
      clearInterval(interval)
      const pemenang = candidates[Math.floor(Math.random() * candidates.length)]
      simpanPemenangArisan(pemenang, arisan.pot)
      setWinner(pemenang)
      setDisplayName(pemenang)
      setSpinning(false)
    }, 1500)
  }

  const handleSetor = (nama) => {
    bayarArisan(nama)
    setNotifBayar(t('arisan.depositSuccess', { name: nama }))
    setTimeout(() => setNotifBayar(''), 2000)
  }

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
          <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-[var(--text-primary)] font-bold text-base flex-1">{t('arisan.title')}</h1>
      </div>

      <div className="flex-1 px-4 py-4 flex flex-col gap-4">
        {notifBayar && (
          <div
            role="status"
            className="bg-[var(--brand-soft)] border border-[var(--border-subtle)] text-[var(--brand-ink)] text-xs font-bold p-3 rounded-xl text-center"
          >
            {notifBayar}
          </div>
        )}

        {/* Arisan Card */}
        <div className="p-5 bg-gradient-to-b from-[var(--hero-start)] to-[var(--hero-end)] text-white rounded-2xl border border-[var(--border-subtle)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[var(--hero-muted)] text-xs mb-1 font-semibold uppercase tracking-wider">{t('arisan.currentPeriod')}</p>
              <h2 className="text-white font-extrabold text-lg">{trText(arisan.judul)}</h2>
              <p className="font-num text-[var(--hero-muted)] text-xs mt-0.5">
                {trText(arisan.periode)} · {t('arisan.depositPerPerson', { amount: rp(arisan.nominalSetoran) })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[var(--hero-muted)] text-xs mb-1 font-semibold uppercase tracking-wider">{t('arisan.totalPool')}</p>
              <p className="font-num text-white font-extrabold text-2xl">{rp(arisan.pot)}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-between gap-2">
            <span className="font-num text-xs text-white flex items-center gap-1.5">
              <Users aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
              {t('arisan.paidCount', { paid: arisan.peserta.filter(p => p.lunas).length, total: arisan.peserta.length })}
            </span>
            <Button
              variant="accent"
              size="sm"
              onClick={handleUndian}
            >
              <Dices aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              <span>{t('arisan.drawBtn')}</span>
            </Button>
          </div>
        </div>

        {/* Daftar Peserta */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              {t('arisan.participants', { count: arisan.peserta.length })}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {arisan.peserta.map((p, i) => (
              <Card key={i} className="flex items-center gap-3 px-4 py-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-sm font-bold text-[var(--brand-ink)]">
                  {p.nama.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[var(--text-primary)] truncate">{p.nama}</p>
                  <p className="font-num text-[11px] text-[var(--text-muted)]">{t('arisan.depositLabel', { amount: rp(arisan.nominalSetoran) })}</p>
                </div>
                {p.lunas ? (
                  <span className="text-xs font-bold text-[var(--brand-ink)] bg-[var(--brand-soft)] px-3 py-1.5 rounded-lg inline-flex items-center gap-1">
                    <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.5]" /> {t('common.paid')}
                  </span>
                ) : (
                  <Button
                    size="sm"
                    variant="accent"
                    onClick={() => handleSetor(p.nama)}
                  >
                    {t('arisan.depositNow')}
                  </Button>
                )}
              </Card>
            ))}
          </div>
        </div>

        {/* Pemenang Sebelumnya */}
        <div>
          <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-1">
            {t('arisan.winnerHistory')}
          </p>
          <Card className="overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-subtle)]">
                  <th className="px-4 py-2.5 text-left text-[var(--text-secondary)] font-bold">{t('arisan.winnerName')}</th>
                  <th className="px-4 py-2.5 text-left text-[var(--text-secondary)] font-bold">{t('arisan.period')}</th>
                  <th className="px-4 py-2.5 text-right text-[var(--text-secondary)] font-bold">{t('arisan.potReceived')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {arisan.riwayatPemenang.map((pw, i) => (
                  <tr key={i} className="hover:bg-[var(--bg-surface-hover)]">
                    <td className="px-4 py-3 text-[var(--text-primary)] font-bold">{pw.nama}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{trText(pw.bulan)}</td>
                    <td className="font-num px-4 py-3 text-right text-[var(--brand-ink)] font-extrabold">
                      {typeof pw.jumlah === 'number' ? rp(pw.jumlah) : pw.jumlah}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>

      {/* Undian Overlay Modal */}
      <Modal
        isOpen={showUndian}
        onClose={() => setShowUndian(false)}
        disableClose={spinning}
        labelledBy="modal-arisan-title"
        className="p-8 items-center text-center"
      >
        <p id="modal-arisan-title" className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-wider">
          {spinning ? t('arisan.drawing') : t('arisan.selected')}
        </p>

        <div className="w-20 h-20 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center">
          {spinning ? (
            <Dices aria-hidden="true" className="w-11 h-11 text-[var(--brand-ink)] animate-spin stroke-[2]" />
          ) : (
            <Trophy aria-hidden="true" className="w-11 h-11 text-[var(--accent-ink)] stroke-[2]" />
          )}
        </div>

        <p className="text-[var(--text-primary)] text-2xl font-extrabold text-center min-h-[36px]">
          {displayName}
        </p>

        {!spinning && winner && (
          <div className="text-center bg-[var(--brand-soft)] border border-[var(--border-subtle)] p-3 rounded-xl w-full">
            <p className="text-[var(--brand-ink)] font-bold text-sm">{t('arisan.congrats', { name: winner })}</p>
            <p className="font-num text-xs text-[var(--text-secondary)] mt-0.5">
              {t('arisan.wonPool')} <strong>{rp(arisan.pot)}</strong>.
            </p>
          </div>
        )}

        {!spinning && (
          <Button full size="md" variant="primary" onClick={() => setShowUndian(false)}>
            {t('arisan.closeSave')}
          </Button>
        )}
      </Modal>
    </div>
  )
}

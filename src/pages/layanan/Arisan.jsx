import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Users,
  Dices,
  Trophy,
  Check,
  RotateCcw,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import PinVerifyModal from '../../components/PinVerifyModal'
import { rp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function Arisan() {
  const navigate = useNavigate()
  const { currentUser, dompetSaldo, arisan, simpanPemenangArisan, bayarArisan, mulaiPeriodeArisanBaru } = useBankStore()
  const { isEn, t, trText } = useI18n()

  const [showUndian, setShowUndian] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [displayName, setDisplayName] = useState('?')
  const [winner, setWinner] = useState(null)
  const [wonAmount, setWonAmount] = useState(0)
  const [notifBayar, setNotifBayar] = useState('')
  const [notifError, setNotifError] = useState('')
  const [pendingSetorNama, setPendingSetorNama] = useState(null)

  const isPengurus = ['Ketua', 'Bendahara', 'Sekretaris'].includes(currentUser?.peran)
  const pesertaLunas = arisan.peserta.filter(p => p.lunas)
  const totalTargetPot = arisan.peserta.length * arisan.nominalSetoran
  const kandidatEligible = arisan.peserta.filter(p => !p.sudahMenang && p.lunas)
  const kandidatBelumMenang = arisan.peserta.filter(p => !p.sudahMenang)
  const bisaDiundi = isPengurus && !arisan.sudahDiundiPeriodeIni && arisan.pot > 0 && kandidatBelumMenang.length > 0

  const handleUndian = () => {
    setNotifError('')
    if (!isPengurus) {
      setNotifError(isEn ? 'Only RT 05 officers can run the arisan draw.' : 'Hanya pengurus RT 05 yang berwenang mengocok undian arisan.')
      return
    }
    if (arisan.sudahDiundiPeriodeIni) {
      setNotifError(isEn ? 'This period has already been drawn.' : 'Undian untuk periode ini sudah selesai dilakukan.')
      return
    }
    if (arisan.pot <= 0) {
      setNotifError(isEn ? 'No pool funds collected yet for this period.' : 'Belum ada setoran yang masuk untuk periode ini.')
      return
    }

    const poolKandidat = kandidatEligible.length > 0 ? kandidatEligible : kandidatBelumMenang
    if (poolKandidat.length === 0) {
      setNotifError(isEn ? 'All participants have won in this cycle. Start a new period.' : 'Semua peserta sudah menang di siklus ini. Mulai periode baru.')
      return
    }

    const potSaatUndi = arisan.pot
    const names = poolKandidat.map(p => p.nama)

    setShowUndian(true)
    setSpinning(true)
    setWinner(null)
    setWonAmount(potSaatUndi)

    let counter = 0
    const interval = setInterval(() => {
      setDisplayName(names[counter % names.length])
      counter++
    }, 80)

    setTimeout(() => {
      clearInterval(interval)
      const pemenang = names[Math.floor(Math.random() * names.length)]
      const res = simpanPemenangArisan(pemenang, potSaatUndi)
      if (res && res.success === false) {
        setShowUndian(false)
        setSpinning(false)
        setNotifError(res.message)
        return
      }
      setWinner(pemenang)
      setDisplayName(pemenang)
      setSpinning(false)
    }, 1500)
  }

  const handleSetor = (nama) => {
    setNotifError('')
    if (nama === currentUser?.nama && dompetSaldo < arisan.nominalSetoran) {
      setNotifError(isEn ? 'Insufficient wallet balance for arisan deposit.' : 'Saldo dompet tidak cukup untuk setor arisan.')
      setTimeout(() => setNotifError(''), 2500)
      return
    }
    setPendingSetorNama(nama)
  }

  const handleEksekusiSetor = () => {
    const nama = pendingSetorNama
    setPendingSetorNama(null)
    if (!nama) return

    const res = bayarArisan(nama)
    if (res && res.success === false) {
      setNotifError(res.message)
      setTimeout(() => setNotifError(''), 2500)
      return
    }
    const saldoSetelah = useBankStore.getState().dompetSaldo
    const isMe = nama === currentUser?.nama
    navigate('/kas/bukti', {
      state: {
        headerTitle: isEn ? 'Arisan Deposit Receipt' : 'Bukti Setoran Arisan',
        successTitle: isEn ? 'Arisan Deposit Paid!' : 'Setoran Arisan Berhasil!',
        judul: `Setoran ${arisan.judul} (${arisan.periode}) - ${nama}`,
        nominal: arisan.nominalSetoran,
        metode: isMe
          ? (isEn ? 'Tarunesha Wallet Balance' : 'Saldo Dompet Tarunesha')
          : (isEn ? 'Arisan Deposit Record' : 'Setoran Arisan Digital'),
        saldoAkhir: saldoSetelah,
        refPrefix: 'ARS',
        returnTo: '/layanan/arisan',
        returnLabel: isEn ? 'Back to Arisan' : 'Kembali ke Arisan',
      },
    })
  }

  const handlePeriodeBaru = () => {
    setNotifError('')
    const res = mulaiPeriodeArisanBaru()
    if (res && res.success === false) {
      setNotifError(res.message)
      return
    }
    setNotifBayar(isEn ? 'New arisan period started!' : 'Periode arisan berikutnya berhasil dimulai!')
    setTimeout(() => setNotifBayar(''), 2000)
  }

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
        <div className="flex-1 min-w-0">
          <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight truncate">{t('arisan.title')}</h1>
          <p className="text-[11px] text-[var(--text-muted)] truncate">{trText(arisan.periode)}</p>
        </div>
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

        {notifError && (
          <div
            role="alert"
            className="bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger-ink)] text-xs font-bold p-3 rounded-xl text-center"
          >
            {notifError}
          </div>
        )}

        {/* Arisan Metal Emerald Card */}
        <div
          className="relative overflow-hidden p-5 text-white rounded-[22px] border border-white/15 shadow-[0_12px_30px_rgba(11,38,28,0.22)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
          style={{
            background: 'linear-gradient(135deg, #0A241B 0%, #124231 55%, #0E3426 100%)',
          }}
        >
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
              <p className="font-num text-[11px] text-[var(--hero-muted)]">
                {isEn ? `Target: ${rp(totalTargetPot)}` : `Target penuh: ${rp(totalTargetPot)}`}
              </p>
            </div>
          </div>

          {arisan.sudahDiundiPeriodeIni && arisan.pemenangPeriodeIni && (
            <div className="mt-3 bg-white/15 border border-white/20 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <Trophy aria-hidden="true" className="w-4 h-4 text-[#F4BC52] flex-shrink-0 stroke-[2]" />
                <span>
                  {isEn ? 'Period winner:' : 'Pemenang periode ini:'}{' '}
                  <strong>{arisan.pemenangPeriodeIni}</strong>
                </span>
              </div>
              <span className="text-[11px] font-bold bg-[#F4BC52] text-[#1A160B] px-2 py-0.5 rounded-md whitespace-nowrap">
                {isEn ? 'Pool Reset' : 'Pot Direset'}
              </span>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-between gap-2 flex-wrap">
            <span className="font-num text-xs text-white flex items-center gap-1.5">
              <Users aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
              {t('arisan.paidCount', { paid: pesertaLunas.length, total: arisan.peserta.length })}
            </span>

            {isPengurus ? (
              arisan.sudahDiundiPeriodeIni ? (
                <Button
                  variant="accent"
                  size="sm"
                  onClick={handlePeriodeBaru}
                >
                  <RotateCcw aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  <span>{isEn ? 'Start Next Period' : 'Periode Berikutnya'}</span>
                </Button>
              ) : (
                <Button
                  variant="accent"
                  size="sm"
                  disabled={!bisaDiundi}
                  onClick={handleUndian}
                >
                  <Dices aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                  <span>{t('arisan.drawBtn')}</span>
                </Button>
              )
            ) : (
              <span className="text-[11px] font-semibold text-[var(--hero-muted)] bg-white/10 border border-white/15 px-3 py-1.5 rounded-full">
                {isEn ? 'Draw managed by RT Officers' : 'Undian dikelola Pengurus RT'}
              </span>
            )}
          </div>
        </div>

        {/* Info Kandidat Undian */}
        <div className="bg-[var(--brand-soft)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--brand-ink)] flex items-center justify-between gap-2">
          <span>
            {isEn
              ? `Eligible candidates (not yet won): ${kandidatBelumMenang.length} of ${arisan.peserta.length}`
              : `Kandidat belum pernah menang: ${kandidatBelumMenang.length} dari ${arisan.peserta.length} peserta`}
          </span>
        </div>

        {/* Daftar Peserta */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              {t('arisan.participants', { count: arisan.peserta.length })}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {arisan.peserta.map((p) => (
              <Card key={p.id || p.nama} className="flex items-center gap-3 px-3.5 py-3">
                <div className="w-9 h-9 rounded-full bg-[var(--brand-soft)] flex items-center justify-center text-xs font-extrabold text-[var(--brand-ink)] flex-shrink-0">
                  {p.nama.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-xs font-bold text-[var(--text-primary)] truncate">{p.nama}</p>
                    {p.sudahMenang && (
                      <span className="text-[10px] font-bold bg-[var(--accent-soft)] text-[var(--accent-ink)] px-2 py-0.5 rounded-full inline-flex items-center gap-0.5">
                        <Trophy aria-hidden="true" className="w-2.5 h-2.5 stroke-[2.2]" />
                        {isEn ? 'Won' : 'Sudah Menang'}
                      </span>
                    )}
                  </div>
                  <p className="font-num text-[11px] text-[var(--text-muted)]">
                    {t('arisan.depositLabel', { amount: rp(arisan.nominalSetoran) })}
                  </p>
                </div>
                {p.lunas ? (
                  <span className="text-[11px] font-bold text-[var(--brand-ink)] bg-[var(--brand-soft)] px-3 py-1 rounded-full inline-flex items-center gap-1 flex-shrink-0">
                    <Check aria-hidden="true" className="w-3 h-3 stroke-[2.5]" /> {t('common.paid')}
                  </span>
                ) : p.nama === currentUser?.nama || isPengurus ? (
                  <button
                    type="button"
                    disabled={arisan.sudahDiundiPeriodeIni}
                    onClick={() => handleSetor(p.nama)}
                    className="h-8 px-3 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-[var(--accent-on)] text-[11px] font-bold active:scale-95 transition-all flex-shrink-0"
                  >
                    {p.nama === currentUser?.nama
                      ? t('arisan.depositNow')
                      : (isEn ? 'Mark Paid' : 'Tandai Lunas')}
                  </button>
                ) : (
                  <span className="text-[10px] font-semibold text-[var(--text-muted)] bg-[var(--bg-subtle)] px-2.5 py-1 rounded-full flex-shrink-0">
                    {isEn ? 'Unpaid' : 'Belum Setor'}
                  </span>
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
                  <tr key={`${pw.nama}-${pw.bulan}-${i}`} className="hover:bg-[var(--bg-surface-hover)]">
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
              {t('arisan.wonPool')} <strong>{rp(wonAmount)}</strong>.
            </p>
          </div>
        )}

        {!spinning && (
          <Button full size="md" variant="primary" onClick={() => setShowUndian(false)}>
            {t('arisan.closeSave')}
          </Button>
        )}
      </Modal>

      <PinVerifyModal
        isOpen={!!pendingSetorNama}
        onClose={() => setPendingSetorNama(null)}
        onVerified={handleEksekusiSetor}
        subtitle={pendingSetorNama ? `Setoran Arisan · ${pendingSetorNama}` : ''}
        amount={arisan.nominalSetoran}
      />
    </div>
  )
}

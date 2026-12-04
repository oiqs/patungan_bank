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
import { rp } from '../../lib/format'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function Arisan() {
  const navigate = useNavigate()
  const { arisan, kocokUndianArisan, bayarArisan } = useBankStore()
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
      const pemenang = kocokUndianArisan()
      setWinner(pemenang)
      setDisplayName(pemenang)
      setSpinning(false)
    }, 2500)
  }

  const handleSetor = (nama) => {
    bayarArisan(nama)
    setNotifBayar(t('arisan.depositSuccess', { name: nama }))
    setTimeout(() => setNotifBayar(''), 2000)
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[#F4F7F5] flex flex-col pt-12 pb-24">
      {/* Header */}
      <div className="bg-white px-5 py-4 border-b border-[#E2EBE7] flex items-center gap-3 sticky top-0 z-10 shadow-xs">
        <button
          onClick={() => navigate(-1)}
          className="text-[#1A6B4A] active:scale-95 transition-transform"
          title={t('common.back')}
        >
          <ArrowLeft className="w-5 h-5 stroke-[2]" />
        </button>
        <h1 className="text-[#111F1A] font-bold text-base flex-1">{t('arisan.title')}</h1>
      </div>

      <div className="flex-1 px-4 py-4 flex flex-col gap-4">
        {notifBayar && (
          <div className="bg-[#E6F4EE] border border-[#1A6B4A]/30 text-[#1A6B4A] text-xs font-bold p-3 rounded-2xl text-center">
            {notifBayar}
          </div>
        )}

        {/* Arisan Card */}
        <Card className="p-5 bg-gradient-to-br from-[#1A6B4A] via-[#237c56] to-[#2D8B63] text-white shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/80 text-xs mb-1 font-semibold uppercase tracking-wider">{t('arisan.currentPeriod')}</p>
              <h2 className="text-white font-extrabold text-lg">{trText(arisan.judul)}</h2>
              <p className="text-white/80 text-xs mt-0.5">{trText(arisan.periode)} · {t('arisan.depositPerPerson', { amount: rp(arisan.nominalSetoran) })}</p>
            </div>
            <div className="text-right">
              <p className="text-white/80 text-xs mb-1 font-semibold uppercase tracking-wider">{t('arisan.totalPool')}</p>
              <p className="text-white font-extrabold text-2xl">{rp(arisan.pot)}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-between">
            <span className="text-xs text-white/90 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 stroke-[2]" />
              {t('arisan.paidCount', { paid: arisan.peserta.filter(p => p.lunas).length, total: arisan.peserta.length })}
            </span>
            <Button
              variant="accent"
              size="sm"
              className="flex items-center gap-1.5"
              onClick={handleUndian}
            >
              <Dices className="w-4 h-4 stroke-[2]" />
              {t('arisan.drawBtn')}
            </Button>
          </div>
        </Card>

        {/* Daftar Peserta */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-[11px] font-bold text-[#4A6358] uppercase tracking-widest">
              {t('arisan.participants', { count: arisan.peserta.length })}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {arisan.peserta.map((p, i) => (
              <Card key={i} className="flex items-center gap-3 px-4 py-3">
                <div className="w-9 h-9 rounded-full bg-[#E6F4EE] flex items-center justify-center text-sm font-bold text-[#1A6B4A]">
                  {p.nama.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#111F1A] truncate">{p.nama}</p>
                  <p className="text-[10px] text-[#8FA89E]">{t('arisan.depositLabel', { amount: rp(arisan.nominalSetoran) })}</p>
                </div>
                {p.lunas ? (
                  <span className="text-xs font-bold text-[#1A6B4A] bg-[#E6F4EE] px-3 py-1 rounded-full flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" /> {t('common.paid')}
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
          <p className="text-[11px] font-bold text-[#4A6358] uppercase tracking-widest mb-2 px-1">
            {t('arisan.winnerHistory')}
          </p>
          <Card className="overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F4F7F5] border-b border-[#E2EBE7]">
                  <th className="px-4 py-2.5 text-left text-[#4A6358] font-bold">{t('arisan.winnerName')}</th>
                  <th className="px-4 py-2.5 text-left text-[#4A6358] font-bold">{t('arisan.period')}</th>
                  <th className="px-4 py-2.5 text-right text-[#4A6358] font-bold">{t('arisan.potReceived')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EBE7]">
                {arisan.riwayatPemenang.map((pw, i) => (
                  <tr key={i} className="hover:bg-[#F9FAF9]">
                    <td className="px-4 py-3 text-[#111F1A] font-bold">{pw.nama}</td>
                    <td className="px-4 py-3 text-[#4A6358]">{trText(pw.bulan)}</td>
                    <td className="px-4 py-3 text-right text-[#1A6B4A] font-extrabold">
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
      {showUndian && (
        <div
          className="fixed inset-0 bg-black/75 flex flex-col items-center justify-center z-50 px-6 backdrop-blur-sm"
          onClick={() => { if (!spinning) setShowUndian(false) }}
        >
          <div
            className="bg-white rounded-3xl p-8 flex flex-col items-center gap-4 w-full max-w-sm shadow-2xl animate-scale-up"
            onClick={e => e.stopPropagation()}
          >
            <p className="text-[#4A6358] text-xs font-bold uppercase tracking-wider">
              {spinning ? t('arisan.drawing') : t('arisan.selected')}
            </p>

            <div className="w-20 h-20 rounded-2xl bg-[#FEF3DC] flex items-center justify-center">
              {spinning ? (
                <Dices className="w-12 h-12 text-[#1A6B4A] animate-spin stroke-[2]" />
              ) : (
                <Trophy className="w-12 h-12 text-[#F5A623] animate-bounce stroke-[2]" />
              )}
            </div>

            <p className="text-[#111F1A] text-2xl font-extrabold text-center min-h-[36px]">
              {displayName}
            </p>

            {!spinning && winner && (
              <div className="text-center bg-[#E6F4EE] p-3 rounded-2xl w-full">
                <p className="text-[#1A6B4A] font-bold text-sm">{t('arisan.congrats', { name: winner })}</p>
                <p className="text-xs text-[#4A6358] mt-0.5">{t('arisan.wonPool')} <strong>{rp(arisan.pot)}</strong>.</p>
              </div>
            )}

            {!spinning && (
              <Button full size="md" variant="primary" onClick={() => setShowUndian(false)}>
                {t('arisan.closeSave')}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

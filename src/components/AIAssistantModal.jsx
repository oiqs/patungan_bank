import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CreditCard,
  Landmark,
  Calculator,
  Users,
  Zap,
  Mic,
  Send,
  X,
} from 'lucide-react'
import { rp } from '../lib/format'
import { ekstrakNominalDariTeks, ekstrakTenorDariTeks, hitungSimulasiPinjaman } from '../lib/loan'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'
import NailongAvatar from './NailongAvatar'
import PinVerifyModal from './PinVerifyModal'

export default function AIAssistantModal({ isOpen, onClose }) {
  const navigate = useNavigate()
  const {
    currentUser,
    tagihanIuran,
    kasSaldo,
    kasBulanIniMasuk,
    kasBulanIniKeluar,
    dompetSaldo,
    arisan,
    bayarIuranWajib,
  } = useBankStore()
  const { lang, isEn, t, trText } = useI18n()

  const [inputPesan, setInputPesan] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [pendingPayAction, setPendingPayAction] = useState(null)
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'ai',
      text: '',
      time: '',
    },
  ])

  const chatEndRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen, isTyping])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const quickPrompts = [
    { label: t('ai.prompt1Label'), icon: CreditCard, query: t('ai.prompt1Query') },
    { label: t('ai.prompt2Label'), icon: Landmark, query: t('ai.prompt2Query') },
    { label: t('ai.prompt3Label'), icon: Calculator, query: t('ai.prompt3Query') },
    { label: t('ai.prompt4Label'), icon: Users, query: t('ai.prompt4Query') },
  ]

  const handleSend = (text) => {
    const query = text || inputPesan
    if (!query.trim()) return

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString(isEn ? 'en-US' : 'id-ID', { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages(prev => [...prev, userMsg])
    setInputPesan('')
    setIsTyping(true)

    setTimeout(() => {
      let aiReply = {}
      const lower = query.toLowerCase()
      const justNow = isEn ? 'Just now' : 'Baru saja'

      if (lower.includes('iuran') || lower.includes('tagihan') || lower.includes('bayar') || lower.includes('dues') || lower.includes('bill') || lower.includes('pay')) {
        const belum = tagihanIuran.find(item => item.status === 'belum')
        if (belum) {
          aiReply = {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            text: isEn
              ? `I checked your ledger. You have 1 unpaid bill: **${trText(belum.judul)}** of **${rp(belum.nominal)}** (Due: ${belum.jatuhTempo}). Your wallet balance is **${rp(dompetSaldo)}**.`
              : `Saya mengecek data pembukuan Anda. Anda memiliki 1 tagihan belum lunas: **${belum.judul}** sebesar **${rp(belum.nominal)}** (Jatuh tempo: ${belum.jatuhTempo}). Saldo dompet Anda saat ini **${rp(dompetSaldo)}**.`,
            action: {
              type: 'bayar_iuran',
              tagihanId: belum.id,
              judul: belum.judul,
              nominal: belum.nominal,
              label: isEn ? 'Pay Now via Wallet' : 'Bayar Sekarang via Dompet',
            },
            time: justNow,
          }
        } else {
          aiReply = {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            text: isEn
              ? 'All of your mandatory dues are currently **Paid** (100% on track).'
              : 'Seluruh tagihan iuran wajib Anda hingga saat ini sudah **Lunas** (100% disiplin).',
            time: justNow,
          }
        }
      } else if (lower.includes('kas') || lower.includes('saldo rt') || lower.includes('uang kas') || lower.includes('cash') || lower.includes('treasury') || lower.includes('balance')) {
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `Tarunesha RT 05 treasury summary (demo ledger):\n• **Total Cash Balance:** ${rp(kasSaldo)}\n• **Monthly Income:** +${rp(kasBulanIniMasuk)}\n• **Receipted Expenses:** -${rp(kasBulanIniKeluar)}`
            : `Berikut ringkasan kas Tarunesha RT 05 (data demo):\n• **Total Saldo Kas:** ${rp(kasSaldo)}\n• **Pemasukan Bulan Ini:** +${rp(kasBulanIniMasuk)}\n• **Pengeluaran Nota:** -${rp(kasBulanIniKeluar)}`,
          action: {
            type: 'link',
            url: '/kas/laporan',
            label: isEn ? 'Open Cashbook & PDF Report' : 'Buka Buku Kas & Laporan PDF',
          },
          time: justNow,
        }
      } else if (lower.includes('pinjam') || lower.includes('modal') || lower.includes('tani') || lower.includes('cicilan') || lower.includes('loan') || lower.includes('installment') || lower.includes('financing')) {
        const nominalSim = ekstrakNominalDariTeks(query, 1000000)
        const tenorSim = ekstrakTenorDariTeks(query, 6)
        const sim = hitungSimulasiPinjaman(nominalSim, tenorSim)
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `Your reputation score is **${currentUser.skor}/100** with a financing limit up to **${rp(currentUser.plafonTersedia)}**.\n\nSimulation for **${rp(sim.pokok)}** (${sim.tenor}-month tenor):\n• Mutual fee (${sim.bungaPersenPerBulan}%/mo), total **${rp(sim.totalBayar)}**\n• Estimated installment: **${rp(sim.cicilanPerBulan)} / month**.`
            : `Skor reputasi Anda adalah **${currentUser.skor}/100** dengan plafon pembiayaan hingga **${rp(currentUser.plafonTersedia)}**.\n\nSimulasi pinjaman modal **${rp(sim.pokok)}** (tenor ${sim.tenor} bulan):\n• Jasa gotong royong (${sim.bungaPersenPerBulan}%/bln), total **${rp(sim.totalBayar)}**\n• Estimasi cicilan: **${rp(sim.cicilanPerBulan)} / bulan**.`,
          action: {
            type: 'link',
            url: '/layanan/ajukan-pinjaman',
            label: isEn ? 'Apply for Capital Loan Now' : 'Ajukan Pinjaman Modal Sekarang',
          },
          time: justNow,
        }
      } else if (lower.includes('arisan') || lower.includes('kocok') || lower.includes('undian') || lower.includes('draw') || lower.includes('pool')) {
        const lunasCount = arisan.peserta.filter(p => p.lunas).length
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `**${trText(arisan.judul)} (${trText(arisan.periode)})**:\n• Current pool: **${rp(arisan.pot)}**\n• Payment status: ${lunasCount} of ${arisan.peserta.length} participants have paid.`
            : `**${arisan.judul} (${arisan.periode})**:\n• Total pot saat ini: **${rp(arisan.pot)}**\n• Status setoran: ${lunasCount} dari ${arisan.peserta.length} peserta sudah menyetor.`,
          action: {
            type: 'link',
            url: '/layanan/arisan',
            label: isEn ? 'View Arisan Draw Screen' : 'Lihat Layar Undian Arisan',
          },
          time: justNow,
        }
      } else {
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `I understood your question about "${query}". You can check **Treasury** for dues & reports, **Services** for arisan & loans, or **Wallet** for your Tarunesha Pay balance.`
            : `Saya memahami pertanyaan Anda tentang "${query}". Anda dapat mengecek menu **Kas** untuk iuran & laporan, menu **Layanan** untuk arisan & pinjaman modal, atau **Dompet** untuk saldo Tarunesha Pay.`,
          time: justNow,
        }
      }

      setIsTyping(false)
      setMessages(prev => [...prev, aiReply])
    }, 600)
  }

  const handleAction = (action) => {
    if (action.type === 'bayar_iuran') {
      setPendingPayAction(action)
    } else if (action.type === 'link') {
      onClose()
      navigate(action.url)
    }
  }

  const handleConfirmAiPayment = () => {
    const action = pendingPayAction
    setPendingPayAction(null)
    if (!action) return

    const justNow = isEn ? 'Just now' : 'Baru saja'
    const ok = bayarIuranWajib(action.tagihanId, 'dompet')
    if (ok) {
      const saldoSetelah = useBankStore.getState().dompetSaldo
      setMessages(prev => [
        ...prev,
        {
          id: `ai-notif-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? 'Dues payment processed! Your wallet balance was deducted and the bill is now Paid.'
            : 'Pembayaran iuran berhasil diproses! Saldo dompet otomatis dipotong dan status tagihan sekarang Lunas.',
          time: justNow,
        },
      ])
      onClose()
      navigate('/kas/bukti', {
        state: {
          judul: action.judul || (isEn ? 'Mandatory Dues Payment' : 'Pembayaran Iuran Wajib'),
          nominal: action.nominal,
          metode: isEn ? 'Tarunesha Wallet (via patuAI)' : 'Saldo Dompet (via patuAI)',
          saldoAkhir: saldoSetelah,
          refPrefix: 'IUR',
          returnTo: '/beranda',
          returnLabel: isEn ? 'Back to Home' : 'Kembali ke Beranda',
        },
      })
    } else {
      setMessages(prev => [
        ...prev,
        {
          id: `ai-notif-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? 'Your wallet balance is insufficient to pay this bill. Please top up in the Wallet menu first.'
            : 'Saldo dompet Anda tidak cukup untuk membayar tagihan. Silakan top-up terlebih dahulu di menu Dompet.',
          time: justNow,
        },
      ])
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center sm:items-center p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--bg-canvas)] w-full max-w-md h-[88vh] sm:h-[650px] rounded-t-[28px] sm:rounded-2xl border border-[var(--border-subtle)] flex flex-col overflow-hidden shadow-2xl animate-slide-up"
      >
        {/* Header Asisten AI */}
        <div className="bg-[var(--hero-start)] px-5 py-4 text-white flex items-center justify-between border-b border-white/15">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center p-1">
              <NailongAvatar className="w-7 h-7" animated />
            </div>
            <div>
              <h3 id="ai-modal-title" className="font-extrabold text-sm text-white">
                {t('ai.headerTitle')}
              </h3>
              <p className="text-[11px] text-[var(--hero-muted)]">{t('ai.headerSubModal')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white active:scale-95 transition-colors"
          >
            <X aria-hidden="true" className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* Quick Prompts Chips */}
        <div className="bg-[var(--bg-surface)] px-4 py-2.5 border-b border-[var(--border-subtle)] flex gap-2 overflow-x-auto no-scrollbar">
          {quickPrompts.map((p, i) => {
            const Icon = p.icon
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(p.query)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--brand-soft)] hover:bg-[var(--brand-soft-hover)] text-[var(--brand-ink)] text-xs font-bold whitespace-nowrap active:scale-95 transition-colors border border-[var(--border-subtle)] flex items-center gap-1.5 flex-shrink-0"
              >
                <Icon aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                {p.label}
              </button>
            )
          })}
        </div>

        {/* Chat History List (AI tanpa bubble kotak) */}
        <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-5">
          {messages.map((m) => {
            const msgText = m.id === 'm1' ? t('ai.greeting', { name: currentUser.nama }) : m.text
            const msgTime = m.id === 'm1' ? (lang === 'en' ? 'Just now' : 'Baru saja') : m.time

            if (m.sender === 'user') {
              return (
                <div key={m.id} className="flex flex-col items-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-xs leading-relaxed bg-[var(--brand)] text-white">
                    {msgText}
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] mt-1 px-1">{msgTime}</span>
                </div>
              )
            }

            return (
              <div key={m.id} className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-full bg-[var(--brand-soft)] border border-[var(--border-subtle)] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <NailongAvatar className="w-5 h-5" animated />
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-[var(--brand-ink)]">patuAI</span>
                    <span className="text-[11px] text-[var(--text-muted)]">{msgTime}</span>
                  </div>
                  <div className="space-y-1 text-xs leading-relaxed text-[var(--text-primary)]">
                    {msgText.split('\n').map((line, li) => (
                      <p
                        key={li}
                        dangerouslySetInnerHTML={{
                          __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                        }}
                      />
                    ))}
                  </div>
                  {m.action && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => handleAction(m.action)}
                        className="min-h-[40px] py-2 px-3.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white font-bold rounded-xl text-xs active:scale-[0.98] transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <Zap aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" /> {m.action.label}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          {isTyping && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2.5 py-1 text-xs text-[var(--text-secondary)]"
            >
              <div className="w-7 h-7 rounded-full bg-[var(--brand-soft)] border border-[var(--border-subtle)] flex items-center justify-center flex-shrink-0">
                <NailongAvatar className="w-5 h-5" animated />
              </div>
              <span className="font-bold text-[var(--brand-ink)]">patuAI</span>
              <span className="flex gap-1 items-center" aria-hidden="true">
                <span className="w-1.5 h-1.5 bg-[var(--brand-ink)] rounded-full motion-safe:animate-bounce" />
                <span className="w-1.5 h-1.5 bg-[var(--brand-ink)] rounded-full motion-safe:animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-[var(--brand-ink)] rounded-full motion-safe:animate-bounce [animation-delay:0.4s]" />
              </span>
              <span className="sr-only">{isEn ? 'typing...' : 'menulis...'}</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)]">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex items-center gap-2"
          >
            <div className="flex-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-1.5 flex items-center gap-2 focus-within:border-[var(--brand)]">
              <label htmlFor="ai-modal-input" className="sr-only">
                {t('ai.inputPlaceholder')}
              </label>
              <input
                id="ai-modal-input"
                type="text"
                placeholder={t('ai.inputPlaceholder')}
                value={inputPesan}
                onChange={e => setInputPesan(e.target.value)}
                className="w-full min-h-[36px] bg-transparent text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)]"
              />
              <button
                type="button"
                onClick={() => handleSend(t('ai.prompt2Query'))}
                aria-label={t('ai.voiceTitle')}
                title={t('ai.voiceTitle')}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--brand-ink)] active:scale-95 transition-colors"
              >
                <Mic aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </button>
            </div>
            <button
              type="submit"
              disabled={!inputPesan.trim()}
              aria-label="Kirim pesan"
              className="w-11 h-11 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-45 text-white flex items-center justify-center active:scale-95 transition-colors flex-shrink-0"
            >
              <Send aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </form>
          <p className="text-[11px] text-center text-[var(--text-muted)] mt-1.5">
            {t('ai.poweredBy')}
          </p>
        </div>
      </div>

      <PinVerifyModal
        isOpen={!!pendingPayAction}
        onClose={() => setPendingPayAction(null)}
        onVerified={handleConfirmAiPayment}
        subtitle={isEn ? 'Mandatory Dues Payment' : 'Pembayaran Iuran Wajib'}
        amount={pendingPayAction?.nominal}
      />
    </div>
  )
}

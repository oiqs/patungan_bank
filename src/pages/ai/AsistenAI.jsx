import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CreditCard,
  Landmark,
  Calculator,
  Users,
  Zap,
  Mic,
  Send,
} from 'lucide-react'
import { rp } from '../../lib/format'
import Button from '../../components/Button'
import NailongAvatar from '../../components/NailongAvatar'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

export default function AsistenAI() {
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
  const { isEn, t, trText } = useI18n()

  const [inputPesan, setInputPesan] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'ai',
      text: '',
      time: '12:00',
    },
  ])

  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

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
              ? `Ledger found an unpaid bill: **${trText(belum.judul)}** of **${rp(belum.nominal)}** (Due: ${belum.jatuhTempo}).\n\nYour wallet balance: **${rp(dompetSaldo)}**.`
              : `Data pembukuan menemukan tagihan: **${belum.judul}** sebesar **${rp(belum.nominal)}** (Jatuh tempo: ${belum.jatuhTempo}).\n\nSaldo dompet Anda: **${rp(dompetSaldo)}**.`,
            action: {
              type: 'bayar_iuran',
              tagihanId: belum.id,
              nominal: belum.nominal,
              label: isEn ? 'Pay Now via Wallet Balance' : 'Bayar Sekarang via Saldo Dompet',
            },
            time: justNow,
          }
        } else {
          aiReply = {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            text: isEn
              ? 'All of your mandatory dues have been **Paid**.'
              : 'Seluruh tagihan iuran wajib Anda telah **Lunas**.',
            time: justNow,
          }
        }
      } else if (lower.includes('kas') || lower.includes('saldo rt') || lower.includes('keuangan') || lower.includes('cash') || lower.includes('treasury') || lower.includes('balance')) {
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `Tarunesha RT 05 cash summary (demo ledger):\n• **Net Cash Balance:** ${rp(kasSaldo)}\n• **Monthly Income:** +${rp(kasBulanIniMasuk)}\n• **Receipted Expenses:** -${rp(kasBulanIniKeluar)}`
            : `Ringkasan kas Tarunesha RT 05 (data demo):\n• **Saldo Kas Bersih:** ${rp(kasSaldo)}\n• **Kas Masuk Bulan Ini:** +${rp(kasBulanIniMasuk)}\n• **Kas Keluar Nota:** -${rp(kasBulanIniKeluar)}`,
          action: {
            type: 'link',
            url: '/kas/laporan',
            label: isEn ? 'View Chart Report & Download PDF' : 'Lihat Laporan Grafik & Unduh PDF',
          },
          time: justNow,
        }
      } else if (lower.includes('pinjam') || lower.includes('modal') || lower.includes('tani') || lower.includes('cicilan') || lower.includes('loan') || lower.includes('installment') || lower.includes('financing')) {
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `Your reputation score is **${currentUser.skor}/100** (Limit: ${rp(currentUser.plafonTersedia)}).\n\nLoan simulation for Rp 1,500,000 over 6 months:\n• Mutual cash service fee: 1.5%/month\n• Estimated installment: **Rp 272,500 / month**.`
            : `Skor reputasi Anda adalah **${currentUser.skor}/100** (Plafon: ${rp(currentUser.plafonTersedia)}).\n\nSimulasi Pinjaman Modal Rp 1.500.000 tenor 6 bulan:\n• Bunga jasa gotong royong: 1.5%/bulan\n• Estimasi cicilan: **Rp 272.500 / bulan**.`,
          action: {
            type: 'link',
            url: '/layanan/ajukan-pinjaman',
            label: isEn ? 'Open Financing Form' : 'Buka Form Pengajuan Pembiayaan',
          },
          time: justNow,
        }
      } else if (lower.includes('arisan') || lower.includes('pot') || lower.includes('kocok') || lower.includes('draw') || lower.includes('pool')) {
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `**${trText(arisan.judul)}** Info:\n• Period: ${trText(arisan.periode)}\n• Total Pool: **${rp(arisan.pot)}**\n• Previous winner: ${arisan.riwayatPemenang[0]?.nama || 'Dewi Lestari'}`
            : `Informasi **${arisan.judul}**:\n• Periode: ${arisan.periode}\n• Total Pot Terkumpul: **${rp(arisan.pot)}**\n• Pemenang sebelumnya: ${arisan.riwayatPemenang[0]?.nama || 'Dewi Lestari'}`,
          action: {
            type: 'link',
            url: '/layanan/arisan',
            label: isEn ? 'Open Arisan Draw Screen' : 'Buka Layar Kocokan Arisan',
          },
          time: justNow,
        }
      } else {
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `I understand your question about "${query}". You can open **Treasury** for bills and reports, **Services** for arisan & financing, or **Wallet** for your balance.`
            : `Saya mengerti pertanyaan Anda seputar "${query}". Anda dapat membuka menu **Kas** untuk tagihan dan laporan, **Layanan** untuk arisan & pembiayaan, atau **Dompet** untuk saldo Anda.`,
          time: justNow,
        }
      }

      setIsTyping(false)
      setMessages(prev => [...prev, aiReply])
    }, 600)
  }

  const handleAction = (action) => {
    const justNow = isEn ? 'Just now' : 'Baru saja'
    if (action.type === 'bayar_iuran') {
      const ok = bayarIuranWajib(action.tagihanId, 'dompet')
      if (ok) {
        setMessages(prev => [
          ...prev,
          {
            id: `ai-notif-${Date.now()}`,
            sender: 'ai',
            text: isEn
              ? 'Bill payment successful! Your wallet balance was deducted and the dues are marked as Paid.'
              : 'Pembayaran tagihan berhasil! Saldo dompet Anda telah dipotong dan iuran tercatat lunas.',
            time: justNow,
          },
        ])
      } else {
        setMessages(prev => [
          ...prev,
          {
            id: `ai-notif-${Date.now()}`,
            sender: 'ai',
            text: isEn
              ? 'Insufficient wallet balance. Please top up your wallet first.'
              : 'Saldo dompet tidak mencukupi. Silakan lakukan Top-Up dompet terlebih dahulu.',
            time: justNow,
          },
        ])
      }
    } else if (action.type === 'link') {
      navigate(action.url)
    }
  }

  return (
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pt-12 pb-24">
      {/* Top Header */}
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
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-[var(--text-primary)] font-extrabold text-base">{t('ai.headerTitle')}</h1>
            <span className="text-[11px] font-bold bg-[var(--brand-soft)] text-[var(--brand-ink)] px-2 py-0.5 rounded-md">
              {t('ai.online')}
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">{t('ai.headerSubPage')}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center p-1">
          <NailongAvatar className="w-7 h-7" animated />
        </div>
      </div>

      {/* Prompts Bar */}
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

      {/* Chat Messages */}
      <div className="flex-1 p-4 space-y-3.5 overflow-y-auto">
        {messages.map((m) => {
          const msgText = m.id === 'm1' ? t('ai.greeting', { name: currentUser.nama }) : m.text
          return (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[var(--brand)] text-white rounded-tr-sm'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-tl-sm'
                }`}
              >
                <div className="space-y-1">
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
                  <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)]">
                    <Button
                      full
                      size="sm"
                      variant="primary"
                      onClick={() => handleAction(m.action)}
                    >
                      <Zap aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
                      <span>{m.action.label}</span>
                    </Button>
                  </div>
                )}
              </div>
              <span className="text-[11px] text-[var(--text-muted)] mt-1 px-1">{m.time}</span>
            </div>
          )
        })}

        {isTyping && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3.5 py-2.5 rounded-2xl rounded-tl-sm w-fit"
          >
            <NailongAvatar className="w-4 h-4" animated />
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

      {/* Input Form */}
      <div className="fixed bottom-0 inset-x-0 max-w-md mx-auto p-3 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] z-20">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2"
        >
          <div className="flex-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-1.5 flex items-center gap-2 focus-within:border-[var(--brand)]">
            <label htmlFor="ai-page-input" className="sr-only">
              {t('ai.inputPlaceholder')}
            </label>
            <input
              id="ai-page-input"
              type="text"
              placeholder={t('ai.inputPlaceholder')}
              value={inputPesan}
              onChange={e => setInputPesan(e.target.value)}
              className="w-full min-h-[36px] bg-transparent text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)]"
            />
            <button
              type="button"
              onClick={() => handleSend(t('ai.prompt1Query'))}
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
      </div>
    </div>
  )
}

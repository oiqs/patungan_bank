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
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'
import NailongAvatar from './NailongAvatar'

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
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'ai',
      text: '',
      time: '',
    }
  ])

  const chatEndRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen, isTyping])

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
              ? `Great news! All of your mandatory dues are currently **Paid** (100% on track). Keep up your great reputation score! ⭐`
              : `Kabar baik! Seluruh tagihan iuran wajib Anda hingga saat ini sudah **Lunas** (100% disiplin). Pertahankan skor reputasi Anda ya! ⭐`,
            time: justNow,
          }
        }
      } else if (lower.includes('kas') || lower.includes('saldo rt') || lower.includes('uang kas') || lower.includes('cash') || lower.includes('treasury') || lower.includes('balance')) {
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `Real-time Tarunesha RT 05 treasury summary:\n• **Total Cash Balance:** ${rp(kasSaldo)}\n• **Monthly Income:** +${rp(kasBulanIniMasuk)}\n• **Receipted Expenses:** -${rp(kasBulanIniKeluar)}\n\nThis report is transparent and monitored by all residents.`
            : `Berikut ringkasan kas Tarunesha RT 05 real-time:\n• **Total Saldo Kas:** ${rp(kasSaldo)}\n• **Pemasukan Bulan Ini:** +${rp(kasBulanIniMasuk)}\n• **Pengeluaran Nota:** -${rp(kasBulanIniKeluar)}\n\nLaporan ini bersifat transparan dan diawasi bersama seluruh warga.`,
          action: {
            type: 'link',
            url: '/kas/laporan',
            label: isEn ? 'Open Cashbook & PDF Report' : 'Buka Buku Kas & Laporan PDF',
          },
          time: justNow,
        }
      } else if (lower.includes('pinjam') || lower.includes('modal') || lower.includes('tani') || lower.includes('cicilan') || lower.includes('loan') || lower.includes('installment') || lower.includes('financing')) {
        aiReply = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: isEn
            ? `Your reputation score is **${currentUser.skor}/100** with a financing limit up to **${rp(currentUser.plafonTersedia)}**.\n\nExample simulation for Rp 1,000,000 capital (6-month tenor):\n• Principal + mutual fee (1.5%/mo): **Rp 181,600 / month**.\nYou can apply online by attaching a photo of your business/farm.`
            : `Skor reputasi Anda adalah **${currentUser.skor}/100** dengan plafon pembiayaan hingga **${rp(currentUser.plafonTersedia)}**.\n\nContoh simulasi modal tani Rp 1.000.000 (tenor 6 bulan):\n• Cicilan pokok + jasa gotong royong (1.5%/bln): **Rp 181.600 / bulan**.\nPengajuan bisa diajukan langsung secara online dengan melampirkan foto lahan.`,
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
            ? `**${trText(arisan.judul)} (${trText(arisan.periode)})**:\n• Current pool: **${rp(arisan.pot)}**\n• Payment status: ${lunasCount} of ${arisan.peserta.length} participants have paid.\nThe draw is ready to be run at the RT 05 meeting!`
            : `**${arisan.judul} (${arisan.periode})**:\n• Total pot saat ini: **${rp(arisan.pot)}**\n• Status setoran: ${lunasCount} dari ${arisan.peserta.length} peserta sudah menyetor.\nUndian putaran ini siap dikocok saat rapat warga RT 05!`,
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
            ? `I understood your question about "${query}". You can check the **Treasury** menu for dues & reports, **Services** for arisan & loans, or **Wallet** for your Tarunesha Pay balance.`
            : `Saya memahami pertanyaan Anda tentang "${query}". Anda dapat mengecek menu **Kas** untuk iuran & laporan, menu **Layanan** untuk arisan & pinjaman modal, atau **Dompet** untuk saldo Tarunesha Pay.`,
          time: justNow,
        }
      }

      setIsTyping(false)
      setMessages(prev => [...prev, aiReply])
    }, 800)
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
              ? 'Dues payment processed! Your wallet balance was deducted and the bill is now Paid.'
              : 'Pembayaran iuran berhasil diproses! Saldo dompet otomatis dipotong dan status tagihan sekarang Lunas.',
            time: justNow,
          }
        ])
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
          }
        ])
      }
    } else if (action.type === 'link') {
      onClose()
      navigate(action.url)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center sm:items-center p-0 sm:p-4 animate-fade-in">
      <div className="bg-[#F4F7F5] w-full max-w-md h-[88vh] sm:h-[650px] rounded-t-[32px] sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-slide-up">
        
        {/* Header Asisten AI */}
        <div className="bg-gradient-to-r from-[#0D4A33] via-[#1A6B4A] to-[#2D8B63] px-5 py-4 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center p-1 shadow-inner">
              <NailongAvatar className="w-7 h-7" animated />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-sm">{t('ai.headerTitle')}</h3>
                <span className="w-2 h-2 rounded-full bg-[#4DB87F] animate-pulse" />
              </div>
              <p className="text-[11px] text-white/80">{t('ai.headerSubModal')}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white active:scale-90 transition-transform"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        {/* Quick Prompts Chips */}
        <div className="bg-white px-4 py-2.5 border-b border-[#E2EBE7] flex gap-2 overflow-x-auto no-scrollbar">
          {quickPrompts.map((p, i) => {
            const Icon = p.icon
            return (
              <button
                key={i}
                onClick={() => handleSend(p.query)}
                className="px-3 py-1.5 rounded-full bg-[#EBF7F1] hover:bg-[#d8efe3] text-[#1A6B4A] text-xs font-bold whitespace-nowrap active:scale-95 transition-transform border border-[#1A6B4A]/15 flex items-center gap-1.5 flex-shrink-0"
              >
                <Icon className="w-3.5 h-3.5 stroke-[2]" />
                {p.label}
              </button>
            )
          })}
        </div>

        {/* Chat History List */}
        <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-3.5">
          {messages.map((m) => {
            const msgText = m.id === 'm1' ? t('ai.greeting', { name: currentUser.nama }) : m.text
            const msgTime = m.id === 'm1' ? (lang === 'en' ? 'Just now' : 'Baru saja') : m.time
            return (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-[#1A6B4A] text-white rounded-tr-none'
                      : 'bg-white text-[#111F1A] border border-[#E2EBE7] rounded-tl-none'
                  }`}
                >
                  {/* Parse basic markdown bolding & newlines */}
                  <div className="space-y-1">
                    {msgText.split('\n').map((line, li) => (
                      <p key={li} dangerouslySetInnerHTML={{
                        __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      }} />
                    ))}
                  </div>

                  {/* Optional Action Button inside Message */}
                  {m.action && (
                    <div className="mt-3 pt-2.5 border-t border-[#E2EBE7]">
                      <button
                        onClick={() => handleAction(m.action)}
                        className="w-full py-2 px-3 bg-[#1A6B4A] hover:bg-[#237c56] text-white font-bold rounded-xl text-xs active:scale-95 transition-transform flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Zap className="w-3.5 h-3.5 stroke-[2.2]" /> {m.action.label}
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-[#8FA89E] mt-1 px-1">{msgTime}</span>
              </div>
            )
          })}

          {/* AI Typing indicator */}
          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-[#8FA89E] bg-white border border-[#E2EBE7] px-3.5 py-2 rounded-2xl rounded-tl-none w-36 shadow-sm">
              <NailongAvatar className="w-4 h-4" animated />
              <span className="font-bold text-[#1A6B4A]">patuAI</span>
              <span className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-[#1A6B4A] rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-[#1A6B4A] rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-[#1A6B4A] rounded-full animate-bounce [animation-delay:0.4s]" />
              </span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-[#E2EBE7]">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex items-center gap-2"
          >
            <div className="flex-1 bg-[#F4F7F5] border border-[#E2EBE7] rounded-2xl px-3.5 py-2 flex items-center gap-2 focus-within:border-[#1A6B4A]">
              <input
                type="text"
                placeholder={t('ai.inputPlaceholder')}
                value={inputPesan}
                onChange={e => setInputPesan(e.target.value)}
                className="w-full bg-transparent text-xs text-[#111F1A] focus:outline-none placeholder-[#8FA89E]"
              />
              <button
                type="button"
                onClick={() => handleSend(t('ai.prompt2Query'))}
                title={t('ai.voiceTitle')}
                className="text-[#8FA89E] hover:text-[#1A6B4A] p-1 active:scale-90 transition-colors"
              >
                <Mic className="w-4 h-4 stroke-[2]" />
              </button>
            </div>
            <button
              type="submit"
              disabled={!inputPesan.trim()}
              className="w-10 h-10 rounded-2xl bg-[#1A6B4A] disabled:opacity-40 text-white flex items-center justify-center active:scale-90 transition-transform shadow-md"
            >
              <Send className="w-4 h-4 stroke-[2]" />
            </button>
          </form>
          <p className="text-[10px] text-center text-[#8FA89E] mt-1.5">
            {t('ai.poweredBy')}
          </p>
        </div>

      </div>
    </div>
  )
}

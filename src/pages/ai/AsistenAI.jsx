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
  Smile,
  Paperclip,
  Camera,
  KeyRound,
  Sparkles,
  ExternalLink,
  X,
  Trash2,
} from 'lucide-react'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import NailongAvatar from '../../components/NailongAvatar'
import PinVerifyModal from '../../components/PinVerifyModal'
import ChatVirtualKeyboard from '../../components/ChatVirtualKeyboard'
import {
  askPatuAI,
  checkServerGeminiStatus,
  getSavedGeminiApiKey,
  saveGeminiApiKey,
  hasGeminiApiKey,
} from '../../lib/geminiClient'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function formatAiLineHtml(rawLine) {
  const trimmed = rawLine.trim()
  const isBullet = /^[-*•]\s+/.test(trimmed)
  const content = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : rawLine
  const escaped = escapeHtml(content)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-[var(--bg-subtle)] text-[11px] font-mono">$1</code>')

  return isBullet ? `• ${escaped}` : escaped
}

export default function AsistenAI() {
  const navigate = useNavigate()
  const { currentUser, bayarIuranWajib } = useBankStore()
  const { isEn, t, trText } = useI18n()

  const [inputPesan, setInputPesan] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [pendingPayAction, setPendingPayAction] = useState(null)
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [showPrompts, setShowPrompts] = useState(true)
  const [geminiActive, setGeminiActive] = useState(() => hasGeminiApiKey())
  const [serverConnected, setServerConnected] = useState(false)
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [apiKeyDraft, setApiKeyDraft] = useState(() => getSavedGeminiApiKey())
  const [apiNotice, setApiNotice] = useState('')
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'ai',
      text: '',
      time: 'Baru saja',
    },
  ])

  const chatEndRef = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping, keyboardOpen])

  useEffect(() => {
    let active = true
    checkServerGeminiStatus().then((status) => {
      if (!active) return
      if (status.configured) {
        setServerConnected(true)
        setGeminiActive(true)
      }
    })
    return () => {
      active = false
      abortRef.current?.abort()
    }
  }, [])

  const quickPrompts = [
    { label: t('ai.prompt1Label'), icon: CreditCard, query: t('ai.prompt1Query') },
    { label: t('ai.prompt2Label'), icon: Landmark, query: t('ai.prompt2Query') },
    { label: t('ai.prompt3Label'), icon: Calculator, query: t('ai.prompt3Query') },
    { label: t('ai.prompt4Label'), icon: Users, query: t('ai.prompt4Query') },
  ]

  const handleSend = async (text) => {
    const query = (text || inputPesan).trim()
    if (!query || isTyping) return

    const nowTime = new Date().toLocaleTimeString(isEn ? 'en-US' : 'id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    })

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      time: nowTime,
    }

    const historySnapshot = [...messages]
    setMessages((prev) => [...prev, userMsg])
    setInputPesan('')
    setApiNotice('')
    setIsTyping(true)

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    const aiMsgId = `ai-${Date.now() + 1}`
    let streamStarted = false

    try {
      const storeSnapshot = useBankStore.getState()
      const useLive = serverConnected || hasGeminiApiKey()

      if (!useLive) {
        await new Promise((resolve) => setTimeout(resolve, 420))
      }

      const result = await askPatuAI({
        query,
        history: historySnapshot,
        storeState: storeSnapshot,
        isEn,
        trText,
        signal: controller.signal,
        onChunk: (partialText) => {
          if (!streamStarted) {
            streamStarted = true
            setIsTyping(false)
            setMessages((prev) => [
              ...prev,
              {
                id: aiMsgId,
                sender: 'ai',
                text: partialText,
                time: isEn ? 'Just now' : 'Baru saja',
                source: 'gemini',
              },
            ])
          } else {
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMsgId ? { ...m, text: partialText } : m)),
            )
          }
        },
      })

      setIsTyping(false)

      if (result.source === 'fallback' && result.error) {
        setApiNotice(
          isEn
            ? `Gemini unavailable (${result.error}). Replied using local assistant.`
            : `Gemini sedang tidak terjangkau (${result.error}). Dijawab otomatis lewat mode lokal.`,
        )
      }

      if (streamStarted) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? { ...m, text: result.text, action: result.action, source: result.source }
              : m,
          ),
        )
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: aiMsgId,
            sender: 'ai',
            text: result.text,
            action: result.action,
            source: result.source,
            time: isEn ? 'Just now' : 'Baru saja',
          },
        ])
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setIsTyping(false)
      }
    }
  }

  const handleAction = (action) => {
    if (action.type === 'bayar_iuran') {
      setPendingPayAction(action)
    } else if (action.type === 'link') {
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
      setMessages((prev) => [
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
      navigate('/kas/bukti', {
        state: {
          judul: action.judul || (isEn ? 'Mandatory Dues Payment' : 'Pembayaran Iuran Wajib'),
          nominal: action.nominal,
          metode: isEn ? 'Tarunesha Wallet (via patuAI)' : 'Saldo Dompet (via patuAI)',
          saldoAkhir: saldoSetelah,
          refPrefix: 'IUR',
          returnTo: '/ai-asisten',
          returnLabel: isEn ? 'Back to patuAI' : 'Kembali ke patuAI',
        },
      })
    } else {
      setMessages((prev) => [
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
  }

  const handleSaveApiKey = (e) => {
    e.preventDefault()
    saveGeminiApiKey(apiKeyDraft)
    setGeminiActive(serverConnected || hasGeminiApiKey())
    setApiNotice('')
    setShowKeyModal(false)
  }

  const handleClearApiKey = () => {
    saveGeminiApiKey('')
    setApiKeyDraft('')
    setGeminiActive(serverConnected || hasGeminiApiKey())
    setApiNotice('')
    setShowKeyModal(false)
  }

  return (
    <div className="h-full min-h-0 flex-1 bg-[var(--bg-canvas)] flex flex-col pt-12 overflow-hidden">
      {/* Top Header */}
      <div className="bg-[var(--bg-surface)] px-4 py-3 border-b border-[var(--border-subtle)] flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          title={t('common.back')}
          className="w-10 h-10 -ml-1 rounded-xl flex items-center justify-center text-[var(--brand-ink)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-colors flex-shrink-0"
        >
          <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
        </button>

        <div className="w-9 h-9 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center p-1 flex-shrink-0">
          <NailongAvatar className="w-6 h-6" animated />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] truncate">{t('ai.headerTitle')}</h1>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 whitespace-nowrap ${
                geminiActive
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {geminiActive && <Sparkles aria-hidden="true" className="w-2.5 h-2.5 stroke-[2.4]" />}
              {geminiActive ? 'Gemini' : (isEn ? 'Local' : 'Lokal')}
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] truncate">
            {geminiActive
              ? (isEn ? 'Connected to Gemini AI · Live ledger context' : 'Terhubung Gemini AI · Data kas real-time')
              : t('ai.headerSubPage')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setApiKeyDraft(getSavedGeminiApiKey())
            setShowKeyModal(true)
          }}
          aria-label={isEn ? 'Configure Gemini API Key' : 'Atur Gemini API Key'}
          title={isEn ? 'Configure Gemini API Key' : 'Atur Gemini API Key'}
          className={`w-10 h-10 rounded-full border flex items-center justify-center active:scale-90 transition-colors flex-shrink-0 ${
            geminiActive
              ? 'bg-[var(--brand-soft)] border-[var(--border-subtle)] text-[var(--brand-ink)]'
              : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--brand-ink)]'
          }`}
        >
          <KeyRound aria-hidden="true" className="w-4 h-4 stroke-[2]" />
        </button>
      </div>

      {/* Prompts Bar */}
      {showPrompts && (
        <div className="bg-[var(--bg-surface)] px-4 py-2 border-b border-[var(--border-subtle)] flex gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
          {quickPrompts.map((p, i) => {
            const Icon = p.icon
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(p.query)}
                className="min-h-[36px] px-3 py-1.5 rounded-full bg-[var(--brand-soft)] hover:bg-[var(--brand-soft-hover)] text-[var(--brand-ink)] text-xs font-bold whitespace-nowrap active:scale-95 transition-colors border border-[var(--border-subtle)] flex items-center gap-1.5 flex-shrink-0"
              >
                <Icon aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
                {p.label}
              </button>
            )
          })}
        </div>
      )}

      {/* Notice Banner (bila fallback dari error Gemini) */}
      {apiNotice && (
        <div
          role="status"
          className="bg-[var(--accent-soft)] border-b border-[var(--accent-border)] px-4 py-2 text-[11px] text-[var(--accent-ink)] flex items-start justify-between gap-2 flex-shrink-0 leading-relaxed"
        >
          <span className="break-words">{apiNotice}</span>
          <button
            type="button"
            onClick={() => setApiNotice('')}
            aria-label={t('common.close')}
            className="text-[var(--accent-ink)] hover:opacity-75 flex-shrink-0 mt-0.5"
          >
            <X aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
          </button>
        </div>
      )}

      {/* Chat Messages (AI tanpa bubble kotak; klik area chat menutup keyboard) */}
      <div
        onClick={() => setKeyboardOpen(false)}
        className="flex-1 min-h-0 px-4 py-4 space-y-5 overflow-y-auto no-scrollbar"
      >
        {messages.map((m) => {
          const msgText = m.id === 'm1' ? t('ai.greeting', { name: currentUser.nama }) : m.text

          if (m.sender === 'user') {
            return (
              <div key={m.id} className="flex flex-col items-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-[13px] leading-relaxed bg-[var(--brand)] text-white">
                  {msgText}
                </div>
                <span className="text-[11px] text-[var(--text-muted)] mt-1 px-1">{m.time}</span>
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
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {m.id === 'm1' ? (isEn ? 'Just now' : 'Baru saja') : m.time}
                  </span>
                </div>

                <div className="space-y-1.5 text-[13px] leading-relaxed text-[var(--text-primary)] break-words">
                  {msgText
                    .split('\n')
                    .filter((line, idx, arr) => line.trim() !== '' || (idx > 0 && arr[idx - 1].trim() !== ''))
                    .map((line, li) =>
                      line.trim() === '' ? (
                        <div key={li} className="h-1" />
                      ) : (
                        <p
                          key={li}
                          dangerouslySetInnerHTML={{
                            __html: formatAiLineHtml(line),
                          }}
                        />
                      ),
                    )}
                </div>

                {m.action && (
                  <div className="pt-2">
                    <Button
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

      {/* WhatsApp-Style Chat Input Bar */}
      <div
        className={`flex-shrink-0 px-2.5 pt-2 bg-[var(--bg-canvas)] transition-all ${
          keyboardOpen ? 'pb-2' : 'pb-4'
        }`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2"
        >
          {/* Pill Input ala WhatsApp */}
          <div className="flex-1 min-w-0 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-full px-2 py-1 flex items-center gap-1 shadow-[var(--shadow-card)] focus-within:border-[var(--brand)] transition-colors">
            <button
              type="button"
              onClick={() => {
                setKeyboardOpen(true)
                inputRef.current?.focus()
              }}
              aria-label={isEn ? 'Open keyboard' : 'Buka keyboard'}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--brand-ink)] active:scale-90 transition-colors flex-shrink-0"
            >
              <Smile aria-hidden="true" className="w-[20px] h-[20px] stroke-[1.9]" />
            </button>

            <label htmlFor="ai-page-input" className="sr-only">
              {t('ai.inputPlaceholder')}
            </label>
            <input
              ref={inputRef}
              id="ai-page-input"
              type="text"
              placeholder={isEn ? 'Type a message' : 'Ketik pesan'}
              value={inputPesan}
              onFocus={() => setKeyboardOpen(true)}
              onClick={() => setKeyboardOpen(true)}
              onChange={(e) => setInputPesan(e.target.value)}
              className="w-full min-w-0 min-h-[36px] bg-transparent text-[13px] text-[var(--text-primary)] placeholder-[var(--text-muted)] caret-[var(--brand)] focus:outline-none"
            />

            <button
              type="button"
              onClick={() => setShowPrompts((s) => !s)}
              aria-label={isEn ? 'Quick menu' : 'Menu pertanyaan cepat'}
              title={isEn ? 'Quick menu' : 'Menu pertanyaan cepat'}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--brand-ink)] active:scale-90 transition-colors flex-shrink-0"
            >
              <Paperclip aria-hidden="true" className="w-[18px] h-[18px] stroke-[1.9] -rotate-45" />
            </button>

            {!inputPesan.trim() && (
              <button
                type="button"
                onClick={() => handleSend(t('ai.prompt2Query'))}
                aria-label={isEn ? 'Check RT cash' : 'Cek kas RT cepat'}
                title={isEn ? 'Check RT cash' : 'Cek kas RT cepat'}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--brand-ink)] active:scale-90 transition-colors flex-shrink-0"
              >
                <Camera aria-hidden="true" className="w-[18px] h-[18px] stroke-[1.9]" />
              </button>
            )}
          </div>

          {/* Tombol Bulat Hijau WhatsApp (Mic saat kosong -> Send saat ada teks) */}
          {inputPesan.trim() ? (
            <button
              type="submit"
              disabled={isTyping}
              aria-label={isEn ? 'Send message' : 'Kirim pesan'}
              className="w-11 h-11 rounded-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-50 text-white flex items-center justify-center active:scale-90 transition-all shadow-sm flex-shrink-0"
            >
              <Send aria-hidden="true" className="w-[18px] h-[18px] stroke-[2.1] translate-x-[0.5px]" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isTyping}
              onClick={() => handleSend(t('ai.prompt1Query'))}
              aria-label={t('ai.voiceTitle')}
              title={t('ai.voiceTitle')}
              className="w-11 h-11 rounded-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-50 text-white flex items-center justify-center active:scale-90 transition-all shadow-sm flex-shrink-0"
            >
              <Mic aria-hidden="true" className="w-[19px] h-[19px] stroke-[2.1]" />
            </button>
          )}
        </form>
      </div>

      {/* Virtual Keyboard (muncul saat kolom pesan dipencet seperti WhatsApp) */}
      <ChatVirtualKeyboard
        isOpen={keyboardOpen}
        onInsertText={(txt) => setInputPesan((prev) => prev + txt)}
        onBackspace={() => setInputPesan((prev) => prev.slice(0, -1))}
        onSubmit={() => {
          if (inputPesan.trim()) {
            handleSend()
          }
        }}
        onClose={() => setKeyboardOpen(false)}
        onVoice={() => handleSend(t('ai.prompt1Query'))}
        onPasteSample={() => setInputPesan(t('ai.prompt3Query'))}
        onTogglePrompts={() => setShowPrompts((s) => !s)}
      />

      {/* Modal Pengaturan Gemini API Key */}
      <Modal
        isOpen={showKeyModal}
        onClose={() => setShowKeyModal(false)}
        labelledBy="modal-gemini-key-title"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
              <Sparkles aria-hidden="true" className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <h3 id="modal-gemini-key-title" className="font-bold text-sm text-[var(--text-primary)]">
                {isEn ? 'Connect Gemini AI' : 'Hubungkan Gemini AI'}
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                {serverConnected
                  ? (isEn ? 'Status: Connected via Vercel Server (Secure)' : 'Status: Terhubung via Server Vercel (Aman)')
                  : geminiActive
                    ? (isEn ? 'Status: Connected to Gemini' : 'Status: Terhubung ke Gemini')
                    : (isEn ? 'Status: Local mode (no key yet)' : 'Status: Mode lokal (belum ada key)')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowKeyModal(false)}
            aria-label={t('common.close')}
            className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] flex items-center justify-center text-[var(--text-secondary)]"
          >
            <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {isEn
            ? 'Paste your Google AI Studio API key so patuAI can answer any free-form question live using your RT 05 ledger data. Saved locally in this browser only.'
            : 'Tempelkan Gemini API Key dari Google AI Studio agar patuAI bisa menjawab pertanyaan bebas secara live berdasarkan data kas RT 05. Tersimpan lokal di browser ini saja (atau via file .env.local).'}
        </p>

        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-ink)] hover:underline"
        >
          <span>{isEn ? 'Get free API key at Google AI Studio' : 'Ambil API key gratis di Google AI Studio'}</span>
          <ExternalLink aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
        </a>

        <form onSubmit={handleSaveApiKey} className="space-y-3">
          <div>
            <label htmlFor="gemini-api-key-input" className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
              Gemini API Key
            </label>
            <input
              id="gemini-api-key-input"
              type="password"
              value={apiKeyDraft}
              onChange={(e) => setApiKeyDraft(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)] font-mono"
            />
          </div>

          <div className="flex gap-2">
            {geminiActive && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClearApiKey}
              >
                <Trash2 aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                <span>{isEn ? 'Remove' : 'Hapus'}</span>
              </Button>
            )}
            <Button type="submit" variant="primary" size="sm" full>
              {isEn ? 'Save & Activate' : 'Simpan & Aktifkan'}
            </Button>
          </div>
        </form>
      </Modal>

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

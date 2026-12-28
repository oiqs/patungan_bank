import { useState } from 'react'
import {
  LayoutGrid,
  ClipboardList,
  Mic,
  ChevronDown,
  ArrowUp,
  Delete,
  Smile,
  Globe,
  CornerDownLeft,
  Keyboard,
} from 'lucide-react'
import { useBankStore } from '../store/useBankStore'
import { useI18n } from '../lib/i18n'

const ROW_1 = [
  { ch: 'q', sub: '1' },
  { ch: 'w', sub: '2' },
  { ch: 'e', sub: '3' },
  { ch: 'r', sub: '4' },
  { ch: 't', sub: '5' },
  { ch: 'y', sub: '6' },
  { ch: 'u', sub: '7' },
  { ch: 'i', sub: '8' },
  { ch: 'o', sub: '9' },
  { ch: 'p', sub: '0' },
]

const ROW_2 = [
  { ch: 'a', sub: '@' },
  { ch: 's', sub: '#' },
  { ch: 'd', sub: '$' },
  { ch: 'f', sub: '_' },
  { ch: 'g', sub: '&' },
  { ch: 'h', sub: '-' },
  { ch: 'j', sub: '+' },
  { ch: 'k', sub: '(' },
  { ch: 'l', sub: ')' },
]

const ROW_3 = [
  { ch: 'z', sub: '*' },
  { ch: 'x', sub: '"' },
  { ch: 'c', sub: "'" },
  { ch: 'v', sub: ':' },
  { ch: 'b', sub: ';' },
  { ch: 'n', sub: '!' },
  { ch: 'm', sub: '?' },
]

const NUM_ROW_1 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
const NUM_ROW_2 = ['Rp ', '-', '/', ':', ';', '(', ')', '&', '@']
const NUM_ROW_3 = ['.', ',', '?', '!', "'", '"', '%']

const QUICK_EMOJIS = ['🙏', '👍', '😊', '💰', '🌾', '🤝', '🎉', '✅', '❤️', '📌', '🏦', '✨']

export default function ChatVirtualKeyboard({
  isOpen,
  onInsertText,
  onBackspace,
  onSubmit,
  onClose,
  onVoice,
  onPasteSample,
  onTogglePrompts,
  variant = 'chat',
  fieldLabel = '',
  initialMode = 'alpha',
}) {
  const theme = useBankStore((state) => state.theme)
  const isDark = theme === 'dark'
  const { isEn } = useI18n()

  const [isUpper, setIsUpper] = useState(initialMode === 'alpha')
  const [mode, setMode] = useState(initialMode) // 'alpha' | 'num' | 'emoji'

  if (!isOpen) return null

  const preventFocusLoss = (e) => {
    e.preventDefault()
  }

  const handleChar = (raw) => {
    const out = mode === 'alpha' && isUpper ? raw.toUpperCase() : raw
    onInsertText?.(out)
    if (mode === 'alpha' && isUpper) {
      setIsUpper(false)
    }
  }

  const keyBg = isDark
    ? 'bg-[#1F242C] hover:bg-[#29303B] active:bg-[var(--brand)] text-[#F5F7FA] shadow-[0_1px_0_rgba(0,0,0,0.55)]'
    : 'bg-[#FFFFFF] hover:bg-[#F3F1EC] active:bg-[var(--brand-soft)] text-[#16231D] shadow-[0_1px_0_rgba(22,35,29,0.16)]'

  const fnKeyBg = isDark
    ? 'bg-[#161A20] hover:bg-[#1E232B] active:bg-[#282F3A] text-[#B4BCC8] shadow-[0_1px_0_rgba(0,0,0,0.55)]'
    : 'bg-[#DDD8CC] hover:bg-[#D2CCB9] active:bg-[#C6BFA9] text-[#16231D] shadow-[0_1px_0_rgba(22,35,29,0.14)]'

  return (
    <div
      aria-label={isEn ? 'Virtual keyboard' : 'Keyboard virtual'}
      onMouseDown={preventFocusLoss}
      className={`flex-shrink-0 select-none border-t transition-colors animate-slide-up pb-3.5 ${
        isDark
          ? 'bg-[#0D1014] border-white/10'
          : 'bg-[#E6E2D8] border-[var(--border-subtle)]'
      }`}
    >
      {/* ── KEYBOARD TOOLBAR ── */}
      {variant === 'form' ? (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <Keyboard
              aria-hidden="true"
              className={`w-3.5 h-3.5 flex-shrink-0 stroke-[2] ${
                isDark ? 'text-[#8E98A8]' : 'text-[var(--text-muted)]'
              }`}
            />
            <span
              className={`text-[11px] font-semibold truncate ${
                isDark ? 'text-[#B4BCC8]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {fieldLabel || (isEn ? 'Typing...' : 'Mengetik...')}
            </span>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className={`h-7 px-2.5 rounded-full text-[11px] font-bold active:scale-95 transition-colors ${
                isDark
                  ? 'bg-[#1B1F27] text-[#45C896] hover:bg-[#252B36]'
                  : 'bg-white/85 text-[var(--brand-ink)] hover:bg-white'
              }`}
            >
              {isEn ? 'Done' : 'Selesai'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Hide keyboard' : 'Tutup keyboard'}
              title={isEn ? 'Hide keyboard' : 'Tutup keyboard'}
              className={`w-7 h-7 rounded-full flex items-center justify-center active:scale-90 transition-colors ${
                isDark
                  ? 'text-[#B4BCC8] hover:bg-[#1B1F27]'
                  : 'text-[var(--text-secondary)] hover:bg-white/70'
              }`}
            >
              <ChevronDown aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePrompts}
              aria-label={isEn ? 'Quick prompts' : 'Pintasan cepat'}
              title={isEn ? 'Quick prompts' : 'Pintasan cepat'}
              className={`w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-colors ${
                isDark
                  ? 'bg-[#1B1F27] text-[#F5F7FA] hover:bg-[#252B36]'
                  : 'bg-white/80 text-[var(--brand-ink)] hover:bg-white'
              }`}
            >
              <LayoutGrid aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
            <button
              type="button"
              onClick={onPasteSample}
              aria-label={isEn ? 'Insert sample question' : 'Sisipkan contoh pertanyaan'}
              title={isEn ? 'Insert sample question' : 'Sisipkan contoh pertanyaan'}
              className={`w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-colors ${
                isDark
                  ? 'text-[#B4BCC8] hover:bg-[#1B1F27]'
                  : 'text-[var(--text-secondary)] hover:bg-white/70'
              }`}
            >
              <ClipboardList aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
            <button
              type="button"
              onClick={onVoice}
              aria-label={isEn ? 'Voice input' : 'Input suara'}
              title={isEn ? 'Voice input' : 'Input suara'}
              className={`w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-colors ${
                isDark
                  ? 'text-[#B4BCC8] hover:bg-[#1B1F27]'
                  : 'text-[var(--text-secondary)] hover:bg-white/70'
              }`}
            >
              <Mic aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Hide keyboard' : 'Tutup keyboard'}
            title={isEn ? 'Hide keyboard' : 'Tutup keyboard'}
            className={`w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-colors ${
              isDark
                ? 'text-[#B4BCC8] hover:bg-[#1B1F27]'
                : 'text-[var(--text-secondary)] hover:bg-white/70'
            }`}
          >
            <ChevronDown aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>
      )}

      {/* ── EMOJI PANEL ── */}
      {mode === 'emoji' ? (
        <div className="px-3 pt-1 pb-2 space-y-2">
          <div className="grid grid-cols-6 gap-2">
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => onInsertText?.(em)}
                className={`h-11 rounded-lg text-lg flex items-center justify-center active:scale-90 transition-transform ${keyBg}`}
              >
                {em}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setMode('alpha')}
              className={`h-9 px-4 rounded-lg text-xs font-bold active:scale-95 ${fnKeyBg}`}
            >
              ABC
            </button>
            <button
              type="button"
              onClick={onBackspace}
              aria-label={isEn ? 'Backspace' : 'Hapus'}
              className={`h-9 px-4 rounded-lg flex items-center justify-center active:scale-95 ${fnKeyBg}`}
            >
              <Delete aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </div>
      ) : (
        /* ── QWERTY / NUMERIC KEYS ── */
        <div className="px-1.5 pt-0.5 space-y-1.5">
          {/* Row 1 */}
          <div className="grid grid-cols-10 gap-1">
            {(mode === 'alpha' ? ROW_1 : NUM_ROW_1.map((ch) => ({ ch }))).map((item) => (
              <button
                key={item.ch}
                type="button"
                onClick={() => handleChar(item.ch)}
                className={`relative h-[38px] rounded-[7px] font-medium text-[16px] flex items-center justify-center active:scale-95 transition-transform ${keyBg}`}
              >
                {item.sub && (
                  <span className="font-num absolute top-[2px] right-[3px] text-[8px] opacity-55 leading-none">
                    {item.sub}
                  </span>
                )}
                <span>{mode === 'alpha' && isUpper ? item.ch.toUpperCase() : item.ch}</span>
              </button>
            ))}
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-9 gap-1 px-3">
            {(mode === 'alpha' ? ROW_2 : NUM_ROW_2.map((ch) => ({ ch }))).map((item) => (
              <button
                key={item.ch}
                type="button"
                onClick={() => handleChar(item.ch)}
                className={`relative h-[38px] rounded-[7px] font-medium text-[15px] flex items-center justify-center active:scale-95 transition-transform ${keyBg}`}
              >
                {item.sub && (
                  <span className="absolute top-[2px] right-[3px] text-[8px] opacity-50 leading-none">
                    {item.sub}
                  </span>
                )}
                <span>{mode === 'alpha' && isUpper ? item.ch.toUpperCase() : item.ch.trim()}</span>
              </button>
            ))}
          </div>

          {/* Row 3 */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                if (mode === 'alpha') {
                  setIsUpper((u) => !u)
                } else {
                  setMode('alpha')
                }
              }}
              aria-label={mode === 'alpha' ? 'Shift' : 'ABC'}
              className={`h-[38px] w-[42px] rounded-[7px] flex items-center justify-center active:scale-95 transition-colors flex-shrink-0 ${
                mode === 'alpha' && isUpper
                  ? 'bg-[var(--brand)] text-white'
                  : fnKeyBg
              }`}
            >
              {mode === 'alpha' ? (
                <ArrowUp aria-hidden="true" className="w-4 h-4 stroke-[2.5]" />
              ) : (
                <span className="text-[11px] font-bold">ABC</span>
              )}
            </button>

            <div className="flex-1 grid grid-cols-7 gap-1">
              {(mode === 'alpha' ? ROW_3 : NUM_ROW_3.map((ch) => ({ ch }))).map((item) => (
                <button
                  key={item.ch}
                  type="button"
                  onClick={() => handleChar(item.ch)}
                  className={`relative h-[38px] rounded-[7px] font-medium text-[16px] flex items-center justify-center active:scale-95 transition-transform ${keyBg}`}
                >
                  {item.sub && (
                    <span className="absolute top-[2px] right-[3px] text-[8px] opacity-50 leading-none">
                      {item.sub}
                    </span>
                  )}
                  <span>{mode === 'alpha' && isUpper ? item.ch.toUpperCase() : item.ch}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onBackspace}
              aria-label={isEn ? 'Backspace' : 'Hapus'}
              className={`h-[38px] w-[42px] rounded-[7px] flex items-center justify-center active:scale-95 transition-colors flex-shrink-0 ${fnKeyBg}`}
            >
              <Delete aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          {/* Row 4 (Bottom Spacebar + Enter) */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'num' ? 'alpha' : 'num'))}
              className={`h-[38px] w-[46px] rounded-[7px] text-[12px] font-bold flex items-center justify-center active:scale-95 flex-shrink-0 ${fnKeyBg}`}
            >
              {mode === 'num' ? 'ABC' : '?123'}
            </button>

            <button
              type="button"
              onClick={() => setMode('emoji')}
              aria-label="Emoji"
              className={`h-[38px] w-[34px] rounded-[7px] flex items-center justify-center active:scale-95 flex-shrink-0 ${fnKeyBg}`}
            >
              <Smile aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => onInsertText?.(',')}
              className={`h-[38px] w-[28px] rounded-[7px] text-base font-semibold flex items-center justify-center active:scale-95 flex-shrink-0 ${fnKeyBg}`}
            >
              ,
            </button>

            <button
              type="button"
              onClick={() => onInsertText?.(' ')}
              className={`relative h-[38px] flex-1 rounded-[7px] text-[11px] font-semibold flex items-center justify-center gap-1 active:scale-[0.98] ${keyBg}`}
            >
              <span className="opacity-70">{isEn ? 'English' : 'Bahasa Indonesia'}</span>
              <Globe aria-hidden="true" className="w-3 h-3 opacity-45 stroke-[1.8]" />
            </button>

            <button
              type="button"
              onClick={() => onInsertText?.('.')}
              className={`h-[38px] w-[28px] rounded-[7px] text-base font-semibold flex items-center justify-center active:scale-95 flex-shrink-0 ${fnKeyBg}`}
            >
              .
            </button>

            <button
              type="button"
              onClick={onSubmit}
              aria-label={isEn ? 'Send message' : 'Kirim pesan'}
              className="h-[38px] w-[48px] rounded-[7px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white flex items-center justify-center active:scale-95 transition-colors flex-shrink-0 shadow-xs"
            >
              <CornerDownLeft aria-hidden="true" className="w-4 h-4 stroke-[2.4]" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

import { useState, useEffect, useRef, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import ChatVirtualKeyboard from './ChatVirtualKeyboard'

const TEXT_INPUT_TYPES = new Set([
  '',
  'text',
  'search',
  'tel',
  'number',
  'email',
  'password',
  'url',
])

function isTextEntryElement(el) {
  if (!el || !(el instanceof HTMLElement)) return false
  if (el.disabled || el.readOnly) return false
  if (el.dataset?.virtualKeyboard === 'local') return false
  if (el.tagName === 'TEXTAREA') return true
  if (el.tagName === 'INPUT') {
    const type = (el.getAttribute('type') || 'text').toLowerCase()
    return TEXT_INPUT_TYPES.has(type)
  }
  return false
}

function getPreferredMode(el) {
  const type = (el.getAttribute('type') || '').toLowerCase()
  const inputMode = (el.getAttribute('inputmode') || '').toLowerCase()
  if (
    type === 'number' ||
    type === 'tel' ||
    inputMode === 'numeric' ||
    inputMode === 'decimal' ||
    inputMode === 'tel'
  ) {
    return 'num'
  }
  return 'alpha'
}

function getFieldLabel(el) {
  if (el.id) {
    const labelEl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`)
    if (labelEl?.textContent?.trim()) {
      return labelEl.textContent.trim()
    }
  }
  const aria = el.getAttribute('aria-label')
  if (aria?.trim()) return aria.trim()
  const ph = el.getAttribute('placeholder')
  if (ph?.trim()) return ph.trim()
  return ''
}

function setNativeValue(el, nextValue) {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value')
  descriptor?.set?.call(el, nextValue)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

export default function GlobalVirtualKeyboard({ onOpenChange }) {
  const { pathname } = useLocation()
  const activeElRef = useRef(null)
  const keyboardWrapRef = useRef(null)
  const pathnameRef = useRef(pathname)

  const [vkState, setVkState] = useState({
    open: false,
    openedPath: '',
    mode: 'alpha',
    label: '',
    fieldKey: 0,
  })

  const isOpen = vkState.open && vkState.openedPath === pathname

  useEffect(() => {
    pathnameRef.current = pathname
  }, [pathname])

  useEffect(() => {
    onOpenChange?.(isOpen)
    return () => onOpenChange?.(false)
  }, [isOpen, onOpenChange])

  const closeKeyboard = useCallback((shouldBlur = false) => {
    if (shouldBlur && activeElRef.current && document.activeElement === activeElRef.current) {
      activeElRef.current.blur()
    }
    activeElRef.current = null
    setVkState((prev) => (prev.open ? { ...prev, open: false } : prev))
  }, [])

  useEffect(() => {
    const openForElement = (target) => {
      if (!isTextEntryElement(target)) return
      const portalEl = document.getElementById('phone-screen-portal')
      if (portalEl && !portalEl.contains(target)) return

      const isSameEl = activeElRef.current === target
      activeElRef.current = target
      const preferred = getPreferredMode(target)
      const label = getFieldLabel(target)
      const currentPath = pathnameRef.current

      setVkState((prev) => ({
        open: true,
        openedPath: currentPath,
        mode: preferred,
        label,
        fieldKey: isSameEl && prev.open ? prev.fieldKey : prev.fieldKey + 1,
      }))

      // Pastikan input yang difokuskan tetap terlihat di atas keyboard
      setTimeout(() => {
        if (activeElRef.current === target && document.contains(target)) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }, 150)
    }

    const handleFocusIn = (e) => {
      openForElement(e.target)
    }

    const handleClick = (e) => {
      if (isTextEntryElement(e.target) && document.activeElement === e.target) {
        openForElement(e.target)
      }
    }

    const handleFocusOut = () => {
      setTimeout(() => {
        const nextActive = document.activeElement
        if (keyboardWrapRef.current?.contains(nextActive)) return
        if (!isTextEntryElement(nextActive)) {
          closeKeyboard(false)
        }
      }, 0)
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && activeElRef.current) {
        closeKeyboard(true)
      }
    }

    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('click', handleClick)
    document.addEventListener('focusout', handleFocusOut)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('click', handleClick)
      document.removeEventListener('focusout', handleFocusOut)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [closeKeyboard])

  const handleInsertText = useCallback((txt) => {
    const el = activeElRef.current
    if (!el || !document.contains(el)) {
      closeKeyboard(false)
      return
    }

    const type = (el.getAttribute('type') || 'text').toLowerCase()
    const current = el.value ?? ''

    if (type === 'number') {
      const cleaned = txt.replace(/[^0-9.]/g, '')
      if (!cleaned) return
      if (cleaned === '.' && current.includes('.')) return
      const next = current + cleaned
      setNativeValue(el, next)
      return
    }

    let start = current.length
    let end = current.length
    let canSelect = false
    try {
      if (typeof el.selectionStart === 'number' && typeof el.selectionEnd === 'number') {
        start = el.selectionStart
        end = el.selectionEnd
        canSelect = true
      }
    } catch {
      canSelect = false
    }

    let piece = txt
    if (el.maxLength && el.maxLength > 0) {
      const remaining = el.maxLength - (current.length - (end - start))
      if (remaining <= 0) return
      piece = piece.slice(0, remaining)
    }

    const next = current.slice(0, start) + piece + current.slice(end)
    setNativeValue(el, next)

    if (canSelect) {
      const nextPos = start + piece.length
      requestAnimationFrame(() => {
        try {
          if (document.activeElement === el) {
            el.setSelectionRange(nextPos, nextPos)
          }
        } catch {
          // Beberapa tipe input tidak mendukung setSelectionRange
        }
      })
    }
  }, [closeKeyboard])

  const handleBackspace = useCallback(() => {
    const el = activeElRef.current
    if (!el || !document.contains(el)) {
      closeKeyboard(false)
      return
    }

    const current = el.value ?? ''
    if (current.length === 0) {
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }))
      return
    }

    const type = (el.getAttribute('type') || 'text').toLowerCase()
    if (type === 'number') {
      setNativeValue(el, current.slice(0, -1))
      return
    }

    let start = current.length
    let end = current.length
    let canSelect = false
    try {
      if (typeof el.selectionStart === 'number' && typeof el.selectionEnd === 'number') {
        start = el.selectionStart
        end = el.selectionEnd
        canSelect = true
      }
    } catch {
      canSelect = false
    }

    let next
    let nextPos
    if (start !== end) {
      next = current.slice(0, start) + current.slice(end)
      nextPos = start
    } else if (start > 0) {
      next = current.slice(0, start - 1) + current.slice(end)
      nextPos = start - 1
    } else {
      return
    }

    setNativeValue(el, next)

    if (canSelect) {
      requestAnimationFrame(() => {
        try {
          if (document.activeElement === el) {
            el.setSelectionRange(nextPos, nextPos)
          }
        } catch {
          // Abaikan jika browser menolak setSelectionRange
        }
      })
    }
  }, [closeKeyboard])

  const handleSubmit = useCallback(() => {
    const el = activeElRef.current
    if (!el || !document.contains(el)) {
      closeKeyboard(false)
      return
    }

    if (el.tagName === 'TEXTAREA') {
      handleInsertText('\n')
      return
    }

    const form = el.form
    closeKeyboard(true)
    if (form && typeof form.requestSubmit === 'function') {
      try {
        form.requestSubmit()
      } catch {
        // Abaikan jika form belum valid atau tidak memiliki submit handler
      }
    }
  }, [closeKeyboard, handleInsertText])

  if (!isOpen) return null

  return (
    <div
      ref={keyboardWrapRef}
      className="absolute bottom-0 inset-x-0 z-[65] shadow-[0_-12px_32px_rgba(0,0,0,0.28)]"
    >
      <ChatVirtualKeyboard
        key={vkState.fieldKey}
        isOpen={isOpen}
        variant="form"
        fieldLabel={vkState.label}
        initialMode={vkState.mode}
        onInsertText={handleInsertText}
        onBackspace={handleBackspace}
        onSubmit={handleSubmit}
        onClose={() => closeKeyboard(true)}
      />
    </div>
  )
}

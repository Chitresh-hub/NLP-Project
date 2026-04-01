import { useState, useRef, useCallback } from 'react'
import { Send, UploadCloud, RotateCcw } from 'lucide-react'

export default function ChatInput({ onAsk, onUpload, onReset, disabled, hasSession }) {
  const [value, setValue]     = useState('')
  const textareaRef           = useRef(null)
  const fileInputRef          = useRef(null)

  const send = useCallback(() => {
    const q = value.trim()
    if (!q || disabled || !hasSession) return
    onAsk(q)
    setValue('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }, [value, disabled, hasSession, onAsk])

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const onInput = (e) => {
    setValue(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px'
  }

  const onFileChange = (e) => {
    const f = e.target.files[0]
    if (f) onUpload(f)
    e.target.value = ''
  }

  return (
    <div className="border-t border-base-700 bg-base-900/80 backdrop-blur-md px-4 py-3 flex-shrink-0">
      <div className="max-w-3xl mx-auto">

        {/* Input row */}
        <div className="flex items-end gap-2 bg-base-800 border border-base-600 rounded-2xl px-3 py-2
                        focus-within:border-gem/40 transition-colors duration-200">

          {/* Re-upload */}
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Upload a new PDF"
            className="flex-shrink-0 mb-1 p-1.5 rounded-lg text-sand-muted
                       hover:text-gem hover:bg-gem/10 transition-colors duration-150"
          >
            <UploadCloud className="w-4 h-4" />
          </button>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={onInput}
            onKeyDown={onKeyDown}
            disabled={disabled || !hasSession}
            placeholder={hasSession ? 'Ask a question about the document…' : 'Upload a PDF to begin'}
            className="flex-1 bg-transparent text-sand text-sm placeholder-sand-muted
                       resize-none outline-none py-1.5 leading-relaxed max-h-40
                       disabled:opacity-40 disabled:cursor-not-allowed"
          />

          {/* Send */}
          <button
            onClick={send}
            disabled={disabled || !value.trim() || !hasSession}
            className="flex-shrink-0 mb-1 p-1.5 rounded-lg
                       bg-gem/10 border border-gem/20 text-gem
                       hover:bg-gem/20 hover:border-gem/40
                       disabled:opacity-25 disabled:cursor-not-allowed
                       transition-all duration-150"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        {/* Footer hint */}
        <div className="flex items-center justify-between mt-2 px-1">
          <p className="text-sand-muted text-xs">
            Enter to send · Shift+Enter for newline
          </p>
          {hasSession && (
            <button
              onClick={onReset}
              className="flex items-center gap-1 text-sand-muted hover:text-sand text-xs transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              New chat
            </button>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={onFileChange}
      />
    </div>
  )
}

import { useRef, useState, useCallback } from 'react'
import { UploadCloud, FileText, Loader2, Zap } from 'lucide-react'

export default function UploadZone({ onUpload, isUploading, uploadProgress }) {
  const inputRef    = useRef(null)
  const [dragging, setDragging] = useState(false)

  const submit = useCallback((file) => {
    if (!file) return
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file.')
      return
    }
    onUpload(file)
  }, [onUpload])

  const onDrop      = (e) => { e.preventDefault(); setDragging(false); submit(e.dataTransfer.files[0]) }
  const onDragOver  = (e) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = ()  => setDragging(false)
  const onChange    = (e) => submit(e.target.files[0])

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 select-none">

      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-xl bg-gem-dim border border-gem/30 flex items-center justify-center">
            <Zap className="w-4.5 h-4.5 text-gem" />
          </div>
          <span className="text-2xl font-bold text-sand tracking-tight">DocMind</span>
        </div>
        <p className="text-sand-dim text-sm max-w-sm leading-relaxed">
          Upload a PDF and ask questions. Answers are grounded strictly in your document — powered by Gemini 2.0 Flash.
        </p>
      </div>

      {/* Drop zone */}
      <button
        onClick={() => !isUploading && inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        disabled={isUploading}
        className={`
          relative w-full max-w-sm rounded-2xl border-2 border-dashed py-14 px-8
          flex flex-col items-center gap-4 cursor-pointer transition-all duration-200
          ${dragging
            ? 'border-gem bg-gem/5 scale-[1.01] glow-gem'
            : 'border-base-600 hover:border-gem/50 hover:bg-base-800/60'
          }
          ${isUploading ? 'cursor-default pointer-events-none' : ''}
        `}
      >
        {isUploading ? (
          /* Progress state */
          <>
            <Loader2 className="w-10 h-10 text-gem animate-spin" />
            <div className="text-center w-full">
              <p className="text-sand text-sm font-medium mb-3">Processing PDF…</p>
              <div className="w-full h-1.5 bg-base-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gem rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="text-sand-muted text-xs">Embedding chunks</span>
                <span className="text-gem text-xs font-mono">{uploadProgress}%</span>
              </div>
            </div>
          </>
        ) : (
          /* Idle state */
          <>
            <div className="w-16 h-16 rounded-2xl bg-base-700 border border-base-600
                            flex items-center justify-center
                            group-hover:border-gem/30 transition-colors">
              <UploadCloud className="w-7 h-7 text-sand-muted" />
            </div>
            <div className="text-center">
              <p className="text-sand text-sm font-semibold mb-1">
                Drop your PDF here
              </p>
              <p className="text-sand-muted text-xs">or click to browse · max 50 MB</p>
            </div>
          </>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={onChange}
      />

      {/* Tech note */}
      <p className="mt-7 text-sand-muted text-xs text-center font-mono">
        text-embedding-004 · ChromaDB · gemini-2.0-flash
      </p>
    </div>
  )
}

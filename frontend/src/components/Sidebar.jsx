import { FileText, Layers, UploadCloud, Zap } from 'lucide-react'

export default function Sidebar({ session, onReset }) {
  return (
    <aside className="hidden md:flex flex-col w-60 flex-shrink-0 border-r border-base-700 bg-base-900">

      {/* Brand */}
      <div className="px-5 py-5 border-b border-base-700">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gem-dim border border-gem/30 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-gem" />
          </div>
          <span className="font-semibold text-sand tracking-tight">DocMind</span>
        </div>
        <p className="text-sand-muted text-xs mt-1.5 font-mono">
          gemini-2.0-flash
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-5 space-y-5 overflow-y-auto">
        {session ? (
          <>
            <div>
              <p className="text-sand-muted text-[10px] uppercase tracking-widest mb-2 font-semibold">
                Active Document
              </p>
              <div className="bg-base-800 border border-base-600 rounded-xl p-3 space-y-2.5">
                <div className="flex items-start gap-2">
                  <FileText className="w-3.5 h-3.5 text-gem flex-shrink-0 mt-0.5" />
                  <span className="text-sand text-xs break-all leading-snug font-medium">
                    {session.filename}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 pt-1.5 border-t border-base-600">
                  <Layers className="w-3 h-3 text-sand-dim" />
                  <span className="text-sand-dim text-xs">
                    {session.chunks} chunks · text-embedding-004
                  </span>
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gem opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-gem" />
              </span>
              <span className="text-gem text-xs font-medium">Ready</span>
            </div>

            <button
              onClick={onReset}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl
                         text-sand-dim hover:text-sand text-xs font-medium
                         border border-base-600 hover:border-base-500
                         bg-base-800 hover:bg-base-700
                         transition-all duration-150"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Upload new PDF
            </button>
          </>
        ) : (
          <div className="text-center py-10">
            <div className="w-11 h-11 rounded-2xl bg-base-700 border border-base-600
                            flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-5 h-5 text-sand-muted" />
            </div>
            <p className="text-sand-dim text-xs leading-relaxed">
              No document loaded.<br />Upload a PDF to start.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-base-700">
        <p className="text-sand-muted text-[11px] leading-relaxed">
          Answers strictly from your document.<br />
          <span className="text-gem/70">Powered by Gemini.</span>
        </p>
      </div>
    </aside>
  )
}

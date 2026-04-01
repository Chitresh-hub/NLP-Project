import { useChat } from './hooks/useChat'
import Sidebar      from './components/Sidebar'
import UploadZone   from './components/UploadZone'
import ChatWindow   from './components/ChatWindow'
import ChatInput    from './components/ChatInput'
import ErrorBanner  from './components/ErrorBanner'
import { Loader2 }  from 'lucide-react'

export default function App() {
  const {
    session, messages,
    isUploading, uploadProgress,
    isThinking, error,
    clearError, handleUpload, handleAsk, handleReset,
  } = useChat()

  const showChat = session || (isUploading && messages.length > 0)

  return (
    <div className="h-screen flex bg-base-950 overflow-hidden">

      {/* Sidebar */}
      <Sidebar session={session} onReset={handleReset} />

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0 relative">

        {/* Top bar */}
        <header className="flex-shrink-0 h-11 border-b border-base-700 bg-base-900/60
                           backdrop-blur-md px-5 flex items-center justify-between">
          {/* Mobile brand */}
          <span className="md:hidden text-sm font-semibold text-sand">DocMind</span>

          {/* Desktop: active file name */}
          {session && (
            <span className="hidden md:block text-sand-dim text-xs truncate max-w-xs">
              {session.filename}
            </span>
          )}

          {/* Right badges */}
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:block text-sand-muted text-xs">
              Gemini 2.0 Flash
            </span>
            <div className="w-px h-3.5 bg-base-600 hidden sm:block" />
            <span className="text-gem/60 text-xs font-mono">v2.0</span>
          </div>
        </header>

        {/* Body */}
        {!session && !isUploading ? (
          /* Landing / upload zone */
          <UploadZone
            onUpload={handleUpload}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
          />
        ) : (
          /* Chat view */
          <>
            <ChatWindow messages={messages} isThinking={isThinking} />

            {error && (
              <div className="flex-shrink-0 px-4 pb-1 max-w-3xl w-full mx-auto">
                <ErrorBanner message={error} onDismiss={clearError} />
              </div>
            )}

            <ChatInput
              onAsk={handleAsk}
              onUpload={handleUpload}
              onReset={handleReset}
              disabled={isThinking || isUploading}
              hasSession={!!session}
            />
          </>
        )}

        {/* Full-screen upload overlay (re-upload while in chat) */}
        {isUploading && (
          <div className="absolute inset-0 z-50 bg-base-950/85 backdrop-blur-sm
                          flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 text-gem animate-spin" />
              <div className="text-center">
                <p className="text-sand text-sm font-medium mb-2">Processing PDF…</p>
                <div className="w-52 h-1.5 bg-base-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gem rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-gem font-mono text-xs mt-1.5">{uploadProgress}%</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

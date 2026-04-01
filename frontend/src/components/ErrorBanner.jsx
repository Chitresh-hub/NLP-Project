import { AlertTriangle, X } from 'lucide-react'

export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <div className="animate-fade-up">
      <div className="flex items-start gap-3 px-4 py-3 rounded-xl
                      bg-red-950/50 border border-red-800/50 text-red-300">
        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <p className="flex-1 text-xs leading-relaxed">{message}</p>
        <button onClick={onDismiss} className="text-red-400 hover:text-red-200 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

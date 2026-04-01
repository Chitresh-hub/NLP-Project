import { Zap } from 'lucide-react'

export default function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-up">
      <div className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center bg-base-700 border border-base-600">
        <Zap className="w-3.5 h-3.5 text-sand-dim" />
      </div>
      <div className="px-4 py-3.5 rounded-2xl rounded-tl-sm bg-base-800 border border-base-700 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-gem/70 animate-bounce-dot"
            style={{ animationDelay: `${i * 140}ms` }}
          />
        ))}
      </div>
    </div>
  )
}

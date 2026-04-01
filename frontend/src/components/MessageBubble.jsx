import { User, Zap } from 'lucide-react'

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-3 animate-fade-up ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>

      {/* Avatar */}
      <div className={`
        flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5
        ${isUser
          ? 'bg-gem-dim border border-gem/30'
          : 'bg-base-700 border border-base-600'}
      `}>
        {isUser
          ? <User className="w-3.5 h-3.5 text-gem" />
          : <Zap className="w-3.5 h-3.5 text-sand-dim" />
        }
      </div>

      {/* Bubble */}
      <div className={`
        max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed
        ${isUser
          ? 'bg-gem/10 border border-gem/20 text-sand rounded-tr-sm'
          : 'bg-base-800 border border-base-700 text-sand rounded-tl-sm'}
      `}>
        <FormattedText content={message.content} />
      </div>
    </div>
  )
}

/** Minimal markdown: **bold**, `code`, bullet/numbered lists, newlines */
function FormattedText({ content }) {
  const lines = content.split('\n')

  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />

        // Bullet list
        if (/^[-•*]\s+/.test(line.trim())) {
          return (
            <div key={i} className="flex gap-2">
              <span className="text-gem mt-1 flex-shrink-0 text-xs">▸</span>
              <span>{renderInline(line.replace(/^[-•*]\s+/, ''))}</span>
            </div>
          )
        }

        // Numbered list
        if (/^\d+\.\s+/.test(line.trim())) {
          const num = line.match(/^(\d+)\./)[1]
          return (
            <div key={i} className="flex gap-2">
              <span className="text-gem/60 flex-shrink-0 font-mono text-xs mt-0.5 w-4">{num}.</span>
              <span>{renderInline(line.replace(/^\d+\.\s+/, ''))}</span>
            </div>
          )
        }

        return <p key={i}>{renderInline(line)}</p>
      })}
    </div>
  )
}

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={i} className="font-semibold text-sand">{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`'))
      return <code key={i} className="px-1.5 py-0.5 rounded bg-base-600 font-mono text-xs text-gem">{part.slice(1, -1)}</code>
    return part
  })
}

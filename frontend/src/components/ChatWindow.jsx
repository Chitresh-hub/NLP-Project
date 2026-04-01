import { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'
import { MessageSquare } from 'lucide-react'

export default function ChatWindow({ messages, isThinking }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  if (!messages.length && !isThinking) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
        <div className="w-12 h-12 rounded-2xl bg-base-800 border border-base-700
                        flex items-center justify-center mb-3 opacity-50">
          <MessageSquare className="w-5 h-5 text-sand-dim" />
        </div>
        <p className="text-sand-dim text-sm mb-1">No messages yet</p>
        <p className="text-sand-muted text-xs">Upload a PDF and start asking questions</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-5">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isThinking && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

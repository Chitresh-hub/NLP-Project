import { useState, useCallback, useRef } from 'react'
import { uploadPDF, askQuestion, deleteSession } from '../utils/api'

let _id = 0
const uid = () => ++_id

export function useChat() {
  const [session,        setSession]        = useState(null)   // { id, filename, chunks }
  const [messages,       setMessages]       = useState([])     // { id, role, content }
  const [isUploading,    setIsUploading]    = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isThinking,     setIsThinking]     = useState(false)
  const [error,          setError]          = useState(null)

  const clearError = useCallback(() => setError(null), [])

  // ── Upload ──────────────────────────────────────────────────────────────────
  const handleUpload = useCallback(async (file) => {
    if (session?.id) deleteSession(session.id)

    setIsUploading(true)
    setUploadProgress(0)
    setError(null)
    setMessages([])
    setSession(null)

    try {
      const res = await uploadPDF(file, setUploadProgress)
      setSession({ id: res.session_id, filename: res.filename, chunks: res.chunks })
      setMessages([{
        id: uid(),
        role: 'assistant',
        content: `**${res.filename}** is ready — ${res.chunks} chunks indexed with text-embedding-004.\n\nAsk me anything about this document.`,
      }])
    } catch (err) {
      setError(err.message)
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }, [session])

  // ── Ask ─────────────────────────────────────────────────────────────────────
  const handleAsk = useCallback(async (question) => {
    if (!session?.id || !question.trim() || isThinking) return

    const userMsg = { id: uid(), role: 'user', content: question }
    setMessages(prev => [...prev, userMsg])
    setIsThinking(true)
    setError(null)

    try {
      const res = await askQuestion(session.id, question)
      setMessages(prev => [...prev, { id: uid(), role: 'assistant', content: res.answer }])
    } catch (err) {
      setError(err.message)
      setMessages(prev => prev.filter(m => m.id !== userMsg.id))
    } finally {
      setIsThinking(false)
    }
  }, [session, isThinking])

  // ── Reset ───────────────────────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    if (session?.id) deleteSession(session.id)
    setSession(null)
    setMessages([])
    setError(null)
    setIsThinking(false)
  }, [session])

  return {
    session, messages,
    isUploading, uploadProgress,
    isThinking, error,
    clearError, handleUpload, handleAsk, handleReset,
  }
}

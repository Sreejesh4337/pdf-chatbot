import { useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react'
import type { Message } from '../types'
import ChatMessage from './ChatMessage'

interface Props {
  messages: Message[]
  loading: boolean
  hasPdfs: boolean
  input: string
  onInputChange: (v: string) => void
  onSend: () => void
}

export default function ChatWindow({ messages, loading, hasPdfs, input, onInputChange, onSend }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSend()
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-gray-50">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 gap-3">
            <span className="text-5xl">💬</span>
            <p className="text-base font-medium text-gray-500">
              {hasPdfs ? 'Ask a question about your PDFs' : 'Upload a PDF to get started'}
            </p>
            {hasPdfs && (
              <div className="flex flex-col gap-1 text-sm text-gray-400">
                <span>Try: "What is the leave policy?"</span>
                <span>Try: "Summarize section 4"</span>
                <span>Try: "What are the deployment steps?"</span>
              </div>
            )}
          </div>
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
        )}

        {/* Loading indicator */}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-end gap-2">
              <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                AI
              </div>
              <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-bl-sm px-4 py-3">
                <div className="flex gap-1 items-center h-4">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white px-4 py-3">
        <form onSubmit={handleSubmit} className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={hasPdfs ? 'Ask a question… (Enter to send, Shift+Enter for newline)' : 'Upload a PDF first…'}
            disabled={!hasPdfs || loading}
            rows={1}
            className="flex-1 resize-none border border-gray-300 rounded-xl px-4 py-2.5 text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed
              max-h-36 overflow-y-auto leading-relaxed"
            style={{ height: 'auto' }}
            onInput={(e) => {
              const t = e.currentTarget
              t.style.height = 'auto'
              t.style.height = Math.min(t.scrollHeight, 144) + 'px'
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || !hasPdfs || loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:cursor-not-allowed
              text-white rounded-xl px-4 py-2.5 transition-colors shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}

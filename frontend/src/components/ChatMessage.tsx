import { useState } from 'react'
import type { Message } from '../types'

interface Props {
  message: Message
}

export default function ChatMessage({ message }: Props) {
  const [showSources, setShowSources] = useState(false)
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {/* Avatar + bubble */}
        <div className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          {/* Avatar */}
          <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold
            ${isUser ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
            {isUser ? 'U' : 'AI'}
          </div>

          {/* Bubble */}
          <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
            ${isUser
              ? 'bg-blue-600 text-white rounded-br-sm'
              : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-sm'
            }`}>
            {message.content}
          </div>
        </div>

        {/* Sources toggle */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="ml-9">
            <button
              onClick={() => setShowSources(!showSources)}
              className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1 mt-0.5"
            >
              <svg className={`w-3 h-3 transition-transform ${showSources ? 'rotate-90' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              {showSources ? 'Hide' : 'Show'} {message.sources.length} source{message.sources.length > 1 ? 's' : ''}
            </button>

            {showSources && (
              <div className="mt-2 space-y-2">
                {message.sources.map((src, i) => (
                  <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs">
                    <div className="flex items-center gap-1.5 mb-1.5 font-medium text-gray-600">
                      <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <span className="truncate max-w-[180px]" title={src.filename}>{src.filename}</span>
                      <span className="text-gray-400 shrink-0">· page {src.page}</span>
                    </div>
                    <p className="text-gray-500 line-clamp-3 leading-relaxed">{src.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

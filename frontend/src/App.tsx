import { useState, useEffect, useCallback } from 'react'
import type { Message, PDFInfo } from './types'
import { deletePDF, listPDFs, sendChat, uploadPDF } from './api'
import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'

export default function App() {
  const [pdfs, setPdfs] = useState<PDFInfo[]>([])
  const [selectedPdfIds, setSelectedPdfIds] = useState<string[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [threadId] = useState(() => crypto.randomUUID())
  const [error, setError] = useState<string | null>(null)

  const fetchPdfs = useCallback(async () => {
    try {
      const list = await listPDFs()
      setPdfs(list)
    } catch {
      // silently ignore on mount
    }
  }, [])

  useEffect(() => { fetchPdfs() }, [fetchPdfs])

  async function handleUpload(file: File) {
    setUploading(true)
    setError(null)
    try {
      const result = await uploadPDF(file)
      await fetchPdfs()
      setError(null)
      // Auto-select newly uploaded PDF
      setSelectedPdfIds(prev =>
        prev.includes(result.pdf_id) ? prev : [...prev, result.pdf_id]
      )
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setUploading(false)
    }
  }

  function handleTogglePdf(id: string) {
    setSelectedPdfIds(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  async function handleDeletePdf(id: string) {
    await deletePDF(id)
    setSelectedPdfIds(prev => prev.filter(p => p !== id))
    await fetchPdfs()
  }

  async function handleSend() {
    const question = input.trim()
    if (!question || loading) return

    setInput('')
    setError(null)

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: question }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const result = await sendChat(
        question,
        threadId,
        selectedPdfIds.length > 0 ? selectedPdfIds : null,
      )
      const aiMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.answer,
        sources: result.sources,
      }
      setMessages(prev => [...prev, aiMsg])
    } catch (e) {
      setError((e as Error).message)
      setMessages(prev => prev.slice(0, -1))
      setInput(question)
    } finally {
      setLoading(false)
    }
  }

  function handleClearChat() {
    setMessages([])
    setError(null)
  }

  return (
    <div className="flex h-screen overflow-hidden font-sans">
      <Sidebar
        pdfs={pdfs}
        selectedPdfIds={selectedPdfIds}
        uploading={uploading}
        onUpload={handleUpload}
        onTogglePdf={handleTogglePdf}
        onDeletePdf={handleDeletePdf}
        onClearChat={handleClearChat}
      />

      <div className="flex flex-col flex-1 min-w-0">
        {/* Error banner */}
        {error && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-2 flex items-center justify-between">
            <span className="text-sm text-red-700">{error}</span>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 text-lg leading-none">×</button>
          </div>
        )}

        <ChatWindow
          messages={messages}
          loading={loading}
          hasPdfs={pdfs.length > 0}
          input={input}
          onInputChange={setInput}
          onSend={handleSend}
        />
      </div>
    </div>
  )
}

import type { PDFInfo } from '../types'
import UploadZone from './UploadZone'

interface Props {
  pdfs: PDFInfo[]
  selectedPdfIds: string[]
  uploading: boolean
  onUpload: (file: File) => Promise<void>
  onTogglePdf: (id: string) => void
  onDeletePdf: (id: string) => void
  onClearChat: () => void
}

export default function Sidebar({
  pdfs,
  selectedPdfIds,
  uploading,
  onUpload,
  onTogglePdf,
  onDeletePdf,
  onClearChat,
}: Props) {
  return (
    <aside className="w-72 flex flex-col bg-white border-r border-gray-200 shrink-0">
      {/* Header */}
      <div className="px-4 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📄</span>
          <div>
            <h1 className="font-bold text-gray-900 text-base leading-tight">PDF Chatbot</h1>
            <p className="text-xs text-gray-400">Upload PDFs and ask questions</p>
          </div>
        </div>
      </div>

      {/* Upload */}
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Upload</p>
        <UploadZone onUpload={onUpload} uploading={uploading} />
      </div>

      {/* PDF list */}
      <div className="px-4 pt-3 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Documents ({pdfs.length})
          </p>
          {selectedPdfIds.length > 0 && (
            <button
              onClick={() => pdfs.forEach(p => onTogglePdf(p.pdf_id))}
              className="text-xs text-blue-500 hover:text-blue-700"
            >
              Clear filter
            </button>
          )}
        </div>

        {pdfs.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">No PDFs uploaded yet</p>
        ) : (
          <ul className="space-y-1">
            {pdfs.map((pdf) => {
              const selected = selectedPdfIds.includes(pdf.pdf_id)
              return (
                <li
                  key={pdf.pdf_id}
                  className={`flex items-center gap-2 px-2 py-2 rounded-lg group transition-colors
                    ${selected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onTogglePdf(pdf.pdf_id)}
                    className="accent-blue-600 shrink-0"
                  />
                  <span
                    className="text-sm text-gray-700 flex-1 truncate cursor-pointer"
                    onClick={() => onTogglePdf(pdf.pdf_id)}
                    title={pdf.filename}
                  >
                    {pdf.filename}
                  </span>
                  <button
                    onClick={() => onDeletePdf(pdf.pdf_id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity shrink-0"
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {selectedPdfIds.length > 0 && (
          <p className="text-xs text-blue-500 mt-2 px-1">
            Querying {selectedPdfIds.length} selected PDF{selectedPdfIds.length > 1 ? 's' : ''}
          </p>
        )}
        {pdfs.length > 0 && selectedPdfIds.length === 0 && (
          <p className="text-xs text-gray-400 mt-2 px-1">Searching all PDFs</p>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-100">
        <button
          onClick={onClearChat}
          className="w-full text-xs text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1 py-1"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          New conversation
        </button>
      </div>
    </aside>
  )
}

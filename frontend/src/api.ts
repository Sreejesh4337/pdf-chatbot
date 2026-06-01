import type { ChatResponse, PDFInfo, UploadResponse } from './types'

const BASE = '/api'

export async function uploadPDF(file: File): Promise<UploadResponse> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${BASE}/upload`, { method: 'POST', body: form })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? 'Upload failed')
  }
  return res.json()
}

export async function listPDFs(): Promise<PDFInfo[]> {
  const res = await fetch(`${BASE}/pdfs`)
  if (!res.ok) throw new Error('Failed to load PDFs')
  const data = await res.json()
  return data.pdfs
}

export async function deletePDF(pdfId: string): Promise<void> {
  await fetch(`${BASE}/pdfs/${pdfId}`, { method: 'DELETE' })
}

export async function sendChat(
  question: string,
  threadId: string,
  pdfIds: string[] | null,
): Promise<ChatResponse> {
  const res = await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      thread_id: threadId,
      pdf_ids: pdfIds && pdfIds.length > 0 ? pdfIds : null,
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? 'Chat request failed')
  }
  return res.json()
}

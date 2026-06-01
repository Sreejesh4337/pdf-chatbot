export interface PDFInfo {
  pdf_id: string
  filename: string
}

export interface Source {
  filename: string
  page: number
  content: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: Source[]
}

export interface UploadResponse {
  pdf_id: string
  filename: string
  pages: number
  chunks: number
}

export interface ChatResponse {
  answer: string
  sources: Source[]
  thread_id: string
}

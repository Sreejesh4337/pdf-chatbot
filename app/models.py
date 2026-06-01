from pydantic import BaseModel


class UploadResponse(BaseModel):
    pdf_id: str
    filename: str
    pages: int
    chunks: int


class ChatRequest(BaseModel):
    question: str
    thread_id: str = "default"
    pdf_ids: list[str] | None = None


class Source(BaseModel):
    filename: str
    page: int
    content: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source]
    thread_id: str


class PDFInfo(BaseModel):
    pdf_id: str
    filename: str


class PDFListResponse(BaseModel):
    pdfs: list[PDFInfo]


class DeleteResponse(BaseModel):
    message: str
    pdf_id: str

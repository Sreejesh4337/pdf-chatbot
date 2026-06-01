from pathlib import Path

from fastapi import APIRouter, UploadFile, File, HTTPException

from app.config import settings
from app.models import UploadResponse, PDFListResponse, PDFInfo, DeleteResponse
from app.services import pdf_processor, vector_store

router = APIRouter(tags=["PDFs"])


@router.post("/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(exist_ok=True)

    file_path = upload_dir / file.filename
    content = await file.read()
    file_path.write_bytes(content)

    try:
        chunks, pdf_id, page_count = pdf_processor.load_and_chunk(str(file_path), file.filename)
        vector_store.add_documents(chunks)
    except Exception as e:
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {e}")

    return UploadResponse(
        pdf_id=pdf_id,
        filename=file.filename,
        pages=page_count,
        chunks=len(chunks),
    )


@router.get("/pdfs", response_model=PDFListResponse)
def list_pdfs():
    pdfs = vector_store.list_pdfs()
    return PDFListResponse(pdfs=[PDFInfo(**p) for p in pdfs])


@router.delete("/pdfs/{pdf_id}", response_model=DeleteResponse)
def delete_pdf(pdf_id: str):
    vector_store.delete_pdf(pdf_id)
    return DeleteResponse(message="PDF deleted successfully.", pdf_id=pdf_id)

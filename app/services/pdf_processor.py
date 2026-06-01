import uuid
from pathlib import Path

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document


def load_and_chunk(file_path: str, filename: str) -> tuple[list[Document], str, int]:
    """Load a PDF, chunk it, and return (chunks, pdf_id, page_count)."""
    pdf_id = str(uuid.uuid4())

    loader = PyPDFLoader(file_path)
    pages = loader.load()
    page_count = len(pages)

    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    chunks = splitter.split_documents(pages)

    for chunk in chunks:
        chunk.metadata["pdf_id"] = pdf_id
        chunk.metadata["source"] = filename
        chunk.metadata.setdefault("page", 0)

    return chunks, pdf_id, page_count

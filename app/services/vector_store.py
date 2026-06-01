from langchain_chroma import Chroma
from langchain_openai import OpenAIEmbeddings
from langchain_core.documents import Document
from langchain_core.vectorstores import VectorStoreRetriever

from app.config import settings

_embeddings = OpenAIEmbeddings(
    model="text-embedding-3-small",
    openai_api_key=settings.openai_api_key,
)

_store = Chroma(
    collection_name="pdf_documents",
    embedding_function=_embeddings,
    persist_directory=settings.chroma_dir,
)


def add_documents(chunks: list[Document]) -> None:
    _store.add_documents(chunks)


def get_retriever(pdf_ids: list[str] | None = None) -> VectorStoreRetriever:
    search_kwargs: dict = {"k": 5}
    if pdf_ids:
        search_kwargs["filter"] = {"pdf_id": {"$in": pdf_ids}}
    return _store.as_retriever(search_kwargs=search_kwargs)


def delete_pdf(pdf_id: str) -> None:
    results = _store.get(where={"pdf_id": pdf_id})
    ids = results.get("ids", [])
    if ids:
        _store.delete(ids=ids)


def list_pdfs() -> list[dict]:
    """Return unique (pdf_id, source) pairs from the collection."""
    results = _store.get(include=["metadatas"])
    seen: dict[str, str] = {}
    for meta in results.get("metadatas", []):
        pid = meta.get("pdf_id", "")
        src = meta.get("source", "")
        if pid and pid not in seen:
            seen[pid] = src
    return [{"pdf_id": k, "filename": v} for k, v in seen.items()]

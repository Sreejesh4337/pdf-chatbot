from fastapi import APIRouter, HTTPException

from app.models import ChatRequest, ChatResponse
from app.services import chatbot, vector_store

router = APIRouter(tags=["Chat"])


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    retriever = vector_store.get_retriever(pdf_ids=request.pdf_ids)

    try:
        answer, sources = chatbot.ask(
            question=request.question,
            thread_id=request.thread_id,
            retriever=retriever,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {e}")

    return ChatResponse(
        answer=answer,
        sources=sources,
        thread_id=request.thread_id,
    )

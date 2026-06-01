from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import upload, chat

app = FastAPI(
    title="PDF Chatbot",
    description="Upload PDFs and ask questions using RAG (LangChain + Chroma + OpenAI)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api")
app.include_router(chat.router, prefix="/api")


@app.get("/")
def root():
    return {"message": "PDF Chatbot API is running. Visit /docs for the interactive UI."}

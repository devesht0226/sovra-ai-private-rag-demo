"""Sovra AI API — local RAG demo (no external AI calls)."""

from __future__ import annotations

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.rag import SimpleRAG

app = FastAPI(
    title="Sovra AI API",
    description="Private, local retrieval over automotive & enterprise knowledge.",
    version="0.1.0",
)

origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_rag: SimpleRAG | None = None


def get_rag() -> SimpleRAG:
    global _rag
    if _rag is None:
        _rag = SimpleRAG()
    return _rag


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)


class ChatResponse(BaseModel):
    answer: str
    sources: list[dict]
    mode: str = "local_rag_tfidf"
    private: bool = True
    cloud: bool = False


@app.get("/")
def root():
    """Avoid 404 when opening the API base URL in a browser; UI lives on Next.js (port 3000)."""
    return {
        "service": "Sovra AI API",
        "message": "Use POST /chat for the demo, or open /docs for interactive API.",
        "endpoints": {
            "health": "/health",
            "chat": "POST /chat",
            "docs": "/docs",
        },
        "frontend": "http://127.0.0.1:3000",
    }


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "sovra-ai",
        "running_locally": True,
        "private_ai": True,
        "no_cloud_dependency": True,
    }


@app.post("/chat", response_model=ChatResponse)
def chat(body: ChatRequest):
    rag = get_rag()
    result = rag.answer(body.message.strip())
    return ChatResponse(
        answer=result["answer"],
        sources=result["sources"],
    )

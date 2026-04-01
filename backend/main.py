"""
DocMind — PDF Chat API
FastAPI backend using Gemini 2.0 Flash (LLM) + text-embedding-004 (embeddings)
"""

import uuid
import logging
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.pdf_processor import PDFProcessor
from services.vector_store import VectorStore
from services.llm_service import LLMService
from config import settings

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="DocMind PDF Chat",
    description="Upload a PDF, ask questions — answers powered by Gemini 2.0 Flash.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Singletons ────────────────────────────────────────────────────────────────
pdf_processor = PDFProcessor()
vector_store   = VectorStore()
llm_service    = LLMService()

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_MIME = {"application/pdf"}

# ── Schemas ───────────────────────────────────────────────────────────────────
class UploadResponse(BaseModel):
    session_id: str
    filename: str
    chunks: int
    message: str

class AskRequest(BaseModel):
    session_id: str
    question: str

class AskResponse(BaseModel):
    answer: str

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "llm": settings.GEMINI_LLM_MODEL}


@app.post("/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    """
    Process a PDF:
    1. Validate type + size
    2. Extract text (pypdf)
    3. Chunk (RecursiveCharacterTextSplitter)
    4. Embed (text-embedding-004) + store (ChromaDB)
    """
    # ── Validation ────────────────────────────────────────────────────────────
    if file.content_type not in ALLOWED_MIME:
        raise HTTPException(
            status_code=400,
            detail=f"Only PDF files are accepted. Received: {file.content_type}",
        )

    raw = await file.read()
    size_mb = len(raw) / (1024 * 1024)
    if size_mb > settings.MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=413,
            detail=f"File is {size_mb:.1f} MB — max allowed is {settings.MAX_FILE_SIZE_MB} MB.",
        )

    session_id = str(uuid.uuid4())
    tmp = UPLOAD_DIR / f"{session_id}.pdf"

    try:
        tmp.write_bytes(raw)

        # Extract
        logger.info(f"[{session_id}] Extracting text…")
        text = pdf_processor.extract_text(tmp)
        if not text.strip():
            raise HTTPException(
                status_code=422,
                detail="No extractable text found. The PDF may be scanned/image-only.",
            )

        # Chunk
        logger.info(f"[{session_id}] Chunking…")
        chunks = pdf_processor.split_into_chunks(text)
        if not chunks:
            raise HTTPException(
                status_code=422,
                detail="Could not produce chunks from this PDF.",
            )

        # Embed + store
        logger.info(f"[{session_id}] Embedding {len(chunks)} chunks via text-embedding-004…")
        vector_store.store(session_id=session_id, chunks=chunks)

        logger.info(f"[{session_id}] Ready. {len(chunks)} chunks indexed.")
        return UploadResponse(
            session_id=session_id,
            filename=file.filename or "document.pdf",
            chunks=len(chunks),
            message=f"Processed successfully — {len(chunks)} chunks indexed.",
        )

    except HTTPException:
        raise
    except ValueError as e:
        # Surfaced from Gemini embedding errors
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        logger.error(f"[{session_id}] Upload error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Processing failed: {e}")
    finally:
        if tmp.exists():
            tmp.unlink()


@app.post("/ask", response_model=AskResponse)
async def ask(body: AskRequest):
    """
    Answer a question:
    1. Embed the question (text-embedding-004)
    2. Retrieve top-k chunks (ChromaDB cosine search)
    3. Generate answer (Gemini 2.0 Flash, strict RAG prompt)
    """
    if not body.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    if not vector_store.session_exists(body.session_id):
        raise HTTPException(
            status_code=404,
            detail="Session not found. Please upload a PDF first.",
        )

    try:
        logger.info(f"[{body.session_id}] Query: {body.question[:80]}")
        chunks = vector_store.query(
            session_id=body.session_id,
            query=body.question,
            top_k=settings.TOP_K_CHUNKS,
        )

        if not chunks:
            return AskResponse(
                answer="I couldn't find relevant information in the document to answer your question."
            )

        answer = llm_service.answer(question=body.question, context_chunks=chunks)
        return AskResponse(answer=answer)

    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        logger.error(f"[{body.session_id}] /ask error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to generate answer: {e}")


@app.delete("/session/{session_id}")
async def delete_session(session_id: str):
    """Remove vector store data for a session."""
    vector_store.delete_session(session_id)
    return {"message": "Session deleted."}

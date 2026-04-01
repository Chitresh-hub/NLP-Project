import os
import json
import logging
import numpy as np
from pathlib import Path
from typing import List

import faiss
import google.generativeai as genai
from config import settings

logger = logging.getLogger(__name__)

_KEY = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")
genai.configure(api_key=_KEY)

STORE_DIR = Path(settings.FAISS_STORE_DIR)
STORE_DIR.mkdir(exist_ok=True)


def _embed_texts(texts: List[str], task_type: str = "retrieval_document") -> np.ndarray:
    vectors = []
    for text in texts:
        result = genai.embed_content(
            model="models/gemini-embedding-001",
            content=text,
            task_type=task_type,
        )
        vectors.append(result["embedding"])
    return np.array(vectors, dtype="float32")


class VectorStore:
    def __init__(self):
        self._sessions: dict = {}
        logger.info("FAISS VectorStore initialised.")

    def session_exists(self, session_id: str) -> bool:
        if session_id in self._sessions:
            return True
        return (STORE_DIR / f"{session_id}.index").exists()

    def store(self, session_id: str, chunks: List[str]) -> None:
        logger.info(f"[{session_id}] Embedding {len(chunks)} chunks...")
        embeddings = _embed_texts(chunks, task_type="retrieval_document")
        faiss.normalize_L2(embeddings)
        index = faiss.IndexFlatIP(embeddings.shape[1])
        index.add(embeddings)
        faiss.write_index(index, str(STORE_DIR / f"{session_id}.index"))
        with open(STORE_DIR / f"{session_id}.chunks.json", "w", encoding="utf-8") as f:
            json.dump(chunks, f, ensure_ascii=False)
        self._sessions[session_id] = {"index": index, "chunks": chunks}
        logger.info(f"[{session_id}] Stored {len(chunks)} chunks in FAISS.")

    def query(self, session_id: str, query: str, top_k: int = 5) -> List[str]:
        if session_id not in self._sessions:
            index_path = STORE_DIR / f"{session_id}.index"
            chunks_path = STORE_DIR / f"{session_id}.chunks.json"
            if not index_path.exists():
                return []
            index = faiss.read_index(str(index_path))
            with open(chunks_path, "r", encoding="utf-8") as f:
                chunks = json.load(f)
            self._sessions[session_id] = {"index": index, "chunks": chunks}
        session = self._sessions[session_id]
        q_vec = _embed_texts([query], task_type="retrieval_query")
        faiss.normalize_L2(q_vec)
        k = min(top_k, session["index"].ntotal)
        _, indices = session["index"].search(q_vec, k)
        return [session["chunks"][i] for i in indices[0] if i < len(session["chunks"])]

    def delete_session(self, session_id: str) -> None:
        self._sessions.pop(session_id, None)
        for ext in [".index", ".chunks.json"]:
            p = STORE_DIR / f"{session_id}{ext}"
            if p.exists():
                p.unlink()
        logger.info(f"[{session_id}] Session deleted.")


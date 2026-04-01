import os
import logging
from typing import List
import google.generativeai as genai
from config import settings

logger = logging.getLogger(__name__)

_KEY = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")
if not _KEY:
    logger.warning("GEMINI_API_KEY not set — LLM calls will fail.")
genai.configure(api_key=_KEY)
logger.info("LLM ready - gemini-2.5-flash-preview-04-17")

SYSTEM_INSTRUCTION = (
    "You are a precise document assistant. Answer questions using ONLY the context "
    "excerpts provided. If the context does not contain enough information, say: "
    "I could not find a clear answer in the document. Do not make up anything."
)

def _build_prompt(question, chunks):
    parts = []
    total = 0
    for i, chunk in enumerate(chunks, 1):
        entry = f"[Excerpt {i}]\n{chunk.strip()}"
        if total + len(entry) > settings.MAX_CONTEXT_CHARS:
            break
        parts.append(entry)
        total += len(entry)
    context = "\n\n".join(parts)
    return f"Context from the document:\n\n{context}\n\n---\nQuestion: {question}"

class LLMService:
    def __init__(self):
        self.model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            system_instruction=SYSTEM_INSTRUCTION,
            generation_config=genai.GenerationConfig(
                temperature=0.1,
                max_output_tokens=1024
            ),
        )

    def answer(self, question, context_chunks):
        prompt = _build_prompt(question, context_chunks)
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            logger.error("Gemini LLM error: " + str(e))
            raise ValueError("LLM error: " + str(e))  # ← no stray quote
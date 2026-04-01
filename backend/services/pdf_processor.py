"""
PDF Processor
- Extracts text with pypdf
- Splits into overlapping chunks with LangChain's RecursiveCharacterTextSplitter
"""

import logging
from pathlib import Path
from typing import List

from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from config import settings

logger = logging.getLogger(__name__)


class PDFProcessor:
    def __init__(self):
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP,
            separators=["\n\n", "\n", ". ", "! ", "? ", " ", ""],
            length_function=len,
        )

    def extract_text(self, pdf_path: Path) -> str:
        """Extract all text from a PDF file page by page."""
        reader = PdfReader(str(pdf_path))
        pages_text = []

        for i, page in enumerate(reader.pages):
            try:
                text = page.extract_text() or ""
                if text.strip():
                    pages_text.append(text)
            except Exception as e:
                logger.warning(f"Skipping page {i}: {e}")

        full_text = "\n\n".join(pages_text)
        logger.info(f"Extracted {len(full_text):,} characters from {len(reader.pages)} pages.")
        return full_text

    def split_into_chunks(self, text: str) -> List[str]:
        """Split text into overlapping chunks for retrieval."""
        chunks = self.splitter.split_text(text)
        # Drop noise: very short fragments (headers, stray numbers, etc.)
        chunks = [c.strip() for c in chunks if len(c.strip()) > 60]
        logger.info(f"Produced {len(chunks)} chunks.")
        return chunks

"""PDF chunking, local vector storage, and Ollama requests for the tutor."""

import json
import math
import os
import re
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

import pymupdf

ROOT = Path(__file__).resolve().parent
DATA = Path(os.getenv("TUTOR_DATA_DIR", ROOT / "data"))
OLLAMA = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
EMBED_MODEL = os.getenv("EMBED_MODEL", "mxbai-embed-large")
CHAT_MODEL = os.getenv("CHAT_MODEL", "llama3.2:3b")
MAX_PAGES = 100
NOISE = re.compile(r"^(?:(?:SCIENCE|SOUND|Reprint \d{4}-\d{2})\s*|\d{1,3}\s*)+$", re.I)
SAMPLE_PDF = ROOT / "assets" / "Sound.pdf"


class ModelError(RuntimeError):
    """Ollama was unreachable or its response could not be used."""


def ollama(path, payload):
    request = Request(
        OLLAMA + path,
        json.dumps(payload).encode(),
        {"Content-Type": "application/json"},
    )
    try:
        with urlopen(request, timeout=120) as response:
            return json.load(response)
    except HTTPError as error:
        detail = error.read(4096).decode(errors="replace")
        raise ModelError(f"Ollama rejected the request ({error.code}). Check that the configured model is installed. {detail}") from error
    except (URLError, TimeoutError, ValueError) as error:
        raise ModelError("Start Ollama and ensure the configured models are installed.") from error


def embed(texts, *, query=False):
    if EMBED_MODEL.startswith("nomic-embed-text"):
        prefix = "search_query: " if query else "search_document: "
    elif query and EMBED_MODEL.startswith("mxbai-embed-large"):
        prefix = "Represent this sentence for searching relevant passages: "
    else:
        prefix = ""

    vectors = []
    for offset in range(0, len(texts), 16):
        batch = [prefix + text for text in texts[offset:offset + 16]]
        response = ollama("/api/embed", {"model": EMBED_MODEL, "input": batch})
        try:
            embeddings = response["embeddings"]
            if len(embeddings) != len(batch):
                raise ValueError("Unexpected number of vectors")
            for vector in embeddings:
                norm = math.hypot(*vector)
                if not math.isfinite(norm) or norm == 0:
                    raise ValueError("Invalid vector norm")
                vectors.append([value / norm for value in vector])
        except (KeyError, TypeError, ValueError) as error:
            raise ModelError("Ollama returned unusable embeddings.") from error
    return vectors


def extract_chunks(pdf):
    try:
        doc = pymupdf.open(stream=pdf, filetype="pdf")
    except (pymupdf.FileDataError, ValueError) as error:
        raise ValueError("Choose a valid PDF.") from error
    with doc:
        if doc.needs_pass:
            raise ValueError("Choose a PDF without password protection.")
        if not 1 <= len(doc) <= MAX_PAGES:
            raise ValueError(f"Choose a PDF with 1 to {MAX_PAGES} pages.")

        chunks = []
        seen_pages = set()
        total_words = 0
        for number, page in enumerate(doc, 1):
            blocks = [block for block in page.get_text("blocks", flags=pymupdf.TEXTFLAGS_TEXT) if block[6] == 0]
            # A text block ending before the gutter belongs to the left column.
            midpoint = page.rect.width / 2
            blocks.sort(key=lambda block: (block[0] >= midpoint - 12, block[1], block[0]))
            lines = []
            for block in blocks:
                for line in block[4].splitlines():
                    line = " ".join(line.split())
                    if line and not NOISE.fullmatch(line) and (not lines or line != lines[-1]):
                        lines.append(line)
            text = re.sub(r"(?<=\w)- (?=\w)", "", " ".join(lines))
            if not text or text in seen_pages:
                continue
            seen_pages.add(text)
            words = text.split()
            total_words += len(words)
            if total_words > 50_000:
                raise ValueError("Choose a chapter with fewer than 50,000 words.")
            start = 0
            while start < len(words):
                end = min(start + 125, len(words))
                if end < len(words):
                    for boundary in range(end, start + 90, -1):
                        if words[boundary - 1].endswith((".", "?", "!")):
                            end = boundary
                            break
                chunks.append({"page": number, "text": " ".join(words[start:end])})
                if end == len(words):
                    break
                start = end - 24
        if total_words < 18:
            raise ValueError("This PDF contains too little selectable text. Scanned pages need OCR first.")
        return len(doc), chunks


def index_pdf(pdf, topic_id, *, has_diagrams=False):
    pages, chunks = extract_chunks(pdf)
    embeddings = embed([chunk["text"] for chunk in chunks])
    index = {
        "pages": pages,
        "chunks": chunks,
        "embeddings": embeddings,
        "embeddingModel": EMBED_MODEL,
        "hasDiagrams": has_diagrams,
    }
    DATA.mkdir(parents=True, exist_ok=True)
    path = DATA / f"{topic_id}.json"
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=DATA, delete=False) as temp:
        temp_path = Path(temp.name)
        try:
            json.dump(index, temp, ensure_ascii=False, separators=(",", ":"))
            temp.flush()
            temp_path.replace(path)
        finally:
            temp_path.unlink(missing_ok=True)
    return {"topicId": str(topic_id), "pages": pages, "chunks": len(chunks)}


def load_index(topic_id):
    with (DATA / f"{topic_id}.json").open(encoding="utf-8") as file:
        return json.load(file)

"""Run locally with: python -m uvicorn server:app."""

from threading import Lock
from typing import Annotated
from uuid import uuid4

from fastapi import FastAPI, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, StringConstraints

import rag

app = FastAPI(title="AI Tutor")
app.mount("/assets", StaticFiles(directory=rag.ROOT / "assets"), name="assets")
MAX_PDF_SIZE = 20 * 1024 * 1024
sample_lock = Lock()
Topic = Annotated[str, StringConstraints(pattern=r"^(sound|[a-f0-9]{32})$")]
Question = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=500)]


class ChatRequest(BaseModel):
    topicId: Topic
    question: Question


@app.exception_handler(rag.ModelError)
async def model_error(_request: Request, error: rag.ModelError):
    return JSONResponse(status_code=503, content={"detail": str(error)})


@app.get("/", include_in_schema=False)
def home():
    return FileResponse(rag.ROOT / "index.html")


@app.get("/health")
def health():
    return {"tutorApi": True}


@app.post("/sample")
def sample():
    with sample_lock:
        try:
            index = rag.load_index("sound")
        except FileNotFoundError:
            index = None
        if index and index["embeddingModel"] == rag.EMBED_MODEL and "diagramEmbeddings" in index:
            return {"topicId": "sound", "pages": index["pages"], "chunks": len(index["chunks"])}
        return rag.index_pdf(rag.SAMPLE_PDF.read_bytes(), "sound", has_diagrams=True)


@app.post("/upload")
def upload(file: UploadFile):
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(400, "Choose a PDF file.")
    content = file.file.read(MAX_PDF_SIZE + 1)
    if len(content) > MAX_PDF_SIZE:
        raise HTTPException(413, "Choose a PDF up to 20 MB.")
    try:
        return rag.index_pdf(content, uuid4().hex, has_diagrams=content == rag.SAMPLE_PDF.read_bytes())
    except ValueError as error:
        raise HTTPException(422, str(error)) from error


def require_index(topic_id):
    try:
        return rag.load_index(topic_id)
    except FileNotFoundError as error:
        raise HTTPException(404, "This chapter is unavailable. Upload the PDF again.") from error


@app.post("/chat")
def chat(body: ChatRequest):
    return rag.answer_question(require_index(body.topicId), body.question)


@app.get("/images/{topic_id}")
def images(topic_id: Topic):
    return rag.DIAGRAMS if require_index(topic_id)["hasDiagrams"] else []
